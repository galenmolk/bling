// Shows alerts, and nothing else. It never stores or answers for pages, so the app can't show an old status.
addEventListener('push', (e) => {
  const a = e.data.json()
  e.waitUntil(
    registration.showNotification(a.title, {
      body: a.body,
      icon: '/icon-192.png',
      tag: a.tag,
      renotify: true,
      requireInteraction: true,
      vibrate: [300, 150, 300, 150, 300],
      data: a.url,
    }),
  )
})
addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(clients.openWindow(e.notification.data))
})
