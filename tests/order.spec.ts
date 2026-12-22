import { test, expect, Page } from '@playwright/test';

import { FULL_NAME, GROUP } from './student-data';
const ADDRESS = 'Москва, учебный адрес 1';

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

async function addProduct(page: Page, productName: string) {
  await page.getByRole('link', { name: 'Каталог' }).click();

  await page.getByPlaceholder('Найти товар').fill(productName);

  await page.getByRole('button', {
    name: 'Найти',
    exact: true,
  }).click();

  await expect(
    page.getByText(productName, { exact: true })
  ).toBeVisible();

  await page.getByRole('button', {
    name: `В корзину: ${productName}`,
  }).click();
}

test('T05. Полная покупка: клавиатура и два кабеля с STUDENT10', async ({ page }) => {
  await login(page);

  // Независимое начальное состояние корзины.
  await clearCart(page);

  // Добавляем Клавиатуру.
  await addProduct(page, 'Клавиатура');

  // Добавляем Кабель.
  await addProduct(page, 'Кабель');

  await page.getByRole('link', { name: 'Корзина' }).click();

  // Устанавливаем количество Кабеля = 2.
  const cableQuantity = page.getByLabel('Количество: Кабель');

  await cableQuantity.fill('2');

  const cableItem = cableQuantity.locator(
    'xpath=ancestor::*[@data-testid][1]'
  );

  await cableItem.getByRole('button', {
    name: 'Обновить',
  }).click();

  await expect(cableQuantity).toHaveValue('2');
  await expect(cableItem).toContainText('800,00 ₽');

  // Применяем STUDENT10.
  await page.getByPlaceholder('Введите промокод').fill('STUDENT10');

  await page.getByRole('button', {
    name: 'Применить',
  }).click();

  // Проверяем расчёт после применения промокода.
  await expect(
    page.getByText('4 133,33 ₽', { exact: true }).first()
  ).toBeVisible();

  await expect(
    page.getByText('−413,33 ₽', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText('Бесплатно', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText('3 720,00 ₽', { exact: true })
  ).toBeVisible();

  // Проверяем данные получателя.
  await expect(
    page.getByLabel('Имя получателя')
  ).toHaveValue(FULL_NAME);

  await page.getByLabel('Адрес доставки').fill(ADDRESS);

  // Оформляем заказ.
  await page.getByRole('button', {
    name: 'Оформить заказ',
  }).click();

  // Должна открыться страница созданного заказа.
  await expect(page).toHaveURL(/\/orders\/.+/);

  await expect(
    page.getByText('Заказ успешно оформлен', { exact: true })
  ).toBeVisible();

  // Состав заказа.
  await expect(
    page.getByText('Клавиатура', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText('Кабель', { exact: true })
  ).toBeVisible();

  // В заказе должно быть именно два Кабеля.
  await expect(
    page.locator('body')
  ).toContainText('2 шт. × 400,00 ₽');

  // Стоимость двух Кабелей.
  await expect(
    page.getByText('800,00 ₽', { exact: true })
  ).toBeVisible();

  // Финансовый снимок заказа.
  await expect(
    page.getByText('4 133,33 ₽', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText('−413,33 ₽', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText('Бесплатно', { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText('3 720,00 ₽', { exact: true })
  ).toBeVisible();

  // Данные доставки также должны войти в снимок заказа.
  await expect(
    page.getByText(FULL_NAME, { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText(ADDRESS, { exact: true })
  ).toBeVisible();
});