const C='dawai-v7',META='dawai-meta',FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==META).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin&&!u.hostname.includes('fonts.g'))return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
self.addEventListener('push',e=>{
  e.waitUntil((async()=>{
    let title='دوائي',body='جه ميعاد الدوا';
    try{
      const c=await caches.open(META),r=await c.match('meta'),m=r?await r.json():null;
      if(m&&m.push){
        const list=await (await fetch(m.push+'/pending?id='+encodeURIComponent(m.id),{cache:'no-store'})).json();
        if(Array.isArray(list)&&list.length){
          const last=list.slice(-3);
          if(last.length===1){title=last[0].title;body=last[0].body}
          else{title='ميعاد '+last.length+' أدوية';body=last.map(x=>x.title.replace(/^ميعاد /,'')+' ('+x.body+')').join('، ')}
        }
      }
    }catch(err){}
    await self.registration.showNotification(title,{body,icon:'icon-192.png',badge:'icon-192.png',tag:'dawai-dose',renotify:true,requireInteraction:true,vibrate:[300,150,300,150,300]});
  })());
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.length?l[0].focus():self.clients.openWindow('./')))});
