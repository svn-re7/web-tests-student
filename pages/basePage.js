export class BasePage {
  // Используем страницу из браузерного контекста текущего теста
  constructor(page) {
    this.page = page;
  }

  // Открываем путь относительно адреса стенда из настроек Playwright
  async open(path = '/', options) {
    await this.page.goto(path, options);
  }
}
