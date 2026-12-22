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

test('T03. Корзина: удаление клавиатуры изменяет доставку для двух кабелей', async ({ page }) => {
  await login(page);

  // Подготовка независимого состояния:
  // очищаем корзину от данных предыдущих запусков.
  await clearCart(page);

  // Добавляем клавиатуру.
  await addProduct(page, 'Клавиатура');

  // Добавляем один кабель.
  await addProduct(page, 'Кабель');

  // Открываем корзину.
  await page.getByRole('link', { name: 'Корзина' }).click();

  // Устанавливаем два кабеля.
  const cableQuantity = page.getByLabel('Количество: Кабель');

  await cableQuantity.fill('2');

  const cableItem = cableQuantity.locator(
    'xpath=ancestor::*[@data-testid][1]'
  );

  await cableItem.getByRole('button', {
    name: 'Обновить',
  }).click();

  // Проверяем количество и стоимость кабелей.
  await expect(cableQuantity).toHaveValue('2');
  await expect(cableItem).toContainText('800,00 ₽');

  // Клавиатура также должна оставаться в корзине.
  await expect(
    page.getByText('Клавиатура', { exact: true })
  ).toBeVisible();

  // 3333,33 + 2 * 400 = 4133,33.
  await expect(
    page.getByText('4 133,33 ₽', { exact: true }).first()
  ).toBeVisible();

  // При сумме товаров >= 3000 руб. доставка бесплатная.
  await expect(
    page.getByText('Бесплатно', { exact: true })
  ).toBeVisible();

  // Итог также должен быть 4133,33.
  // Используем soft assertion, чтобы при дефекте
  // тест всё равно проверил обязательное удаление клавиатуры.
  await expect.soft(
    page.getByText('4 133,33 ₽', { exact: true })
  ).toHaveCount(2);

  // Удаляем именно клавиатуру.
  await page.getByRole('button', {
    name: 'Удалить: Клавиатура',
  }).click();

  await expect(
    page.getByText('Клавиатура', { exact: true })
  ).not.toBeVisible();

  // Осталось два кабеля.
  await expect(cableQuantity).toHaveValue('2');
  await expect(cableItem).toContainText('800,00 ₽');

  // После удаления клавиатуры:
  // товары = 800 руб.
  // доставка = 300 руб.
  // итог = 1100 руб.
 await expect.soft(
  page.getByText('300,00 ₽', { exact: true })
).toBeVisible();

await expect.soft(
  page.getByText('1 100,00 ₽', { exact: true })
).toBeVisible();
});