# UI тесты Testboard

Учебный проект школы QA Авито на **JavaScript и Playwright Test** для сайта [Testboard](https://testboard.avito.com/).

Первая практика и практика по архитектуре выполнены в одном форке.

## Задания

| Задание | Когда выполнять | Что нужно сделать | Результат |
| --- | --- | --- | --- |
| [Практика по автоматизации UI](docs/01-first-test.md) | Выполнена | Проверить ошибки пустой формы входа | Тест перенесён в `tests/practice/login.spec.js` |
| Практика по архитектуре | Выполнена по PDF занятия | Вынести локаторы и действия в Page Object, подготовить сессию через API | Два независимых теста |
| [Лабораторная работа](docs/03-laboratory.md) | **Для ознакомления — после блока практик** | Проверить создание объявлений и избранное, реализовать подготовку и очистку данных | Ещё минимум 12 UI-тестов, включая пять негативных; максимум 15 баллов |

## Подготовка

1. Установите [Node.js](https://nodejs.org/en/download) версии 22.15 или новее и [Git](https://git-scm.com/downloads). Используйте WebStorm или VS Code.
2. На странице [qa-course-avito/web-tests-student](https://github.com/qa-course-avito/web-tests-student) нажмите **Fork**, выберите свой аккаунт и затем **Create fork**.
3. В своём форке нажмите **Code** и скопируйте HTTPS-адрес. Клонируйте именно свой репозиторий:

```bash
git clone https://github.com/YOUR_GITHUB_LOGIN/web-tests-student.git
cd web-tests-student
npm ci
npx playwright install chromium
```

В команде замените YOUR_GITHUB_LOGIN на свой GitHub-логин. Если при создании форка изменили имя репозитория, используйте его адрес и название папки. Для отправки изменений настройте [аутентификацию GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/about-authentication-to-github).

Для сценария входа через API скопируйте `.env.example` в `.env` и заполните
`E2E_USER_EMAIL` и `E2E_USER_PASSWORD` данными учебного аккаунта. `BASE_URL`
по умолчанию указывает на Testboard. Тест пустой формы работает без аккаунта.

## Запуск и отладка

```bash
# Все тесты проекта
npm test

# Запуск с видимым браузером
npm test -- --headed

# Пошаговая отладка в Playwright Inspector
npm test -- --debug

# Интерактивный режим Playwright
npm test -- --ui

# Открыть HTML-отчёт после запуска
npm run report
```

При падении Playwright сохраняет screenshot и trace в test-results. В HTML-отчёте можно открыть trace; локально его также можно посмотреть командой `npx playwright show-trace`, указав путь к trace.zip. Результаты запусков и данные сессии исключены из Git.

## Практика по архитектуре

В [login.spec.js](tests/practice/login.spec.js) два сценария. Гостевой
тест проверяет ошибки пустой формы, а тест с `authedPage` открывает
профиль через меню и сравнивает email с учебным аккаунтом.

- `pages/` хранит локаторы и действия страниц. Проверки остаются в тестах.
- `helpers/auth.js` получает сессию через API и записывает её в localStorage.
- `fixtures/auth.fixture.js` готовит сессию для страницы текущего теста.
- `configs/environment.js` загружает адрес стенда и данные аккаунта.

```bash
npm test -- tests/practice
npm test -- tests/practice -g "пустая форма"
npm test -- tests/practice -g "вход через API"
npm test -- tests/practice --repeat-each=3
```

В Git не должны попадать .env, пароли, токены, сохранённые сессии, node_modules и результаты запусков. Перед отправкой проверяйте `git diff --cached`.

## Полезные ссылки

- [Playwright на JavaScript](https://playwright.dev/docs/intro)
- [Локаторы](https://playwright.dev/docs/locators)
- [Проверки expect](https://playwright.dev/docs/test-assertions)
- [Page Object — к практике по архитектуре](https://playwright.dev/docs/pom)
- [Спецификация API Testboard — к лабораторной](https://testboard.avito.com/docs/swagger.json)
- [Как сделать форк репозитория](https://docs.github.com/en/pull-requests/how-tos/work-with-forks/fork-a-repo)
