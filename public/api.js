(function () {
  const protocol = window.location.protocol || '';
  const apiProtocol = /^https?:$/.test(protocol) ? protocol : 'http:';
  const pageHost = window.location.hostname || 'localhost';
  const apiHosts = Array.from(new Set([pageHost, 'localhost', '127.0.0.1']));
  const API_BASE = `${apiProtocol}//${pageHost}:5200`;

  function getAccessToken() {
    return sessionStorage.getItem('accessToken');
  }

  function getRefreshToken() {
    return sessionStorage.getItem('refreshToken');
  }

  function setTokens(accessToken, refreshToken) {
    sessionStorage.setItem('accessToken', accessToken);
    sessionStorage.setItem('refreshToken', refreshToken);
  }

  function setUser(user) {
    sessionStorage.setItem('userId', user.id);
    sessionStorage.setItem('username', user.username);
    sessionStorage.setItem('role', user.role);
  }

  function clearAuth() {
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('userId');
    sessionStorage.removeItem('username');
    sessionStorage.removeItem('role');
  }

  function decodeJwtPayload(token) {
    try {
      const payload = token.split('.')[1];
      const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(json);
    } catch (_e) {
      return null;
    }
  }

  function getCurrentRole() {
    return sessionStorage.getItem('role');
  }

  function requireRole(allowedRoles) {
    const role = getCurrentRole();
    if (!role || !allowedRoles.includes(role)) {
      window.location.href = '/login';
      return false;
    }
    return true;
  }

  async function apiFetch(path, options) {
    const opts = options || {};
    const headers = Object.assign({}, opts.headers || {});
    const token = getAccessToken();
    if (token) headers.Authorization = 'Bearer ' + token;

    if (!(opts.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    let response = null;
    let networkError = null;
    for (const host of apiHosts) {
      const base = `${apiProtocol}//${host}:5200`;
      try {
        response = await fetch(base + path, Object.assign({}, opts, { headers }));
        break;
      } catch (err) {
        networkError = err;
      }
    }

    if (!response) {
      throw new Error(
        `Cannot reach backend on port 5200. Checked: ${apiHosts.join(', ')}. Start backend and retry.`,
      );
    }

    const pathStr = typeof path === 'string' ? path : '';
    const isAuthEndpoint =
      pathStr.startsWith('/api/auth/login') ||
      pathStr.startsWith('/api/auth/register') ||
      pathStr.startsWith('/api/auth/refresh');

    if (response.status === 401 && !isAuthEndpoint) {
      clearAuth();
      window.location.href = '/login';
      throw new Error('Unauthorized');
    }

    return response;
  }

  async function apiJson(path, options) {
    const response = await apiFetch(path, options);
    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch (_e) {
        data = { message: text };
      }
    }
    if (!response.ok) {
      const message = data && data.message ? data.message : 'Request failed';
      throw new Error(Array.isArray(message) ? message.join(', ') : message);
    }
    return data;
  }

  function displayRole(role) {
    switch (role) {
      case 'ADMIN':
        return 'Admin';
      case 'SHIP_OWNER':
        return 'Ship Owner';
      case 'BROKER':
        return 'Broker';
      case 'CLIENT':
        return 'Client';
      default:
        return role;
    }
  }

  function toApiRole(uiRole) {
    if (uiRole === 'Ship Owner') return 'SHIP_OWNER';
    if (uiRole === 'Broker') return 'BROKER';
    if (uiRole === 'Client') return 'CLIENT';
    if (uiRole === 'Admin') return 'ADMIN';
    return uiRole;
  }

  function routeForRole(role) {
    if (role === 'ADMIN') return '/admin-dashboard';
    if (role === 'SHIP_OWNER') return '/owner';
    if (role === 'BROKER') return '/broker';
    if (role === 'CLIENT') return '/client';
    return '/login';
  }

  window.SMOApi = {
    API_BASE,
    apiFetch,
    apiJson,
    getAccessToken,
    getRefreshToken,
    setTokens,
    setUser,
    clearAuth,
    decodeJwtPayload,
    getCurrentRole,
    requireRole,
    displayRole,
    toApiRole,
    routeForRole,
  };
})();
