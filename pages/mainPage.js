import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    // У гостя в шапке доступна кнопка входа для широкой версии сайта
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenu = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
  }

  async openLogin() {
    await this.loginButton.click();
  }

  async openProfile() {
    // Ссылка на профиль появляется после открытия меню пользователя
    await this.userMenu.click();
    await this.profileLink.click();
  }
}
