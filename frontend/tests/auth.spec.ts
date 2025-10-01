import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('should redirect unauthenticated users to sign-in page', async ({ page }) => {
    await page.goto('/projects');
    await expect(page).toHaveURL('/');
    await expect(page.locator('h1')).toContainText('Sign in');
  });

  test('should show sign-in form on home page', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Sign in');
    await expect(page.locator('button[aria-label="Sign in with Google"]')).toBeVisible();
  });

  test('should show loading state initially', async ({ page }) => {
    await page.goto('/');
    // The loading spinner should appear briefly
    await expect(page.locator('.animate-spin')).toBeVisible({ timeout: 1000 });
  });
});
