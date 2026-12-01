import { loadEnvFile } from 'node:process';
import { fileURLToPath } from 'node:url';

try {
  loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
} catch (error) {
  // гостевой тест может работать без файла .env
  if (error.code !== 'ENOENT') throw error;
}

export const baseURL = process.env.BASE_URL || 'https://testboard.avito.com';

export function loadCredentials() {
  const email = process.env.E2E_USER_EMAIL;
  const password = process.env.E2E_USER_PASSWORD;

  if (!email?.trim() || !password) {
    throw new Error('Для входа через API укажите E2E_USER_EMAIL и E2E_USER_PASSWORD в .env');
  }

  return { email: email.trim(), password };
}
