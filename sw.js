/**
 * Service Worker for CV Website
 * Provides basic caching for offline functionality
 */

const CACHE_NAME = 'cv-app-v1';
const urlsToCache = [
  './modern-index.html',
  './src/styles/main.css',
  './src/app.js',
  './src/utils/i18n.js',
  './src/utils/pdf-generator.js',
  './src/utils/animation-manager.js',
  './src/locales/en.json',
  './src/locales/ru.json',
  './assets/resources/img/ava1.jpg',
  './assets/resources/img/Java.svg',
  './assets/resources/img/Selenium.svg',
  './assets/resources/img/JUnit5.svg',
  './assets/resources/img/Allure_Report.svg',
  './assets/resources/img/Rest-Assured.svg',
  './assets/resources/img/WebClient.svg',
  './assets/resources/img/OpenAPI.svg',
  './assets/resources/img/Maven.svg',
  './assets/resources/img/JUnit_Pioneer.svg',
  './assets/resources/img/AssertJ.svg',
  './assets/resources/img/Browserstack.svg',
  './assets/resources/img/Datagrip.png'
];

// Install Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('SW: Cache opened');
        return cache.addAll(urlsToCache);
      })
      .catch((error) => {
        console.error('SW: Failed to cache resources:', error);
      })
  );
});

// Fetch resources
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      })
      .catch(() => {
        // Fallback for offline
        if (event.request.destination === 'document') {
          return caches.match('./modern-index.html');
        }
      })
  );
});

// Activate Service Worker
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});