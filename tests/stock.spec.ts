import { test, expect, Page } from '@playwright/test';

import { FULL_NAME, GROUP } from './student-data';

async function login(page: Page) {
  await page.goto('/');

  await page.getByLabel('ФИО').fill(FULL_NAME);
  await page.getByLabel('Группа').fill(GROUP);
  await page.getByRole('button', { name: 'Войти в магазин' }).click();

  await expect(
    page.getByText(FULL_NAME, { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText('10 товаров', { exact: true })
  ).toBeVisible();
}

async function clearCart(page: Page) {
  await page.getByRole('link', { name: 'Корзина' }).click();

  const deleteButtons = page.getByRole('button', {
    name: /^Удалить:/,
  });

  while (await deleteButtons.count() > 0) {
    await deleteButtons.first().click();
  }
}

test('T04. Корзина: количество кабелей выше остатка отклоняется', async ({ page }) => {
  await login(page);

  // Подготавливаем независимое состояние.
  await clearCart(page);

  // Переходим в каталог и находим Кабель.
  await page.getByRole('link', { name: 'Каталог' }).click();

  await page.getByPlaceholder('Найти товар').fill('Кабель');

  await page.getByRole('button', {
    name: 'Найти',
    exact: true,
  }).click();

  await expect(
    page.getByText('Кабель', { exact: true })
  ).toBeVisible();

  // Добавляем один Кабель в корзину.
  await page.getByRole('button', {
    name: 'В корзину: Кабель',
  }).click();

  await page.getByRole('link', { name: 'Корзина' }).click();

  const quantity = page.getByLabel('Количество: Кабель');

  // Проверяем исходное количество.
  await expect(quantity).toHaveValue('1');

  // Остаток Кабеля — 40.
  // Вводим значение на единицу больше остатка.
  await quantity.fill('41');

  const cableItem = quantity.locator(
    'xpath=ancestor::*[@data-testid][1]'
  );

  await cableItem.getByRole('button', {
    name: 'Обновить',
  }).click();

  // Операция должна быть отклонена.
  await expect(
    page.getByText('Недостаточно товара', { exact: true })
  ).toBeVisible();

  // Перезагружаем страницу, чтобы проверить не значение поля формы,
  // а фактически сохранённое состояние корзины на сервере.
  await page.reload();

  // Количество должно остаться равным 1.
  await expect(
    page.getByLabel('Количество: Кабель')
  ).toHaveValue('1');

  // Стоимость одной сохранённой позиции должна остаться 400 рублей.
  await expect(
    page.getByText('400,00 ₽', { exact: true }).first()
  ).toBeVisible();
});