self.addEventListener('push', (event) => {
  let payload = {}
  try {
    payload = event.data ? event.data.json() : {}
  } catch {
    payload = { body: event.data?.text() ?? '' }
  }

  const title = payload.title || 'Waggle'
  const options = {
    body: payload.body || 'You have a new notification.',
    data: { url: payload.url || '/notifications' },
    tag: payload.tag || undefined,
  }

  event.waitUntil(self.registration.showNotification(title, options))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = new URL(event.notification.data?.url || '/notifications', self.location.origin)
  if (target.origin !== self.location.origin) return

  event.waitUntil(
    (async () => {
      const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const existing = clients.find((client) => new URL(client.url).origin === target.origin)
      if (existing) {
        const client = await existing.navigate(target.href)
        return client?.focus()
      }
      return self.clients.openWindow(target.href)
    })(),
  )
})
