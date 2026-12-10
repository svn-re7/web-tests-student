import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';

export const advertisementEndpoint = '/api/v1/advertisement';
// Используем одну фотографию для загрузки через форму и через API
export const advertisementPhoto = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export function newAdvertisement() {
  // Уникальное название позволяет найти объявление среди данных других тестов
  return {
    title: `Тест ${randomUUID().replaceAll('-', '')}`,
    description: 'Фотография и описание учебного объявления',
    price: 2500,
    quantity: 3,
  };
}

export async function readCreatedAdvertisementId(response) {
  // Один и тот же формат ответа используется при создании из браузера и через API
  const { id } = await response.json();
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('В ответе создания объявления отсутствует ID');
  }
  return id;
}

export async function createAdvertisement(request, token, advertisement) {
  // Отправляем данные объявления и сам файл фотографии в одной форме
  const response = await request.post(advertisementEndpoint, {
    headers: { Authorization: `Bearer ${token}` },
    multipart: {
      ...advertisement,
      photos: {
        name: basename(advertisementPhoto),
        mimeType: 'image/png',
        buffer: await readFile(advertisementPhoto),
      },
    },
    timeout: 10_000,
  });
  if (!response.ok()) {
    throw new Error(`Не удалось создать объявление «${advertisement.title}» через API (HTTP ${response.status()})`);
  }
  return readCreatedAdvertisementId(response);
}

export async function deleteOwnedAdvertisement(request, auth, id) {
  const params = { id };
  const current = await request.get(advertisementEndpoint, { params, timeout: 10_000 });
  // Ответ 404 означает, что объявление уже отсутствует на стенде
  if (current.status() === 404) return;
  if (!current.ok()) {
    throw new Error(`Не удалось получить объявление ${id} перед удалением (HTTP ${current.status()})`);
  }

  // Сверяем ID объявления и владельца перед удалением
  const advertisement = await current.json();
  if (advertisement.id !== id || !auth.user.id || advertisement.user_id !== auth.user.id) {
    throw new Error(`Не удалось подтвердить, что объявление ${id} принадлежит учебному аккаунту`);
  }

  const deleted = await request.delete(advertisementEndpoint, {
    params,
    headers: { Authorization: `Bearer ${auth.token}` },
    timeout: 10_000,
  });
  if (!deleted.ok() && deleted.status() !== 404) {
    throw new Error(`Не удалось удалить объявление ${id} (HTTP ${deleted.status()})`);
  }
}
