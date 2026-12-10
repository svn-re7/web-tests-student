export class AdvertisementCard {
  constructor(root) {
    // Ограничиваем поиск элементов одной карточкой в каталоге или в избранном
    this.root = root;
    this.title = root.locator('[data-marker="ad-card-title"]');
    this.link = root.locator('a[href^="/advertisements/"]');
    this.favoriteButton = root.getByRole('button').and(root.locator('[data-marker="favorite-button"]'));
  }

  static byId(cards, id) {
    // Находим нужную карточку по ID в ее ссылке на объявление
    const link = cards.page().locator(`a[href="/advertisements/${id}"]`);
    return new AdvertisementCard(cards.filter({ has: link }));
  }

  static byTitle(cards, title) {
    // Ищем точный заголовок, чтобы отдельно проверить ссылку найденной карточки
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
