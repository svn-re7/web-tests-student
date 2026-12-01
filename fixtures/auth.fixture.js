import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { applyAuthToLocalStorage, login } from '../helpers/auth.js';

export const test = base.extend({
  credentials: async ({}, use) => {
    await use(loadCredentials());
  },
  // сессия готовится для каждого теста, которому нужна authedPage
  authedPage: async ({ request, page, credentials, baseURL }, use) => {
    const auth = await login(request, credentials);
    await applyAuthToLocalStorage(page, auth, baseURL);
    await use(page);
  },
});

export { expect };
