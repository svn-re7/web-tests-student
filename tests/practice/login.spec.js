import { test, expect } from '../../fixtures/auth.fixture.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  // Открываем главную в гостевой сессии, чтобы была доступна кнопка входа
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  await mainPage.open();

  // Открываем форму входа и оставляем оба поля пустыми
  await mainPage.openLogin();
  // Нажимаем кнопку входа, чтобы запустить проверку обязательных полей
  await loginPopup.submit();

  // Сверяем отдельные подсказки для адреса почты и пароля
  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('вход через API открывает профиль с email учебного аккаунта', async ({
  authedPage,
  credentials,
}) => {
  // Открываем главную с сессией, которую фикстура получила через API
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);
  await mainPage.open();

  // Переходим в профиль через меню авторизованного пользователя
  await mainPage.openProfile();

  // Сверяем видимый адрес почты с аккаунтом, использованным при входе через API
  await expect(profilePage.email).toBeVisible();
  await expect(profilePage.email).toHaveText(credentials.email);
});
