/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';

declare let self: ServiceWorkerGlobalScope;

self.skipWaiting();
clientsClaim();

// Cache static assets built by Vite
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// Dynamically import localforage for IndexedDB manga cache
let mangaCacheStore: any = null;

async function getMangaCache(): Promise<any> {
  if (!mangaCacheStore) {
    const localforage = await import('localforage');
    mangaCacheStore = localforage.default.createInstance({
      name: 'DBLegendaryStore',
      storeName: 'offline_chapters',
      description: 'Async storage for manga page ArrayBuffers',
    });
  }
  return mangaCacheStore;
}

// Intercept fetch requests for PocketBase image files
registerRoute(
  ({ url }) => url.pathname.includes('/api/files/pages/'),
  async ({ request, url }) => {
    const cacheKey = url.pathname;

    try {
      const store = await getMangaCache();

      // 1. Check IndexedDB cache first
      const cachedArrayBuffer: ArrayBuffer | null = await store.getItem(cacheKey);

      if (cachedArrayBuffer) {
        return new Response(cachedArrayBuffer, {
          headers: { 'Content-Type': 'application/octet-stream' },
        });
      }

      // 2. Fetch from network
      const networkResponse = await fetch(request);

      if (networkResponse.ok) {
        const clonedResponse = networkResponse.clone();
        const buffer = await clonedResponse.arrayBuffer();

        // 3. Store in IndexedDB for future offline use
        await store.setItem(cacheKey, buffer);
      }

      return networkResponse;
    } catch (error) {
      console.error('Service Worker Fetch Interception Error:', error);
      return new Response('المحتوى غير متوفر دون اتصال شبكي', { status: 503 });
    }
  }
);

// Cache manga series covers
registerRoute(
  ({ url }) => url.pathname.includes('/api/files/manga_series/'),
  async ({ request }) => {
    try {
      const networkResponse = await fetch(request);
      if (networkResponse.ok) {
        const cache = await caches.open('manga-covers');
        cache.put(request, networkResponse.clone());
      }
      return networkResponse;
    } catch {
      const cache = await caches.open('manga-covers');
      const cachedResponse = await cache.match(request);
      return cachedResponse || new Response('Offline', { status: 503 });
    }
  }
);

export {};
