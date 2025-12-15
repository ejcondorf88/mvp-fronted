// utils/authFetch.js
// Wrapper para fetch que renueva el access token automáticamente usando refresh token

export async function authFetch(url, options = {}) {
  let token = localStorage.getItem('token');
  let refreshToken = localStorage.getItem('refresh_token');
  options.headers = options.headers || {};
  if (token) options.headers['Authorization'] = `Bearer ${token}`;

  let res = await fetch(url, options);
  if (res.status === 401 && refreshToken) {
    // Intentar renovar el token
    const refreshRes = await fetch('http://localhost:3000/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken })
    });
    if (refreshRes.ok) {
      const data = await refreshRes.json();
      localStorage.setItem('token', data.access_token);
      if (data.role) localStorage.setItem('role', data.role);
      // Reintentar la petición original
      options.headers['Authorization'] = `Bearer ${data.access_token}`;
      res = await fetch(url, options);
    } else {
      // Refresh falló, limpiar sesión
      localStorage.removeItem('token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('role');
      window.location.reload();
      throw new Error('Sesión expirada');
    }
  }
  return res;
}
