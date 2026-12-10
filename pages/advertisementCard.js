export class AdvertisementCard {
  constructor(root) {
    this.root = root;
    this.title = root.locator('[data-marker="ad-card-title"]');
    this.link = root.locator('a[href^="/advertisements/"]');
    this.favoriteButton = root.getByRole('button').and(root.locator('[data-marker="favorite-button"]'));
  }

  static byId(cards, id) {
    const link = cards.page().locator(`a[href="/advertisements/${id}"]`);
    return new AdvertisementCard(cards.filter({ has: link }));
  }

  static byTitle(cards, title) {
    const heading = cards.page().getByRole('heading', { name: title, exact: true });
    return new AdvertisementCard(cards.filter({ has: heading }));
  }

  async open() {
    await this.link.click();
  }

  async toggleFavorite() {
    await this.favoriteButton.click();
  }
}
