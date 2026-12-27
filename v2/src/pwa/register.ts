let registrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;
let reloadAfterUpdate = false;

function announceUpdate(): void {
  globalThis.dispatchEvent(new Event('jiuziqi-pwa-update'));
}

export function registerPwa(): Promise<ServiceWorkerRegistration | null> {
  if (!import.meta.env.PROD || !('serviceWorker' in globalThis.navigator)) {
    return Promise.resolve(null);
  }
  if (registrationPromise) return registrationPromise;

  const scriptUrl = new URL(import.meta.env.BASE_URL + 'sw.js', globalThis.location.href);
  registrationPromise = globalThis.navigator.serviceWorker.register(scriptUrl, {
    scope: import.meta.env.BASE_URL,
    updateViaCache: 'none',
  }).then((registration) => {
    if (registration.waiting && globalThis.navigator.serviceWorker.controller) {
      announceUpdate();
    }

    registration.addEventListener('updatefound', () => {
      const installing = registration.installing;
      installing?.addEventListener('statechange', () => {
        if (
          installing.state === 'installed' &&
          globalThis.navigator.serviceWorker.controller
        ) {
          announceUpdate();
        }
      });
    });

    globalThis.addEventListener('jiuziqi-pwa-apply-update', () => {
      if (!registration.waiting) return;
      reloadAfterUpdate = true;
      registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    });

    globalThis.navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloadAfterUpdate) globalThis.location.reload();
    });

    return registration;
  }).catch(() => null);

  return registrationPromise;
}
