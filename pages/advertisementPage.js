import { BasePage } from './basePage.js';

export class AdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    // Берем поля из блока открытого объявления, а фото ищем по подписи в галерее
    const details = page.locator('[data-marker="ad-detail-page"]');
    this.title = details.locator('[data-marker="ad-title"]');
    this.description = details.locator('[data-marker="ad-description"]');
    this.price = details.locator('[data-marker="ad-price"]');
    this.quantity = details.locator('[data-marker="ad-quantity"]');
    this.photo = details.getByRole('img', { name: / - фото 1$/ });
  }

  async photoWidth() {
    // Положительная ширина изображения подтверждает, что браузер загрузил фото
    return this.photo.evaluate(image => image.naturalWidth);
  }
}
