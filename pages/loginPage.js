import { BasePage } from './basePage.js';

export class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    // По этому заголовку тест распознает страницу входа после перенаправления
    this.heading = page.getByRole('heading', { name: 'Вход в аккаунт', exact: true });
  }
}
