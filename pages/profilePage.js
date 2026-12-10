import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    // Значение адреса почты находится в соседнем элементе после подписи поля
    this.email = page.locator('span:text-is("Email:") + span');
    this.myAdvertisementsLink = page.locator('[data-marker="my-ads-link"]');
  }

  async openMyAdvertisements() {
    await this.myAdvertisementsLink.click();
  }

  advertisementTitle(title) {
    // Ищем полное совпадение названия в основной области страницы
    return this.page.locator('main').getByText(title, { exact: true });
  }
}
