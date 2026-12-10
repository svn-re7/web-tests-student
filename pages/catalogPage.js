import { errors } from '@playwright/test';
import { AdvertisementCard } from './advertisementCard.js';
import { BasePage } from './basePage.js';

export class CatalogPage extends BasePage {
  constructor(page) {
    super(page);
    this.cards = page.locator('[data-marker="advertisement-card"]');
    this.searchInput = page.locator('[data-marker="search-input"]');
    this.favoritesLink = page.getByRole('link', { name: 'Избранное', exact: true });
  }

  async open() {
    await super.open('/', { waitUntil: 'domcontentloaded' });
  }

  async search(title) {
    let response;
    try {
      response = await this.enterSearch(title, 3_000);
    } catch (error) {
      if (!(error instanceof errors.TimeoutError)) throw error;

      // Поле может появиться до подключения обработчика, поэтому при таймауте вводим название еще раз
      await this.searchInput.clear();
      response = await this.enterSearch(title, 7_000);
    }

    if (!response.ok()) {
      throw new Error(`Поиск «${title}» завершился с HTTP ${response.status()}`);
    }
    await response.body();
  }

  async enterSearch(title, timeout) {
    // Начинаем ждать ответ до ввода и сопоставляем запрос с полным названием
    const origin = new URL(this.page.url()).origin;
    const [response] = await Promise.all([
      this.page.waitForResponse((response) => {
        const url = new URL(response.url());
        return response.request().method() === 'GET'
          && url.origin === origin
          && url.pathname === '/api/v1/advertisements'
          && url.searchParams.get('search') === title.trim();
      }, { timeout }),
      this.searchInput.fill(title),
    ]);
    return response;
  }

  cardById(id) {
    return AdvertisementCard.byId(this.cards, id);
  }

  async openFavorites() {
    await this.favoritesLink.click();
    // Дожидаемся перехода, прежде чем искать карточки в новом списке
    await this.page.waitForURL('**/favorites', { waitUntil: 'domcontentloaded' });
  }
}
