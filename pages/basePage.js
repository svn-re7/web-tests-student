export class BasePage {
  constructor(page) {
    this.page = page;
  }

  // открываем путь относительно адреса стенда из конфига
  async open(path = '/') {
    await this.page.goto(path);
  }
}
