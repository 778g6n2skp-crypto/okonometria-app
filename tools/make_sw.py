import os, hashlib
root='/home/claude/app'
files=[]
for d,_,fs in os.walk(root):
    for f in fs:
        p=os.path.relpath(os.path.join(d,f),root)
        if p.startswith('.git') or p in ('sw.js','README.md') or p.startswith('test'): continue
        files.append(p)
files.sort()
hsh=hashlib.sha1(b''.join(open(os.path.join(root,f),'rb').read() for f in files)).hexdigest()[:10]
urls=['./']+['./'+f for f in files]
sw=f"""// Offline gyorsítótár. A verzió a fájlok tartalmából számolt hash; új verzió esetén a régi cache törlődik.
const CACHE = 'oko-{hsh}';
const FILES = {urls!r};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', e => {{
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {{ ignoreSearch: true }}).then(r => r || fetch(e.request).then(res => {{
    if (res.ok && new URL(e.request.url).origin === location.origin) {{ const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }}
    return res;
  }}).catch(() => caches.match('./'))));
}});
"""
open(os.path.join(root,'sw.js'),'w').write(sw.replace("'","'"))
print(hsh, len(files))
