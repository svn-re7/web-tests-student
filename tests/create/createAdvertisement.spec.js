import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { advertisementPhoto, newAdvertisement } from '../../helpers/advertisements.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

async function expectFormValues(form, advertisement) {
  // После отказа пользователь должен видеть введенные поля и выбранную фотографию
  await expect(form.title, 'В форме осталось введенное название').toHaveValue(advertisement.title);
  await expect(form.description, 'В форме осталось введенное описание').toHaveValue(advertisement.description);
  await expect(form.price, 'В форме осталась введенная цена').toHaveValue(String(advertisement.price));
  await expect(form.quantity, 'Поле количества осталось видимым').toBeVisible();
  await expect(form.quantity, 'В форме осталось введенное количество').toHaveValue(String(advertisement.quantity));
  await expect(form.photoPreview, 'В форме осталось превью загруженной фотографии').toBeVisible();
}

async function expectVisibleError(error, message) {
  // Сверяем текст ошибки и проверяем, что подсказку можно увидеть на странице
  await expect(error, 'Текст ошибки в форме публикации').toHaveText(message);
  await expect(error, `Сообщение «${message}» показано в форме`).toBeVisible();
}

test('Продавец публикует объявление и находит его в профиле и каталоге', async ({
  authedPage,
  trackedAdvertisements,
}) => {
  // Запоминаем уникальное название и остальные данные для проверок после публикации
  const advertisement = newAdvertisement();
  const form = new CreateAdvertisementPage(authedPage);
  const mainPage = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const catalog = new CatalogPage(authedPage);
  const details = new AdvertisementPage(authedPage);

  // Заполняем форму и публикуем объявление через интерфейс продавца
  const id = await test.step('Опубликовать объявление с фотографией', async () => {
    // Подключаем наблюдение до отправки формы, чтобы получить ID из ответа сервера
    const publication = trackedAdvertisements.watchPublication();
    await form.open();
    await form.fill(advertisement, advertisementPhoto);
    await form.submit();
    const id = await publication.created();
    await expect(authedPage, 'После публикации открыт список своих объявлений')
      .toHaveURL(url => url.pathname === '/my/advertisements');
    return id;
  });

  // Переходим из профиля в список своих объявлений и ищем точное название
  await test.step('Проверить объявление в профиле', async () => {
    await mainPage.openProfile();
    await expect(profile.email, 'Открыт профиль учебного пользователя').toBeVisible();
    await profile.openMyAdvertisements();
    await expect(authedPage, 'Из профиля открыт раздел «Мои объявления»')
      .toHaveURL(url => url.pathname === '/my/advertisements');
    await expect(profile.advertisementTitle(advertisement.title),
      `В разделе «Мои объявления» есть карточка с названием «${advertisement.title}»`).toBeVisible();
  });

  // Ищем опубликованную карточку по полному названию
  await test.step('Найти объявление в каталоге', async () => {
    await catalog.open();
    await catalog.search(advertisement.title);
    // Сверяем название карточки с ID, полученным при публикации
    const card = catalog.cardById(id);
    await expect(card.title, `Название объявления ${id} в результатах поиска`).toHaveText(advertisement.title);
    await card.open();
  });

  // Сверяем содержимое открытой карточки с данными формы
  await test.step('Проверить поля и фотографию объявления', async () => {
    await expect(details.title, 'Название в карточке объявления').toHaveText(advertisement.title);
    await expect(details.description, 'Описание в карточке объявления').toHaveText(advertisement.description);
    // Приводим цену к русскому формату, который используется в карточке
    const price = new Intl.NumberFormat('ru-RU').format(advertisement.price);
    await expect(details.price, 'Цена в карточке объявления').toHaveText(`${price} ₽`);
    await expect(details.quantity, 'Количество в карточке объявления')
      .toHaveText(`В наличии ${advertisement.quantity} шт.`);
    await expect(details.photo, 'Фотография объявления видна в карточке').toBeVisible();
    // Ждем загрузки изображения после появления элемента фотографии
    await expect.poll(() => details.photoWidth(), {
      message: 'Фотография объявления загрузилась',
    }).toBeGreaterThan(0);
  });
});

test('Пустая форма показывает три ошибки обязательных полей', async ({
  authedPage,
  trackedAdvertisements,
}) => {
  const form = new CreateAdvertisementPage(authedPage);
  const publication = trackedAdvertisements.watchPublication();

  // Отправляем форму без названия, описания и фотографии
  await test.step('Отправить пустую форму публикации', async () => {
    await form.open();
    await form.submit();
  });

  // Проверяем открытую форму и подсказки для обязательных полей
  await test.step('Проверить ошибки обязательных полей', async () => {
    await expect(form.submitButton, 'Форма публикации осталась открыта').toBeVisible();
    await expectVisibleError(form.titleError, 'Введите название объявления');
    await expectVisibleError(form.descriptionError, 'Добавьте описание');
    await expectVisibleError(form.photoError, 'Загрузите хотя бы одну фотографию');
    // Подтверждаем, что ошибки обязательных полей остановили отправку запроса
    expect(publication.requestCount, 'Количество запросов на создание из пустой формы').toBe(0);
  });
});

test('Цена 1 000 001 ₽ блокирует публикацию и сохраняет поля формы', async ({
  authedPage,
  trackedAdvertisements,
}) => {
  // Задаем цену на один рубль выше лимита и оставляем количество допустимым
  const advertisement = { ...newAdvertisement(), price: 1_000_001, quantity: 2 };
  const form = new CreateAdvertisementPage(authedPage);
  const publication = trackedAdvertisements.watchPublication();

  // Заполняем форму корректными данными и превышаем предел цены
  await test.step('Отправить форму с ценой 1 000 001 ₽', async () => {
    await form.open();
    await form.fill(advertisement, advertisementPhoto);
    await form.submit();
  });

  // Проверяем ошибку, сохранность данных и отсутствие запроса создания
  await test.step('Проверить ограничение цены', async () => {
    await expectVisibleError(form.priceError, 'Цена не должна превышать 1 000 000 ₽');
    await expect(form.submitButton, 'Форма публикации осталась открыта').toBeVisible();
    // Проверяем, что после ошибки форму можно исправить без повторного ввода данных
    await expectFormValues(form, advertisement);
    expect(publication.requestCount, 'Количество запросов на создание после ошибки цены').toBe(0);
  });
});

test('Количество 101 блокирует публикацию и сохраняет поля формы', async ({
  authedPage,
  trackedAdvertisements,
}) => {
  // Оставляем обычную цену и задаем количество на одну штуку выше предела
  const advertisement = { ...newAdvertisement(), quantity: 101 };
  const form = new CreateAdvertisementPage(authedPage);
  const publication = trackedAdvertisements.watchPublication();

  // Включаем несколько товаров и вводим количество выше допустимого
  await test.step('Отправить форму с количеством 101', async () => {
    await form.open();
    await form.fill(advertisement, advertisementPhoto);
    await form.submit();
  });

  // Проверяем ошибку, сохранность данных и отсутствие запроса создания
  await test.step('Проверить ограничение количества', async () => {
    await expectVisibleError(form.quantityError, 'Количество не должно превышать 100');
    await expect(form.submitButton, 'Форма публикации осталась открыта').toBeVisible();
    await expectFormValues(form, advertisement);
    // Убеждаемся, что превышение количества остановило публикацию до обращения к API
    expect(publication.requestCount, 'Количество запросов на создание после ошибки количества').toBe(0);
  });
});

test('Гость попадает на страницу входа при открытии формы публикации', async ({ page }) => {
  const form = new CreateAdvertisementPage(page);
  const login = new LoginPage(page);

  // Переходим к форме публикации из новой гостевой сессии
  await test.step('Открыть форму публикации гостем', async () => {
    await form.open();
  });

  // Сверяем адрес страницы и видимый заголовок формы входа
  await test.step('Проверить перенаправление гостя на вход', async () => {
    await expect(page, 'Гость перенаправлен на /auth/login')
      .toHaveURL(url => url.pathname === '/auth/login');
    await expect(login.heading, 'На странице входа виден заголовок «Вход в аккаунт»').toBeVisible();
  });
});
