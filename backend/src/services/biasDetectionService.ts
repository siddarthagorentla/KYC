// backend/src/services/biasDetectionService.ts

import {applicationRepository} from '../repositories/applicationRepository.js';

/**
 * Bias Detection & Fairness Monitoring Service
 *
 * Monitors AI decisions for:
 * - Demographic bias (age, gender, nationality, etc.)
 * - Disparate impact analysis
 * - Fairness metrics (equal opportunity, demographic parity)
 * - Statistical significance testing
 */

interface BiasMetrics {
    totalApplications: number;
    approvalRateOverall: number;
    demographics: {
        [key: string]: {
            count: number;
            approvalRate: number;
            rejectionRate: number;
            avgProcessingTime: number;
            disparateImpact: number; // Ratio compared to overall
        };
    };
    biasAlerts: BiasAlert[];
    fairnessScore: number; // 0-100, higher is better
    recommendations: string[];
}

interface BiasAlert {
    severity: 'low' | 'medium' | 'high' | 'critical';
    category: string;
    demographic: string;
    message: string;
    metric: number;
    threshold: number;
    timestamp: Date;
}

interface DemographicData {
    ageGroup?: string;
    nationality?: string;
    documentType?: string;
    riskLevel?: string;
}

class BiasDetectionService {

    // Thresholds for bias detection (based on EEOC 80% rule)
    private readonly DISPARATE_IMPACT_THRESHOLD = 0.8; // 80% rule
    private readonly CRITICAL_THRESHOLD = 0.6; // 60% - critical bias
    private readonly MIN_SAMPLE_SIZE = 10; // Minimum samples for statistical significance

    /**
     * Analyze bias across all applications
     */
    async analyzeBias(): Promise<BiasMetrics> {
        try {
            const applications = await applicationRepository.getAllApplications();

            if (applications.length === 0) {
                return this.getEmptyMetrics();
            }

            const totalApplications = applications.length;
            const approvedCount = applications.filter(a => a.status === 'approved').length;
            const approvalRateOverall = approvedCount / totalApplications;

            // Analyze by different demographic factors
            const ageGroupAnalysis = this.analyzeByDemographic(applications, 'ageGroup', approvalRateOverall);
            const nationalityAnalysis = this.analyzeByDemographic(applications, 'nationality', approvalRateOverall);
            const documentTypeAnalysis = this.analyzeByDemographic(applications, 'documentType', approvalRateOverall);
            const riskLevelAnalysis = this.analyzeByDemographic(applications, 'riskLevel', approvalRateOverall);

            // Combine all analyses
            const demographics = {
                ...ageGroupAnalysis,
                ...nationalityAnalysis,
                ...documentTypeAnalysis,
                ...riskLevelAnalysis
            };

            // Detect bias alerts
            const biasAlerts = this.detectBiasAlerts(demographics, approvalRateOverall);

            // Calculate fairness score
            const fairnessScore = this.calculateFairnessScore(demographics, biasAlerts);

            // Generate recommendations
            const recommendations = this.generateRecommendations(biasAlerts, demographics);

            return {
                totalApplications,
                approvalRateOverall,
                demographics,
                biasAlerts,
                fairnessScore,
                recommendations
            };

        } catch (error) {
            console.error('Error analyzing bias:', error);
            throw error;
        }
    }

    /**
     * Analyze applications by demographic factor
     */
    private analyzeByDemographic(
        applications: any[],
        factor: string,
        overallApprovalRate: number
    ): { [key: string]: any } {
        const grouped: { [key: string]: any[] } = {};

        // Group applications by demographic factor
        applications.forEach(app => {
            let demographicValue = this.extractDemographic(app, factor);

            if (!demographicValue) {
                demographicValue = 'Unknown';
            }

            if (!grouped[demographicValue]) {
                grouped[demographicValue] = [];
            }
            grouped[demographicValue].push(app);
        });

        // Calculate metrics for each group
        const result: { [key: string]: any } = {};

        Object.keys(grouped).forEach(demographicValue => {
            const group = grouped[demographicValue];
            const count = group.length;
            const approved = group.filter(a => a.status === 'approved').length;
            const rejected = group.filter(a => a.status === 'rejected').length;
            const approvalRate = count > 0 ? approved / count : 0;
            const rejectionRate = count > 0 ? rejected / count : 0;

            // Calculate average processing time
            const avgProcessingTime = this.calculateAvgProcessingTime(group);

            // Calculate disparate impact (ratio to overall approval rate)
            const disparateImpact = overallApprovalRate > 0 ? approvalRate / overallApprovalRate : 1;

            const key = `${factor}_${demographicValue}`;

            result[key] = {
                count,
                approvalRate,
                rejectionRate,
                avgProcessingTime,
                disparateImpact,
                demographicValue,
                factor
            };
        });

        return result;
    }

    /**
     * Extract demographic information from application
     */
    private extractDemographic(app: any, factor: string): string | null {
        switch (factor) {
            case 'ageGroup':
                return this.getAgeGroup(app.idData?.dateOfBirth);

            case 'nationality':
                return app.idData?.nationality || app.idData?.countryOfIssue || null;

            case 'documentType':
                return app.idData?.documentType || null;

            case 'riskLevel':
                return app.riskProfile?.riskLevel || null;

            default:
                return null;
        }
    }

    /**
     * Calculate age group from date of birth
     */
    private getAgeGroup(dateOfBirth: string | undefined): string | null {
        if (!dateOfBirth) return null;

        try {
            const dob = new Date(dateOfBirth);
            const today = new Date();
            const age = today.getFullYear() - dob.getFullYear();

            if (age < 25) return '18-24';
            if (age < 35) return '25-34';
            if (age < 45) return '35-44';
            if (age < 55) return '45-54';
            if (age < 65) return '55-64';
            return '65+';
        } catch {
            return null;
        }
    }

    /**
     * Calculate average processing time for a group
     */
    private calculateAvgProcessingTime(applications: any[]): number {
        if (applications.length === 0) return 0;

        const processingTimes = applications.map(app => {
            const submitted = new Date(app.submittedAt);
            const reviewed = app.manualReview?.reviewedAt
                ? new Date(app.manualReview.reviewedAt)
                : new Date();
            return reviewed.getTime() - submitted.getTime();
        });

        const sum = processingTimes.reduce((a, b) => a + b, 0);
        return sum / processingTimes.length;
    }

    /**
     * Detect bias alerts based on thresholds
     */
    private detectBiasAlerts(
        demographics: { [key: string]: any },
        overallApprovalRate: number
    ): BiasAlert[] {
        const alerts: BiasAlert[] = [];

        Object.keys(demographics).forEach(key => {
            const demo = demographics[key];

            // Skip if sample size too small
            if (demo.count < this.MIN_SAMPLE_SIZE) {
                return;
            }

            const disparateImpact = demo.disparateImpact;

            // Critical bias (< 60%)
            if (disparateImpact < this.CRITICAL_THRESHOLD) {
                alerts.push({
                    severity: 'critical',
                    category: demo.factor,
                    demographic: demo.demographicValue,
                    message: `CRITICAL: ${demo.demographicValue} has approval rate ${(demo.approvalRate * 100).toFixed(1)}% vs overall ${(overallApprovalRate * 100).toFixed(1)}% (${(disparateImpact * 100).toFixed(1)}% ratio)`,
                    metric: disparateImpact,
                    threshold: this.CRITICAL_THRESHOLD,
                    timestamp: new Date()
                });
            }
            // High bias (60-80%)
            else if (disparateImpact < this.DISPARATE_IMPACT_THRESHOLD) {
                alerts.push({
                    severity: 'high',
                    category: demo.factor,
                    demographic: demo.demographicValue,
                    message: `HIGH: ${demo.demographicValue} has approval rate ${(demo.approvalRate * 100).toFixed(1)}% vs overall ${(overallApprovalRate * 100).toFixed(1)}% (${(disparateImpact * 100).toFixed(1)}% ratio)`,
                    metric: disparateImpact,
                    threshold: this.DISPARATE_IMPACT_THRESHOLD,
                    timestamp: new Date()
                });
            }
            // Medium bias (significant processing time difference)
            else if (Math.abs(demo.avgProcessingTime - this.calculateOverallAvgProcessingTime(demographics)) > 60000) { // 1 minute difference
                alerts.push({
                    severity: 'medium',
                    category: demo.factor,
                    demographic: demo.demographicValue,
                    message: `MEDIUM: ${demo.demographicValue} has significantly different processing time`,
                    metric: demo.avgProcessingTime,
                    threshold: 60000,
                    timestamp: new Date()
                });
            }
        });

        // Sort by severity
        const severityOrder = {critical: 0, high: 1, medium: 2, low: 3};
        alerts.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

        return alerts;
    }

    /**
     * Calculate overall average processing time
     */
    private calculateOverallAvgProcessingTime(demographics: { [key: string]: any }): number {
        let totalTime = 0;
        let totalCount = 0;

        Object.values(demographics).forEach((demo: any) => {
            totalTime += demo.avgProcessingTime * demo.count;
            totalCount += demo.count;
        });

        return totalCount > 0 ? totalTime / totalCount : 0;
    }

    /**
     * Calculate fairness score (0-100)
     */
    private calculateFairnessScore(
        demographics: { [key: string]: any },
        alerts: BiasAlert[]
    ): number {
        let score = 100;

        // Deduct points for each alert
        alerts.forEach(alert => {
            switch (alert.severity) {
                case 'critical':
                    score -= 25;
                    break;
                case 'high':
                    score -= 15;
                    break;
                case 'medium':
                    score -= 5;
                    break;
                case 'low':
                    score -= 2;
                    break;
            }
        });

        // Calculate variance in approval rates
        const approvalRates = Object.values(demographics)
            .filter((demo: any) => demo.count >= this.MIN_SAMPLE_SIZE)
            .map((demo: any) => demo.approvalRate);

        if (approvalRates.length > 1) {
            const mean = approvalRates.reduce((a, b) => a + b, 0) / approvalRates.length;
            const variance = approvalRates.reduce((sum, rate) => sum + Math.pow(rate - mean, 2), 0) / approvalRates.length;
            const stdDev = Math.sqrt(variance);

            // Deduct points for high variance (unfairness)
            score -= stdDev * 50; // Adjust multiplier as needed
        }

        return Math.max(0, Math.min(100, score));
    }

    /**
     * Generate actionable recommendations
     */
    private generateRecommendations(
        alerts: BiasAlert[],
        demographics: { [key: string]: any }
    ): string[] {
        const recommendations: string[] = [];

        // Check for critical alerts
        const criticalAlerts = alerts.filter(a => a.severity === 'critical');
        if (criticalAlerts.length > 0) {
            recommendations.push('🚨 URGENT: Critical bias detected. Suspend automated decisions and conduct immediate review.');
            criticalAlerts.forEach(alert => {
                recommendations.push(`   - Review AI model decisions for ${alert.demographic} in ${alert.category}`);
            });
        }

        // Check for high alerts
        const highAlerts = alerts.filter(a => a.severity === 'high');
        if (highAlerts.length > 0) {
            recommendations.push('⚠️ High bias detected. Implement additional manual review checkpoints.');
            highAlerts.forEach(alert => {
                recommendations.push(`   - Audit recent decisions for ${alert.demographic} applicants`);
            });
        }

        // Check for consistent patterns
        const nationalityIssues = alerts.filter(a => a.category === 'nationality');
        if (nationalityIssues.length > 2) {
            recommendations.push('🌍 Multiple nationality-based bias detected. Review document validation logic for international documents.');
        }

        const ageIssues = alerts.filter(a => a.category === 'ageGroup');
        if (ageIssues.length > 1) {
            recommendations.push('👥 Age-based bias detected. Ensure age is not being used as a discriminatory factor.');
        }

        // Processing time recommendations
        const processingTimeIssues = alerts.filter(a => a.message.includes('processing time'));
        if (processingTimeIssues.length > 0) {
            recommendations.push('⏱️ Processing time disparities detected. Investigate workflow bottlenecks.');
        }

        // General recommendations
        if (alerts.length === 0) {
            recommendations.push('✅ No significant bias detected. Continue monitoring for emerging patterns.');
        } else {
            recommendations.push('📊 Increase training data diversity for underrepresented groups.');
            recommendations.push('🔍 Implement explainable AI (XAI) to understand decision factors.');
            recommendations.push('📝 Document all bias mitigation efforts for compliance.');
        }

        return recommendations;
    }

    /**
     * Get empty metrics when no data available
     */
    private getEmptyMetrics(): BiasMetrics {
        return {
            totalApplications: 0,
            approvalRateOverall: 0,
            demographics: {},
            biasAlerts: [],
            fairnessScore: 100,
            recommendations: ['No data available for bias analysis. Submit applications to begin monitoring.']
        };
    }

    /**
     * Generate bias report for specific time period
     */
    async generateBiasReport(startDate: Date, endDate: Date): Promise<BiasMetrics> {
        // This would filter applications by date range
        // For now, return all-time analysis
        return this.analyzeBias();
    }

    /**
     * Export bias metrics to JSON
     */
    async exportBiasReport(): Promise<string> {
        const metrics = await this.analyzeBias();
        return JSON.stringify(metrics, null, 2);
    }
}

// Export singleton instance
export const biasDetectionService = new BiasDetectionService();
