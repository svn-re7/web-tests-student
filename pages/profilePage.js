import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    // значение email стоит рядом с подписью «Email:»
    this.email = page.locator('span:text-is("Email:") + span');
    this.myAdvertisementsLink = page.locator('[data-marker="my-ads-link"]');
  }

  async openMyAdvertisements() {
    await this.myAdvertisementsLink.click();
  }

  advertisementTitle(title) {
    return this.page.locator('main').getByText(title, { exact: true });
  }
}
