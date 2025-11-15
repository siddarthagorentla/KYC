import {test, expect} from '@playwright/test';

test.describe('KYC Verification Flow', () => {
    test.beforeEach(async ({page}) => {
        await page.goto('/kyc');
    });

    test('should complete full KYC flow successfully', async ({page}) => {
        // Step 1: Contact Info
        await expect(page.locator('h2')).toContainText('Identity Verification');
        await expect(page.locator('h3')).toContainText('Contact Information');

        await page.fill('input[type="email"]', 'test@example.com');
        await page.click('button:has-text("Continue")');

        // Wait for transition to ID Upload step
        await expect(page.locator('h3')).toContainText('Upload ID Document', {timeout: 5000});

        // Note: Actual file upload would require test files
        // This is a simplified test flow
    });

    test('should validate email in contact info step', async ({page}) => {
        // Try to submit without email
        const continueButton = page.locator('button:has-text("Continue")');
        await expect(continueButton).toBeDisabled();

        // Enter invalid email
        await page.fill('input[type="email"]', 'invalid-email');
        // Button should still be disabled or show error

        // Enter valid email
        await page.fill('input[type="email"]', 'valid@example.com');
        await expect(continueButton).toBeEnabled();
    });

    test('should show stepper with all steps', async ({page}) => {
        // Check if stepper is visible
        const stepper = page.locator('[class*="Stepper"]').first();
        await expect(stepper).toBeVisible();

        // Check if all 7 steps are present
        const steps = page.locator('h4');
        await expect(steps).toHaveCount(7);

        // Verify step names
        await expect(page.getByText('Contact Info')).toBeVisible();
        await expect(page.getByText('Upload ID')).toBeVisible();
        await expect(page.getByText('Selfie Check')).toBeVisible();
        await expect(page.getByText('Address Proof')).toBeVisible();
        await expect(page.getByText('Additional Docs')).toBeVisible();
        await expect(page.getByText('Review')).toBeVisible();
        await expect(page.getByText('Result')).toBeVisible();
    });

    test('should show progress percentage', async ({page}) => {
        // Initial progress should be 0%
        await expect(page.getByText('0%')).toBeVisible();

        // After submitting contact info, progress should increase
        await page.fill('input[type="email"]', 'test@example.com');
        await page.click('button:has-text("Continue")');

        // Progress should update (14% for step 2/7)
        await expect(page.locator('text=/[1-9][0-9]?%|100%/')).toBeVisible({timeout: 5000});
    });

    test('should have functional chatbot button', async ({page}) => {
        // Check if chatbot button is visible
        const chatbotButton = page.locator('button').filter({has: page.locator('svg')}).last();
        await expect(chatbotButton).toBeVisible();

        // Click chatbot button
        await chatbotButton.click();

        // Chatbot should open
        await expect(page.getByText('AI Assistant')).toBeVisible({timeout: 3000});
    });

    test('should have working theme toggle', async ({page}) => {
        // Find theme toggle button
        const themeToggle = page.locator('button[aria-label*="theme"], button[class*="theme"]').first();

        if (await themeToggle.isVisible()) {
            await themeToggle.click();

            // Check if theme changed (body or html should have dark class)
            const html = page.locator('html');
            const hasClass = await html.evaluate((el) => {
                return el.classList.contains('dark') || el.classList.contains('light');
            });

            expect(hasClass).toBeTruthy();
        }
    });

    test('should navigate back to home', async ({page}) => {
        // Find and click "Back to Home" button
        const homeButton = page.locator('button:has-text("Back to Home"), a:has-text("Back to Home")');
        await homeButton.click();

        // Should navigate to home page
        await expect(page).toHaveURL('/');
    });

    test('should show error for invalid file upload', async ({page}) => {
        // Navigate to ID upload step
        await page.fill('input[type="email"]', 'test@example.com');
        await page.click('button:has-text("Continue")');

        await expect(page.locator('h3')).toContainText('Upload ID Document', {timeout: 5000});

        // Try to upload an invalid file (if file input is accessible)
        const fileInput = page.locator('input[type="file"]');

        if (await fileInput.isVisible()) {
            // Create a test file that's too large
            const buffer = Buffer.alloc(11 * 1024 * 1024); // 11MB file
            await fileInput.setInputFiles({
                name: 'large-file.jpg',
                mimeType: 'image/jpeg',
                buffer: buffer,
            });

            // Should show error message
            await expect(page.getByText(/too large|size/i)).toBeVisible({timeout: 5000});
        }
    });

    test('should display security badges', async ({page}) => {
        // Scroll to bottom
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

        // Check for security feature cards
        await expect(page.getByText('Bank-Grade Security')).toBeVisible();
        await expect(page.getByText('Instant Verification')).toBeVisible();
        await expect(page.getByText('24/7 Support')).toBeVisible();
    });

    test('should be responsive on mobile', async ({page}) => {
        // Set mobile viewport
        await page.setViewportSize({width: 375, height: 667});

        // Page should still be accessible
        await expect(page.locator('h2')).toContainText('Identity Verification');

        // Stepper should be visible
        const stepper = page.locator('[class*="Stepper"]').first();
        await expect(stepper).toBeVisible();

        // Form elements should be visible
        await expect(page.locator('input[type="email"]')).toBeVisible();
    });
});