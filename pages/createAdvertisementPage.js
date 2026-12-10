import { BasePage } from './basePage.js';

export class CreateAdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    // Ищем поля и сообщения валидации внутри формы публикации
    const form = page.locator('[data-marker="create-ad-form"]');
    this.title = form.locator('[data-marker="title-input"]');
    this.description = form.locator('[data-marker="description-input"]');
    this.price = form.locator('[data-marker="price-input"]');
    this.quantityToggle = form.locator('[data-marker="quantity-toggle"]');
    this.quantity = form.locator('[data-marker="quantity-input"]');
    this.photoInput = form.locator('[data-marker="photo-input"]');
    this.photoPreview = form.locator('[data-marker="new-photo-preview-0"] img');
    this.submitButton = form.locator('[data-marker="submit-button"]');
    this.titleError = form.locator('[data-marker="title-error"]');
    this.descriptionError = form.locator('[data-marker="description-error"]');
    this.photoError = form.locator('[data-marker="photo-error"]');
    this.priceError = form.locator('[data-marker="price-error"]');
    this.quantityError = form.locator('[data-marker="quantity-error"]');
  }

  async open() {
    await super.open('/advertisements/create', { waitUntil: 'domcontentloaded' });
  }

  async fill(advertisement, photo) {
    await this.title.fill(advertisement.title);
    await this.description.fill(advertisement.description);
    await this.price.fill(String(advertisement.price));
    // Поле количества появляется после включения режима нескольких товаров
    await this.quantityToggle.click();
    await this.quantity.fill(String(advertisement.quantity));
    // Дожидаемся миниатюры, чтобы форма закончила обработку выбранного файла
    await this.photoInput.setInputFiles(photo);
    await this.photoPreview.waitFor({ state: 'visible' });
  }

  async submit() {
    await this.submitButton.click();
  }
}
