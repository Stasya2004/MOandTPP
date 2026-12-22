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

test('T06. Старый заказ не изменяется после изменения новой корзины', async ({ page }) => {
  await login(page);

  // Убираем данные ручных проверок.
  await clearCart(page);

  // -----------------------------
  // ШАГ 1. Создаём первый заказ.
  // -----------------------------

  await addProduct(page, 'Клавиатура');
  await addProduct(page, 'Кабель');

  await page.getByRole('link', { name: 'Корзина' }).click();

  const cableQuantity = page.getByLabel('Количество: Кабель');

  await cableQuantity.fill('2');

  const cableItem = cableQuantity.locator(
    'xpath=ancestor::*[@data-testid][1]'
  );

  await cableItem.getByRole('button', {
    name: 'Обновить',
  }).click();

  await expect(cableQuantity).toHaveValue('2');

  // Применяем STUDENT10.
  await page.getByPlaceholder('Введите промокод').fill('STUDENT10');

  await page.getByRole('button', {
    name: 'Применить',
  }).click();

  await expect(
    page.getByText('3 720,00 ₽', { exact: true })
  ).toBeVisible();

  // Заполняем адрес.
  await page.getByLabel('Адрес доставки').fill(ADDRESS);

  // Оформляем первый заказ.
  await page.getByRole('button', {
    name: 'Оформить заказ',
  }).click();

  await expect(page).toHaveURL(/\/orders\/.+/);

  await expect(
    page.getByText('Заказ успешно оформлен', { exact: true })
  ).toBeVisible();

  // Сохраняем URL первого заказа.
  const firstOrderUrl = page.url();

  // Сохраняем фактический снимок состава заказа.
  // Здесь намеренно не проверяем правильность количества Кабеля:
  // это уже отдельный BUG-L5-04 из теста №5.
  const orderComposition = page
    .getByRole('heading', { name: 'Состав заказа' })
    .locator('xpath=..');

  const orderCost = page
    .getByRole('heading', { name: 'Стоимость' })
    .locator('xpath=..');

  const compositionBefore = await orderComposition.innerText();
  const costBefore = await orderCost.innerText();

  // ------------------------------------------
  // ШАГ 2. Создаём НОВУЮ корзину после заказа.
  // ------------------------------------------

  await page.getByRole('link', { name: 'Каталог' }).click();

  await page.getByPlaceholder('Найти товар').fill('Кабель');

  await page.getByRole('button', {
    name: 'Найти',
    exact: true,
  }).click();

  await page.getByRole('button', {
    name: 'В корзину: Кабель',
  }).click();

  await page.getByRole('link', { name: 'Корзина' }).click();

  const newCableQuantity = page.getByLabel('Количество: Кабель');

  // В новой корзине меняем количество Кабеля.
  await newCableQuantity.fill('3');

  const newCableItem = newCableQuantity.locator(
    'xpath=ancestor::*[@data-testid][1]'
  );

  await newCableItem.getByRole('button', {
    name: 'Обновить',
  }).click();

  await expect(newCableQuantity).toHaveValue('3');

  // -------------------------------------------------
  // ШАГ 3. Возвращаемся к ПЕРВОМУ созданному заказу.
  // -------------------------------------------------

 await page.goto(firstOrderUrl);

// Проверяем, что действительно вернулись к первому заказу.
await expect(page).toHaveURL(firstOrderUrl);

await expect(
  page.getByRole('heading', { name: /Заказ №/ })
).toBeVisible();

await expect(
  page.getByRole('heading', { name: 'Состав заказа' })
).toBeVisible();

await expect(
  page.getByRole('heading', { name: 'Стоимость' })
).toBeVisible();

const compositionAfter = await page
    .getByRole('heading', { name: 'Состав заказа' })
    .locator('xpath=..')
    .innerText();

  const costAfter = await page
    .getByRole('heading', { name: 'Стоимость' })
    .locator('xpath=..')
    .innerText();

  // Старый заказ должен остаться полностью неизменным.
  expect(compositionAfter).toBe(compositionBefore);
  expect(costAfter).toBe(costBefore);
});