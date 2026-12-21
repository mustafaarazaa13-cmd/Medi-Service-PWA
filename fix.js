// Medi Service - link import fix (index.html ke aakhir mein <script src="fix.js"></script> lagayein)
(function () {
  const WORKER_URL = ''; // optional: apna Cloudflare Worker URL, e.g. 'https://medi-proxy.xxx.workers.dev'
  const PUBLIC_PROXIES = [
    u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u),
    u => 'https://corsproxy.io/?' + encodeURIComponent(u),
  ];

  async function grab(url) {
    const tries = [];
    if (WORKER_URL) tries.push(WORKER_URL.replace(/\/$/, '') + '/?url=' + encodeURIComponent(url));
    tries.push(url);
    PUBLIC_PROXIES.forEach(p => tries.push(p(url)));
    let err;
    for (const t of tries) {
      try {
        const r = await fetch(t, { credentials: 'omit', redirect: 'follow' });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const type = (r.headers.get('content-type') || '').toLowerCase();
        if (type.includes('pdf')) return { blob: await r.blob() };
        const text = await r.text();
        if (text.trim().length < 30) throw new Error('Khali page');
        return { text };
      } catch (e) { err = e; }
    }
    throw err || new Error('Link load nahi hua');
  }

  async function deep(url, d = 0) {
    const res = await grab(url);
    if (res.blob) return res;
    const doc = new DOMParser().parseFromString(res.text, 'text/html');
    const body = (doc.body && doc.body.textContent || '').trim();
    const fr = doc.querySelector('iframe[src],frame[src]');
    if (fr && body.length < 300 && d < 3) return deep(new URL(fr.getAttribute('src'), url).href, d + 1);
    const mr = doc.querySelector('meta[http-equiv="refresh" i]');
    const m = mr && (mr.content.match(/url=(.+)/i) || [])[1];
    if (m && d < 3) return deep(new URL(m.trim().replace(/['"]/g, ''), url).href, d + 1);
    return res;
  }

  async function importLink() {
    const input = document.getElementById('listUrl');
    const btn = document.getElementById('importLink');
    const status = document.getElementById('uploadStatus');
    const raw = input.value.trim();
    if (!raw) { alert('Pehle link paste karein.'); return; }
    btn.disabled = true; btn.textContent = 'Importing...';
    try {
      status.textContent = 'Link load ho raha hai...';
      const url = normalizeSharedListUrl(raw);
      const res = await deep(url);
      const host = new URL(url).hostname;
      const file = res.blob
        ? new File([res.blob], host + '.pdf', { type: 'application/pdf' })
        : new File([res.text], host + '.html', { type: 'text/html' });
      await processFiles([file]); // bilkul file upload wala parser
      input.value = '';
    } catch (e) {
      status.textContent = 'Link import nahi ho saka: ' + e.message;
    } finally {
      btn.disabled = false; btn.textContent = 'Paste / Import list link';
    }
  }

  const old = document.getElementById('importLink');
  if (old) {
    const fresh = old.cloneNode(true); // purana click handler hatane ke liye
    old.replaceWith(fresh);
    fresh.addEventListener('click', importLink);
  }
})();
