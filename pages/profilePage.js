import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    // значение email стоит рядом с подписью «Email:»
    this.email = page.locator('span:text-is("Email:") + span');
  }
}
