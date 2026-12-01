import { test, expect } from '../../fixtures/auth.fixture.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  // открываем главную как гость
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  await mainPage.open();

  // открываем форму и отправляем её пустой
  await mainPage.openLogin();
  await loginPopup.submit();

  // оба поля должны показать ошибки
  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('вход через API открывает профиль с email учебного аккаунта', async ({
  authedPage,
  credentials,
}) => {
  // открываем главную с готовой сессией
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);
  await mainPage.open();

  // переходим в профиль через меню
  await mainPage.openProfile();

  // сверяем email профиля с настройками аккаунта
  await expect(profilePage.email).toBeVisible();
  await expect(profilePage.email).toHaveText(credentials.email);
});
