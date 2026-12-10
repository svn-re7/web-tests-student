import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

test('F1 Гость видит пустое избранное при первом открытии', async ({ page }) => {
  const favorites = new FavoritesPage(page);

  // Открываем избранное в новой гостевой сессии
  await favorites.open();

  // По заголовку и сообщению убеждаемся, что открыто пустое избранное
  await expect(favorites.heading, 'В гостевом избранном виден заголовок «Избранное»').toBeVisible();
  await expect(favorites.emptyMessage, 'В новой сессии виден текст «В избранном пока пусто»').toBeVisible();
  // Проверяем отсутствие карточек отдельно от сообщения о пустом списке
  await expect(favorites.cards, 'В новой сессии нет избранных карточек').toHaveCount(0);
});

test('F2 Карточка из каталога попадает в избранное гостя', async ({
  page,
  trackedAdvertisements,
}) => {
  // Создаем объявление от имени продавца через API и оставляем браузер гостевым
  const advertisement = await trackedAdvertisements.create();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  // Ищем объявление в каталоге и нажимаем его сердечко
  await catalog.open();
  await catalog.search(advertisement.title);
  // Используем ID из ответа API, чтобы нажать сердечко именно у своего объявления
  const catalogCard = catalog.cardById(advertisement.id);
  await expect(catalogCard.title).toHaveText(advertisement.title);
  await catalogCard.toggleFavorite();

  // Проверяем, что сердечко в каталоге стало выбранным
  await expect(catalogCard.favoriteButton, 'После нажатия сердечко в каталоге выбрано')
    .toHaveAttribute('aria-pressed', 'true');

  // Сверяем название и идентификатор карточки в избранном
  await catalog.openFavorites();
  const favoriteCard = favorites.cardByTitle(advertisement.title);
  await expect(favoriteCard.title, `В избранном видно точное название «${advertisement.title}»`)
    .toBeVisible();
  // По ссылке подтверждаем, что в избранное попало то же объявление
  await expect(favoriteCard.link, 'Ссылка в избранном ведет на то же объявление, что и в каталоге')
    .toHaveAttribute('href', `/advertisements/${advertisement.id}`);
});

test('F3 Избранное гостя сохраняется после обновления страницы', async ({
  page,
  trackedAdvertisements,
}) => {
  // Готовим отдельное объявление для проверки сохранения избранного
  const advertisement = await trackedAdvertisements.create();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  // Добавляем нужную карточку из каталога в избранное
  await catalog.open();
  await catalog.search(advertisement.title);
  const catalogCard = catalog.cardById(advertisement.id);
  await catalogCard.toggleFavorite();

  // Открываем избранное и проверяем карточку перед обновлением
  await catalog.openFavorites();
  const favoriteCard = favorites.cardById(advertisement.id);
  await expect(favoriteCard.title).toHaveText(advertisement.title);
  await expect(favoriteCard.favoriteButton).toHaveAttribute('aria-pressed', 'true');

  // Обновляем страницу, оставаясь в той же гостевой сессии
  await favorites.reload();
  await expect(favoriteCard.root, `После обновления видна карточка ${advertisement.id}`).toBeVisible();
  await expect(favoriteCard.title).toHaveText(advertisement.title);
  // Проверяем состояние сердечка после повторного отображения карточки
  await expect(favoriteCard.favoriteButton, 'После обновления сердечко остается выбранным')
    .toHaveAttribute('aria-pressed', 'true');
});

test('F4 Гость удаляет карточку из избранного', async ({
  page,
  trackedAdvertisements,
}) => {
  // Готовим отдельное объявление для проверки удаления из избранного
  const advertisement = await trackedAdvertisements.create();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  // Находим карточку в каталоге и добавляем ее в избранное
  await catalog.open();
  await catalog.search(advertisement.title);
  const catalogCard = catalog.cardById(advertisement.id);
  await catalogCard.toggleFavorite();

  // Открываем избранное и снимаем сердечко с этой карточки
  await catalog.openFavorites();
  const favoriteCard = favorites.cardById(advertisement.id);
  await expect(favoriteCard.title).toHaveText(advertisement.title);
  // Нажимаем сердечко внутри избранного, чтобы убрать объявление из списка
  await favoriteCard.toggleFavorite();

  // Проверяем, что карточка исчезла и список пуст
  await expect(favoriteCard.root, `Карточка ${advertisement.id} исчезла из избранного`).toHaveCount(0);
  await expect(favorites.cards, 'После удаления единственной карточки список пуст').toHaveCount(0);
  // Подтверждаем, что после удаления интерфейс показал сообщение о пустом списке
  await expect(favorites.emptyMessage, 'После удаления видно сообщение «В избранном пока пусто»')
    .toBeVisible();

  // Ищем то же объявление в каталоге и проверяем, что снятое сердечко сохранилось
  await catalog.open();
  await catalog.search(advertisement.title);
  await expect(catalogCard.favoriteButton, 'После удаления сердечко в каталоге снято')
    .toHaveAttribute('aria-pressed', 'false');
});

test('F5 Карточки возвращаются после очистки поиска без совпадений', async ({
  page,
  trackedAdvertisements,
}) => {
  // Создаем два объявления продавца с разными названиями
  const advertisements = [await trackedAdvertisements.create(), await trackedAdvertisements.create()];
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);

  // Находим каждую карточку по названию и добавляем ее в избранное
  await catalog.open();
  for (const advertisement of advertisements) {
    await catalog.search(advertisement.title);
    await catalog.cardById(advertisement.id).toggleFavorite();
  }

  // Перед поиском подтверждаем, что в избранном есть оба подготовленных объявления
  await catalog.openFavorites();
  await expect(favorites.cards, 'Перед поиском видны обе добавленные карточки').toHaveCount(2);
  for (const advertisement of advertisements) {
    await expect(favorites.cardById(advertisement.id).title).toHaveText(advertisement.title);
  }

  // Вводим слово без совпадений и проверяем пустой результат
  await favorites.search('Несуществующийтовар');
  await expect(favorites.emptyMessage, 'Поиск без совпадений показывает текст «В избранном пока пусто»')
    .toBeVisible();
  await expect(favorites.cards, 'Запрос без совпадений скрывает обе карточки').toHaveCount(0);

  // Очищаем поиск и проверяем обе карточки и оба сердечка
  await favorites.clearSearch();
  await expect(favorites.cards, 'После очистки поиска возвращаются обе карточки').toHaveCount(2);
  // Находим вернувшиеся карточки по исходным ID и сверяем состояние каждой
  for (const advertisement of advertisements) {
    const card = favorites.cardById(advertisement.id);
    await expect(card.root).toBeVisible();
    await expect(card.title).toHaveText(advertisement.title);
    await expect(card.favoriteButton, `У карточки ${advertisement.id} сердечко осталось выбранным`)
      .toHaveAttribute('aria-pressed', 'true');
  }
});
