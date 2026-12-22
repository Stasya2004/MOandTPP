import { test, expect } from '@playwright/test';

import { FULL_NAME, GROUP } from './student-data';

test('T01. Вход и выход: отображаются ФИО и группа, после выхода доступна форма входа', async ({ page }) => {
  await page.goto('/');

  // Вход через форму
  await page.getByLabel('ФИО').fill(FULL_NAME);
  await page.getByLabel('Группа').fill(GROUP);
  await page.getByRole('button', { name: 'Войти в магазин' }).click();

  // Проверяем, что открыто именно наше рабочее пространство
  await expect(page.getByText(FULL_NAME, { exact: true })).toBeVisible();
  await expect(page.getByText(GROUP, { exact: true })).toBeVisible();

  // Выход
  await page.getByRole('button', { name: /выйти/i }).click();

  // После выхода снова должна быть доступна форма входа
  await expect(page.getByLabel('ФИО')).toBeVisible();
  await expect(page.getByLabel('Группа')).toBeVisible();
  await expect(
    page.getByRole('button', { name: 'Войти в магазин' })
  ).toBeVisible();
});