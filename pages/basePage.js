export class BasePage {
  constructor(page) {
    this.page = page;
  }

  // открываем путь относительно адреса стенда из конфига
  async open(path = '/', options) {
    await this.page.goto(path, options);
  }
}
