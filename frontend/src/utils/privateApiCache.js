const PRIVATE_USER_KEY = 'privateApiCacheUser';

export function clearPrivateApiCaches() {
  localStorage.removeItem(PRIVATE_USER_KEY);

  if (!('serviceWorker' in navigator)) return;

  navigator.serviceWorker.ready
    .then((registration) => {
      const worker = navigator.serviceWorker.controller || registration.active;
      worker?.postMessage({ type: 'CLEAR_PRIVATE_API_CACHES' });
    })
    .catch(() => {});
}

export function setPrivateApiCacheUser(userKey) {
  const previousUserKey = localStorage.getItem(PRIVATE_USER_KEY);

  if (previousUserKey !== userKey) {
    clearPrivateApiCaches();
  }

  localStorage.setItem(PRIVATE_USER_KEY, userKey);

  if (!('serviceWorker' in navigator)) return;

  navigator.serviceWorker.ready
    .then((registration) => {
      const worker = navigator.serviceWorker.controller || registration.active;
      worker?.postMessage({
        type: 'SET_PRIVATE_API_USER',
        userKey,
      });
    })
    .catch(() => {});
}

export function privateUserKey(payload) {
  return String(payload.sub ?? payload.id ?? payload.userId ?? payload.email ?? '');
}
