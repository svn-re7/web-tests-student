export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', { data: credentials });

  if (!response.ok()) {
    throw new Error(`Ошибка входа через API (HTTP ${response.status()})`);
  }

  const { token, user } = await response.json();
  if (!token || !user) {
    throw new Error('Ответ входа не содержит токен или данные пользователя');
  }

  return { token, user };
}

export async function applyAuthToLocalStorage(page, auth, baseURL) {
  // записываем сессию до запуска скриптов Testboard
  await page.addInitScript(({ origin, token, user }) => {
    // сохраняем данные только на сайте Testboard
    if (location.origin !== origin) return;

    localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth_token', token);
  }, { origin: new URL(baseURL).origin, ...auth });
}
