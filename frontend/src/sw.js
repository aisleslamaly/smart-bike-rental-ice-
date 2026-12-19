import { precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';

precacheAndRoute(self.__WB_MANIFEST);

const offlineNavigationHandler = async ({ request }) => {
  if (new URL(request.url).pathname === '/offline.html') {
    return (await caches.match('/offline.html')) || Response.error();
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) return networkResponse;
  } catch {
    // Fall through to the cached app shell or offline page.
  }

  const appShell = await caches.match('/index.html');
  if (appShell) return appShell;

  return (await caches.match('/offline.html')) || Response.error();
};

// Navigation requests use the app shell for every SPA route. If the shell is
// unavailable offline, serve the dedicated offline page.
registerRoute(
  new NavigationRoute(offlineNavigationHandler, {
    denylist: [/\/[^/?]+\.[^/?]+$/],
  })
);

const publicApiCache = 'api-public-v1';
const privateApiCaches = ['api-profile-v1', 'api-history-v1'];
let activePrivateUserKey = null;

const isGet = ({ request }) => request.method === 'GET';

const privateUserKeyFromRequest = (request) => {
  const authorization = request.headers.get('Authorization') || '';
  const token = authorization.replace(/^Bearer\s+/i, '');
  if (!token) return null;

  try {
    const payloadPart = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(payloadPart));
    return String(payload.sub ?? payload.id ?? payload.userId ?? payload.email ?? '');
  } catch {
    return null;
  }
};

const profileStrategy = new NetworkFirst({
  cacheName: 'api-profile-v1',
  networkTimeoutSeconds: 3,
});

const historyStrategy = new NetworkFirst({
  cacheName: 'api-history-v1',
  networkTimeoutSeconds: 3,
});

const privateHandler = (strategy) => ({ request, event }) => {
  const requestUserKey = privateUserKeyFromRequest(request);

  if (!requestUserKey || requestUserKey !== activePrivateUserKey) {
    return fetch(request);
  }

  return strategy.handle({ request, event });
};

// Public station/bike reads prefer fresh network data and fall back to cache.
registerRoute(
  ({ request, url }) =>
    isGet({ request }) &&
    ['/api/stations', '/api/bikes'].includes(url.pathname),
  new NetworkFirst({
    cacheName: publicApiCache,
    networkTimeoutSeconds: 3,
  })
);

// Profile/history are private: the app clears these shared caches whenever the
// authenticated account changes or the user logs out.
registerRoute(
  ({ request, url }) =>
    isGet({ request }) && url.pathname === '/api/users/me',
  privateHandler(profileStrategy)
);

registerRoute(
  ({ request, url }) =>
    isGet({ request }) && url.pathname === '/api/rentals/history',
  privateHandler(historyStrategy)
);

// Map tiles are public and tolerate short-lived stale tiles while refreshing.
registerRoute(
  ({ request, url }) =>
    isGet({ request }) &&
    ['http:', 'https:'].includes(url.protocol) &&
    /^(?:[abc]\.)?tile\.openstreetmap\.org$/i.test(url.hostname),
  new StaleWhileRevalidate({
    cacheName: 'osm-tiles-v1',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 500,
        maxAgeSeconds: 30 * 24 * 60 * 60,
      }),
    ],
  })
);

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// Only explicit app lifecycle messages clear private caches. Mutation requests
// are never matched above, so POST/PATCH/DELETE responses are never cached.
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SET_PRIVATE_API_USER') {
    activePrivateUserKey = event.data.userKey || null;
  } else if (event.data?.type === 'CLEAR_PRIVATE_API_CACHES') {
    activePrivateUserKey = null;
    event.waitUntil(
      Promise.all(privateApiCaches.map((cacheName) => caches.delete(cacheName)))
    );
  }
});
