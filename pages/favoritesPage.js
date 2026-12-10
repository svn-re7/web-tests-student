import { AdvertisementCard } from './advertisementCard.js';
import { BasePage } from './basePage.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Избранное', exact: true });
    this.emptyMessage = page.getByText('В избранном пока пусто', { exact: true });
    this.cards = page.locator('[data-marker="advertisement-card"]');
    this.searchInput = page.locator('[data-marker="favorites-search"]');
  }

  async open() {
    await super.open('/favorites', { waitUntil: 'domcontentloaded' });
  }

  async reload() {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  async search(query) {
    await this.searchInput.fill(query);
  }

  async clearSearch() {
    await this.searchInput.clear();
  }

  cardById(id) {
    return AdvertisementCard.byId(this.cards, id);
  }

  cardByTitle(title) {
    return AdvertisementCard.byTitle(this.cards, title);
  }
}
