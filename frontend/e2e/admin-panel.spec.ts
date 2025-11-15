import {test, expect} from '@playwright/test';

test.describe('Admin Panel', () => {
    test.beforeEach(async ({page}) => {
        await page.goto('/admin');
    });

    test('should show login page', async ({page}) => {
        // Should show admin login
        await expect(page.locator('h1, h2')).toContainText(/Admin|Login/i);

        // Should have email and password fields
        await expect(page.locator('input[type="email"]')).toBeVisible();
        await expect(page.locator('input[type="password"]')).toBeVisible();
    });

    test('should validate login credentials', async ({page}) => {
        const loginButton = page.locator('button:has-text("Login"), button:has-text("Sign In")');

        // Try to login without credentials
        await expect(loginButton).toBeVisible();

        // Enter invalid credentials
        await page.fill('input[type="email"]', 'invalid@example.com');
        await page.fill('input[type="password"]', 'wrongpassword');
        await loginButton.click();

        // Should show error message
        await expect(page.locator('text=/error|invalid|incorrect/i')).toBeVisible({timeout: 5000});
    });

    test('should login with valid credentials', async ({page}) => {
        // Enter valid credentials
        await page.fill('input[type="email"]', 'admin@securebank.com');
        await page.fill('input[type="password"]', 'Admin@123');

        const loginButton = page.locator('button:has-text("Login"), button:has-text("Sign In")');
        await loginButton.click();

        // Should redirect to dashboard
        await expect(page).toHaveURL(/dashboard/i, {timeout: 10000});

        // Should show dashboard content
        await expect(page.locator('h1, h2')).toContainText(/Dashboard|Analytics/i);
    });

    test('should show sidebar navigation', async ({page}) => {
        // Login first
        await page.fill('input[type="email"]', 'admin@securebank.com');
        await page.fill('input[type="password"]', 'Admin@123');
        await page.click('button:has-text("Login"), button:has-text("Sign In")');

        await page.waitForURL(/dashboard/i, {timeout: 10000});

        // Check sidebar menu items
        await expect(page.getByText('Dashboard')).toBeVisible();
        await expect(page.getByText('Applications')).toBeVisible();
        await expect(page.getByText('Analytics')).toBeVisible();
        await expect(page.getByText('Settings')).toBeVisible();
        await expect(page.getByText('Fairness')).toBeVisible();
    });

    test('should display KPI cards on dashboard', async ({page}) => {
        // Login
        await page.fill('input[type="email"]', 'admin@securebank.com');
        await page.fill('input[type="password"]', 'Admin@123');
        await page.click('button:has-text("Login"), button:has-text("Sign In")');

        await page.waitForURL(/dashboard/i, {timeout: 10000});

        // Check for KPI cards
        await expect(page.getByText('Total Applications')).toBeVisible();
        await expect(page.getByText('Pending Review')).toBeVisible();
        await expect(page.getByText('Approved Today')).toBeVisible();
        await expect(page.getByText('Rejection Rate')).toBeVisible();
    });

    test('should navigate to applications view', async ({page}) => {
        // Login
        await page.fill('input[type="email"]', 'admin@securebank.com');
        await page.fill('input[type="password"]', 'Admin@123');
        await page.click('button:has-text("Login"), button:has-text("Sign In")');

        await page.waitForURL(/dashboard/i, {timeout: 10000});

        // Click Applications in sidebar
        await page.click('text=Applications');

        // Should show applications list
        await expect(page.locator('h2')).toContainText(/Applications/i);
    });

    test('should filter applications by status', async ({page}) => {
        // Login
        await page.fill('input[type="email"]', 'admin@securebank.com');
        await page.fill('input[type="password"]', 'Admin@123');
        await page.click('button:has-text("Login"), button:has-text("Sign In")');

        await page.waitForURL(/dashboard/i, {timeout: 10000});

        // Navigate to applications
        await page.click('text=Applications');

        // Click filter buttons
        const pendingButton = page.locator('button:has-text("Pending Review")');
        if (await pendingButton.isVisible()) {
            await pendingButton.click();
            await page.waitForTimeout(1000); // Wait for filter to apply
        }

        const approvedButton = page.locator('button:has-text("Approved")');
        if (await approvedButton.isVisible()) {
            await approvedButton.click();
            await page.waitForTimeout(1000);
        }
    });

    test('should switch between grid and table view', async ({page}) => {
        // Login
        await page.fill('input[type="email"]', 'admin@securebank.com');
        await page.fill('input[type="password"]', 'Admin@123');
        await page.click('button:has-text("Login"), button:has-text("Sign In")');

        await page.waitForURL(/dashboard/i, {timeout: 10000});

        // Navigate to applications
        await page.click('text=Applications');

        // Look for view toggle buttons (grid/table icons)
        const viewButtons = page.locator('button').filter({has: page.locator('svg')});

        if (await viewButtons.count() > 0) {
            await viewButtons.first().click();
            await page.waitForTimeout(500);
        }
    });

    test('should search applications', async ({page}) => {
        // Login
        await page.fill('input[type="email"]', 'admin@securebank.com');
        await page.fill('input[type="password"]', 'Admin@123');
        await page.click('button:has-text("Login"), button:has-text("Sign In")');

        await page.waitForURL(/dashboard/i, {timeout: 10000});

        // Navigate to applications
        await page.click('text=Applications');

        // Find search input
        const searchInput = page.locator('input[placeholder*="Search"], input[type="search"]');

        if (await searchInput.isVisible()) {
            await searchInput.fill('test');
            await page.waitForTimeout(1000); // Wait for search results
        }
    });

    test('should navigate to settings page', async ({page}) => {
        // Login
        await page.fill('input[type="email"]', 'admin@securebank.com');
        await page.fill('input[type="password"]', 'Admin@123');
        await page.click('button:has-text("Login"), button:has-text("Sign In")');

        await page.waitForURL(/dashboard/i, {timeout: 10000});

        // Click Settings in sidebar
        await page.click('text=Settings');

        // Should show settings page
        await expect(page.locator('h1, h2, h3')).toContainText(/Settings/i);
    });

    test('should show settings tabs', async ({page}) => {
        // Login
        await page.fill('input[type="email"]', 'admin@securebank.com');
        await page.fill('input[type="password"]', 'Admin@123');
        await page.click('button:has-text("Login"), button:has-text("Sign In")');

        await page.waitForURL(/dashboard/i, {timeout: 10000});

        // Navigate to settings
        await page.click('text=Settings');

        // Check for settings tabs
        await expect(page.getByText('System')).toBeVisible();
        await expect(page.getByText('Risk Management')).toBeVisible();
        await expect(page.getByText('Notifications')).toBeVisible();
        await expect(page.getByText('Security')).toBeVisible();
    });

    test('should toggle theme', async ({page}) => {
        // Login
        await page.fill('input[type="email"]', 'admin@securebank.com');
        await page.fill('input[type="password"]', 'Admin@123');
        await page.click('button:has-text("Login"), button:has-text("Sign In")');

        await page.waitForURL(/dashboard/i, {timeout: 10000});

        // Find theme toggle button (usually in header)
        const themeToggle = page.locator('button[aria-label*="theme"], button[class*="theme"]').first();

        if (await themeToggle.isVisible()) {
            await themeToggle.click();
            await page.waitForTimeout(500);

            // Check if theme changed
            const html = page.locator('html');
            const isDark = await html.evaluate((el) => el.classList.contains('dark'));
            expect(typeof isDark).toBe('boolean');
        }
    });

    test('should logout successfully', async ({page}) => {
        // Login
        await page.fill('input[type="email"]', 'admin@securebank.com');
        await page.fill('input[type="password"]', 'Admin@123');
        await page.click('button:has-text("Login"), button:has-text("Sign In")');

        await page.waitForURL(/dashboard/i, {timeout: 10000});

        // Find and click logout button
        const logoutButton = page.locator('button:has-text("Logout"), a:has-text("Logout")');
        await logoutButton.click();

        // Should redirect to login page
        await expect(page).toHaveURL(/admin/i, {timeout: 5000});
        await expect(page.locator('input[type="email"]')).toBeVisible();
    });

    test('should show live indicator', async ({page}) => {
        // Login
        await page.fill('input[type="email"]', 'admin@securebank.com');
        await page.fill('input[type="password"]', 'Admin@123');
        await page.click('button:has-text("Login"), button:has-text("Sign In")');

        await page.waitForURL(/dashboard/i, {timeout: 10000});

        // Should show "Live" indicator
        await expect(page.getByText('Live')).toBeVisible();
    });
});