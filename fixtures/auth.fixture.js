import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { applyAuthToLocalStorage, login } from '../helpers/auth.js';

export const test = base.extend({
  // Читаем данные аккаунта для тестов, которые запрашивают авторизацию
  credentials: async ({}, use) => {
    await use(loadCredentials());
  },
  // Получаем сессию через API для подготовки данных или входа в браузере
  accountAuth: async ({ request, credentials }, use) => {
    await use(await login(request, credentials));
  },
  // Переносим сессию в браузер только для тестов с авторизованной страницей
  authedPage: async ({ page, accountAuth, baseURL }, use) => {
    await applyAuthToLocalStorage(page, accountAuth, baseURL);
    await use(page);
  },
});

export { expect };
