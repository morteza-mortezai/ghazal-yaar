import { test, expect } from '@playwright/test';

test('setup welcome keeps Persian copy and step numbers after i18n observer', async ({ page }) => {
  await page.goto('/index.html');
  const welcome = page.locator('.pc-welcome');
  await expect(welcome).toBeVisible();
  await expect(welcome).toContainText('راه‌اندازی اولیه');
  await expect(welcome).toContainText('فروشگاه خود را پیدا کنید');
  await expect(welcome).not.toContainText('…');
  await expect(page.locator('.pc-welcome-number')).toHaveText(['1', '2', '3']);
  await page.getByRole('button', { name: 'راه‌اندازی این گوشی' }).click();
  await expect(welcome).toHaveCount(0);
});