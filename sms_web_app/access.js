function routeRequiresAuthentication(method, pathname) {
  if (!method || !pathname) return true;
  if (pathname.startsWith('/api/auth/')) return false;
  if (pathname === '/api/health' || pathname === '/api/config') return false;
  return true;
}

module.exports = { routeRequiresAuthentication };
