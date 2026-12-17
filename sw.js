

const root = new URL(self.registration.scope)
const prefix = 'sweet-match:' + root.pathname + ':'
const revision = "de066488d4a52b593e1f"
const cacheName = prefix + revision
const urls = ["assets/atlas.json","assets/atlas.png","assets/game-15fbbbca5750eb.js","assets/game-502ff0e1851ad4.css","assets/worlds/0.png","assets/worlds/1.png","assets/worlds/2.png","assets/worlds/3.png","assets/worlds/4.png","assets/worlds/5.png","assets/worlds/6.png","assets/worlds/7.png","assets/worlds/8.png","assets/worlds/9.png","index.html"].map(file => new URL(file,root).href)
const shell = new URL('index.html',root).href
self.addEventListener('install',event => {
  event.waitUntil((async()=>{
    const cache = await caches.open(cacheName)
    await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name)
    }
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  const req = event.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return
  if (req.mode === 'navigate') {
    if (url.pathname !== root.pathname && url.pathname !== new URL(shell).pathname) return
    event.respondWith((async()=>{
      try {
        const response = await fetch(req,{cache:'no-cache'})
        if (response.ok) return response
      } catch { /* offline */ }
      return (await caches.match(shell,{cacheName})) || Response.error()
    })())
  } else if (urls.includes(url.href)) {
    event.respondWith(caches.match(url.href,{cacheName,ignoreVary:true}).then(hit=>hit || fetch(req)))
  }
})
