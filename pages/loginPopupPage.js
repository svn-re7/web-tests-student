import { BasePage } from './basePage.js';

export class LoginPopupPage extends BasePage {
  constructor(page) {
    super(page);
    // ищем элементы только внутри окна входа
    const popup = page.locator('[data-marker="login-modal-content"]');
    this.submitButton = popup.locator('[data-marker="login-submit-button"]');
    this.emailError = popup.locator('[data-marker="email-error"]');
    this.passwordError = popup.locator('[data-marker="password-error"]');
  }

  async submit() {
    await this.submitButton.click();
  }
}
