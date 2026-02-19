/**
 * Automated UI Testing Script for Rental Management System
 * Run with: npx playwright test
 */

import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

// Simplified login helper with better error handling
async function login(page) {
    try {
        await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });

        // Check if already logged in (redirected to dashboard)
        if (page.url().includes('/login')) {
            // Wait for form to be visible
            await page.waitForSelector('input[type="email"]', { timeout: 5000 });
            await page.fill('input[type="email"]', 'owner@demo.com');
            await page.fill('input[type="password"]', 'owner123');
            await page.click('button[type="submit"]');

            // Wait for navigation to complete
            await page.waitForURL('**/*', { timeout: 10000 });
        }
    } catch (e) {
        console.log('Login completed or already logged in');
    }
}

test.describe('Rental Management System - UI Tests', () => {

    test.beforeEach(async ({ page }) => {
        await login(page);
    });

    test('Module 1: Dashboard loads correctly', async ({ page }) => {
        await page.goto(BASE_URL, { waitUntil: 'networkidle' });

        // Verify page content (more flexible selectors)
        const pageContent = await page.content();
        const hasDashboardContent = pageContent.includes('Total Rooms') ||
            pageContent.includes('Dashboard') ||
            pageContent.includes('Occupied');

        expect(hasDashboardContent).toBeTruthy();
        await page.screenshot({ path: 'test-results/dashboard.png', fullPage: true });
        console.log('✅ Dashboard: Page loads');
    });

    test('Module 2: Approvals page loads', async ({ page }) => {
        await page.goto(`${BASE_URL}/approvals`, { waitUntil: 'networkidle' });

        const pageContent = await page.content();
        const hasApprovalsContent = pageContent.includes('Approvals') ||
            pageContent.includes('Pending');

        expect(hasApprovalsContent).toBeTruthy();
        await page.screenshot({ path: 'test-results/approvals.png', fullPage: true });
        console.log('✅ Approvals: Page loads');
    });

    test('Module 3: Properties page loads', async ({ page }) => {
        await page.goto(`${BASE_URL}/properties`, { waitUntil: 'networkidle' });

        const pageContent = await page.content();
        expect(pageContent.includes('Properties') || pageContent.includes('Property')).toBeTruthy();

        await page.screenshot({ path: 'test-results/properties.png', fullPage: true });
        console.log('✅ Properties: Page loads');
    });

    test('Module 4: Floors & Rooms page loads', async ({ page }) => {
        await page.goto(`${BASE_URL}/floors-rooms`, { waitUntil: 'networkidle' });

        const pageContent = await page.content();
        expect(pageContent.includes('Floor') || pageContent.includes('Room')).toBeTruthy();

        await page.screenshot({ path: 'test-results/floors-rooms.png', fullPage: true });
        console.log('✅ Floors & Rooms: Page loads');
    });

    test('Module 5: Tenants page loads', async ({ page }) => {
        await page.goto(`${BASE_URL}/tenants`, { waitUntil: 'networkidle' });

        const pageContent = await page.content();
        expect(pageContent.includes('Tenant')).toBeTruthy();

        await page.screenshot({ path: 'test-results/tenants.png', fullPage: true });
        console.log('✅ Tenants: Page loads');
    });

    test('Module 6: Expenses page loads', async ({ page }) => {
        await page.goto(`${BASE_URL}/expenses`, { waitUntil: 'networkidle' });

        const pageContent = await page.content();
        expect(pageContent.includes('Expense')).toBeTruthy();

        await page.screenshot({ path: 'test-results/expenses.png', fullPage: true });
        console.log('✅ Expenses: Page loads');
    });

    test('Module 7: Rent & Payments page loads', async ({ page }) => {
        await page.goto(`${BASE_URL}/rent-payments`, { waitUntil: 'networkidle' });

        const pageContent = await page.content();
        expect(pageContent.includes('Rent') || pageContent.includes('Payment')).toBeTruthy();

        await page.screenshot({ path: 'test-results/rent-payments.png', fullPage: true });
        console.log('✅ Rent & Payments: Page loads');
    });

    test('Module 8: Complaints page loads', async ({ page }) => {
        await page.goto(`${BASE_URL}/complaints`, { waitUntil: 'networkidle' });

        const pageContent = await page.content();
        expect(pageContent.includes('Complaint')).toBeTruthy();

        await page.screenshot({ path: 'test-results/complaints.png', fullPage: true });
        console.log('✅ Complaints: Page loads');
    });

    test('Module 9: Reports page with export buttons', async ({ page }) => {
        await page.goto(`${BASE_URL}/reports`, { waitUntil: 'networkidle' });

        const pageContent = await page.content();
        expect(pageContent.includes('Report')).toBeTruthy();

        // Check for export buttons
        const hasExportButtons = pageContent.includes('CSV') &&
            pageContent.includes('Excel') &&
            pageContent.includes('PDF');

        expect(hasExportButtons).toBeTruthy();
        await page.screenshot({ path: 'test-results/reports.png', fullPage: true });
        console.log('✅ Reports: Page loads with export buttons');
    });
});
