import { test as base, expect } from './auth.fixture.js';
import {
  advertisementEndpoint,
  createAdvertisement,
  deleteOwnedAdvertisement,
  newAdvertisement,
  readCreatedAdvertisementId,
} from '../helpers/advertisements.js';

export const test = base.extend({
  trackedAdvertisements: [async ({ request, accountAuth, baseURL, page }, use) => {
    // Храним операции очистки и подписки на запросы в пределах одного теста
    const finished = Promise.withResolvers();
    const cleanups = [];
    const stopWatching = [];
    const origin = new URL(baseURL).origin;

    function track(operation) {
      // Сохраняем ID из ответа и ждем завершения теста перед удалением
      const cleanup = operation.then(async ({ id }) => {
        if (!id) return;
        await finished.promise;
        await deleteOwnedAdvertisement(request, accountAuth, id);
      });
      cleanups.push(cleanup);
      // Перехватываем раннее отклонение, чтобы обработать ошибку при завершении теста
      void cleanup.catch(() => {});
      return operation;
    }

    async function capturePublication(outgoing) {
      const response = await outgoing.response();
      // Сохраняем статус ошибки, чтобы объяснить причину неудачной публикации
      if (!response?.ok()) return { status: response?.status() };

      const id = await readCreatedAdvertisementId(response);
      return { id };
    }

    try {
      await use({
        create() {
          // Создаем объявление продавца отдельным запросом для гостевого сценария
          const advertisement = newAdvertisement();
          return track(createAdvertisement(request, accountAuth.token, advertisement)
            .then((id) => ({ ...advertisement, id })));
        },

        watchPublication() {
          const attempts = new Map();
          // Считаем только запросы создания объявления на нашем стенде
          function isPublication(outgoing) {
            const url = new URL(outgoing.url());
            return outgoing.method() === 'POST' && url.origin === origin && url.pathname === advertisementEndpoint;
          }

          // Записываем попытки отправки и сохраняем ID сразу после ответа сервера
          function onRequest(outgoing) {
            if (isPublication(outgoing)) {
              attempts.set(outgoing, track(capturePublication(outgoing)));
            }
          }

          page.on('request', onRequest);
          stopWatching.push(() => page.off('request', onRequest));

          return {
            get requestCount() {
              return attempts.size;
            },

            async created() {
              // Используем уже замеченный запрос или ждем его появления после нажатия кнопки
              const outgoing = attempts.keys().next().value ?? await page.waitForRequest(isPublication, { timeout: 10_000 });
              const { id, status } = await attempts.get(outgoing);
              if (!id) {
                throw new Error(status ? `Сервер отклонил публикацию (HTTP ${status})` : 'Публикация осталась без ответа сервера');
              }
              return id;
            },
          };
        },
      });
    } finally {
      // Отключаем подписки перед удалением, чтобы больше не добавлять операции очистки
      for (const stop of stopWatching) stop();

      // После завершения теста удаляем объявления по уже полученным и поздним ответам
      finished.resolve();
      const results = await Promise.allSettled(cleanups);
      const errors = results
        .filter((result) => result.status === 'rejected')
        .map((result) => result.reason);
      if (errors.length) {
        throw new AggregateError(errors, `Ошибки при завершении работы с объявлениями\n${errors.map((error) => error.message).join('\n')}`);
      }
    }
  }, { timeout: 30_000 }],
});

export { expect };
