// The web build injects all hashed bundles, the HTML shell and game artwork.
// Never delete or respond from another application on the same Pages origin.
const root = new URL(self.registration.scope)
const prefix = 'sweet-match-test-dotearly14cross:' + root.pathname + ':'
const revision = "f71d0bd57e29c1556156"
const cacheName = prefix + revision
const urls = ["assets/atlas.json","assets/atlas.png","assets/game-CzYmusHn.css","assets/game-DnZB9S6e.js","assets/index--y9K9Xwx.css","assets/index-BRhKC4Wo.js","assets/v2-C44JwcZt.json","assets/v2-DnkB168y.png","assets/v2-app-D69XXZWy.js","assets/v2-app-mWDqeUza.css","assets/viewport-CUtrQpTx.js","assets/worlds/0.png","assets/worlds/1.png","assets/worlds/2.png","assets/worlds/3.png","assets/worlds/4.png","assets/worlds/5.png","assets/worlds/6.png","assets/worlds/7.png","assets/worlds/8.png","assets/worlds/9.png","index.html"].map(file => new URL(file,root).href)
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
