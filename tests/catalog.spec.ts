import { test, expect } from '@playwright/test';

import { FULL_NAME, GROUP } from './student-data';

test('T02. Совместное действие фильтров: поиск "ка" в электронике и сортировка от дорогих к дешёвым', async ({ page }) => {
  await page.goto('/');

  // Вход
  await page.getByLabel('ФИО').fill(FULL_NAME);
  await page.getByLabel('Группа').fill(GROUP);
  await page.getByRole('button', { name: 'Войти в магазин' }).click();

  await expect(
    page.getByText(FULL_NAME, { exact: true })
  ).toBeVisible();

  // Ждём полной загрузки исходного каталога
  await expect(
    page.getByText('10 товаров', { exact: true })
  ).toBeVisible();

  // Выбираем категорию
  await page.getByLabel('Категория').selectOption({
    label: 'Электроника',
  });

  await expect(
    page.getByLabel('Категория').locator('option:checked')
  ).toHaveText('Электроника');

  // Выбираем сортировку
  await page.getByLabel('Сортировка').selectOption({
    label: 'Сначала дороже',
  });

  await expect(
    page.getByLabel('Сортировка').locator('option:checked')
  ).toHaveText('Сначала дороже');

  // Выполняем поиск
  await page.getByPlaceholder('Найти товар').fill('ка');
  await page.getByRole('button', { name: 'Найти', exact: true }).click();

  // Индивидуальное задание варианта 14:
  // после выполнения поиска отдельно проверяем все три условия.

  await test.step('Проверка 1: поисковый запрос "ка" сохранён', async () => {
    await expect.soft(
      page.getByPlaceholder('Найти товар')
    ).toHaveValue('ка');
  });

  await test.step('Проверка 2: категория "Электроника" сохранена', async () => {
    await expect.soft(
      page.getByLabel('Категория').locator('option:checked')
    ).toHaveText('Электроника');
  });

  await test.step('Проверка 3: сортировка "Сначала дороже" сохранена', async () => {
    await expect.soft(
      page.getByLabel('Сортировка').locator('option:checked')
    ).toHaveText('Сначала дороже');
  });

  // Ожидаемый результат по требованиям:
  // поиск должен быть регистронезависимым,
  // категория и сортировка должны действовать совместно.
  await expect(
    page.getByText('Кабель', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText('1 товар', { exact: true })
  ).toBeVisible();
});