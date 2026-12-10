import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { applyAuthToLocalStorage, login } from '../helpers/auth.js';

export const test = base.extend({
  credentials: async ({}, use) => {
    await use(loadCredentials());
  },
  // Входим через API отдельно для каждого теста с учебным аккаунтом
  accountAuth: async ({ request, credentials }, use) => {
    await use(await login(request, credentials));
  },
  // Применяем сессию только к странице авторизованного пользователя
  authedPage: async ({ page, accountAuth, baseURL }, use) => {
    await applyAuthToLocalStorage(page, accountAuth, baseURL);
    await use(page);
  },
});

export { expect };
