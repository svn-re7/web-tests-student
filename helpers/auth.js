export async function login(request, credentials) {
  // Получаем сессию учебного пользователя через отдельный запрос к API
  const response = await request.post('/api/v1/auth/login', { data: credentials });

  if (!response.ok()) {
    throw new Error(`Ошибка входа через API (HTTP ${response.status()})`);
  }

  // Проверяем, что сервер вернул и токен, и данные владельца сессии
  const { token, user } = await response.json();
  if (!token || !user) {
    throw new Error('Ответ входа не содержит токен или данные пользователя');
  }

  return { token, user };
}

export async function applyAuthToLocalStorage(page, auth, baseURL) {
  // Регистрируем запись сессии до запуска скриптов Testboard на странице
  await page.addInitScript(({ origin, token, user }) => {
    // Ограничиваем запись данных адресом настроенного стенда
    if (location.origin !== origin) return;

    // Заполняем все три ключа, из которых Testboard читает сессию
    localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth_token', token);
  }, { origin: new URL(baseURL).origin, ...auth });
}
