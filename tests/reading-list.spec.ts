import { expect, test } from '@playwright/test';

const storageKey = 'reading-list.books.v1';

test('a book can be added, edited, moved, removed, and kept after reloading', async ({
  page
}) => {
  await page.goto('/');

  await expect(page.locator('.book-card')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'The Clockmaker’s Atlas' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'A Field Guide to Night Trains' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'The Orchard Above the Clouds' })).toBeVisible();

  const seeded = await page.evaluate((key) => {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  }, storageKey);
  expect(seeded).toHaveLength(3);

  await page.getByLabel('Title', { exact: true }).fill('The Paper Moon');
  await page.getByLabel('Author', { exact: true }).fill('Elena North');
  await page.getByLabel('Status', { exact: true }).selectOption('reading');
  await page.getByRole('button', { name: 'Add book', exact: true }).click();

  await expect(page.locator('.book-card')).toHaveCount(4);
  await expect(page.getByRole('heading', { name: 'The Paper Moon', exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'The Paper Moon', exact: true })).toBeVisible();
  await expect(page.getByText('Elena North', { exact: true })).toBeVisible();
  await expect(page.locator('.book-card')).toHaveCount(4);

  await page.getByRole('button', { name: 'Edit The Paper Moon', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Edit book', exact: true })).toBeVisible();
  await page.getByLabel('Title', { exact: true }).fill('The Paper Moon Letters');
  await page.getByLabel('Author', { exact: true }).fill('Elena North-Woods');
  await page.getByRole('button', { name: 'Save changes', exact: true }).click();

  await expect(
    page.getByRole('heading', { name: 'The Paper Moon Letters', exact: true })
  ).toBeVisible();
  await expect(page.getByText('Elena North-Woods', { exact: true })).toBeVisible();

  const status = page.getByLabel('Reading status for The Paper Moon Letters', { exact: true });
  await status.selectOption('finished');
  await page.reload();
  await expect(
    page.getByLabel('Reading status for The Paper Moon Letters', { exact: true })
  ).toHaveValue('finished');

  while ((await page.locator('.book-card').count()) > 0) {
    await page
      .locator('.book-card')
      .first()
      .getByRole('button', { name: /^Remove / })
      .click();
  }

  await expect(page.getByRole('heading', { name: 'Your shelf is waiting.' })).toBeVisible();
  await expect(page.locator('.book-card')).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your shelf is waiting.' })).toBeVisible();
  await expect(page.locator('.book-card')).toHaveCount(0);

  const empty = await page.evaluate((key) => {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  }, storageKey);
  expect(empty).toEqual([]);
});
