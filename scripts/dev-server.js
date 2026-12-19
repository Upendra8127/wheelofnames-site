#!/usr/bin/env node
/**
 * Zero-dependency local server that behaves like the production .htaccess:
 *   /tools/chore-wheel        -> tools/chore-wheel.html
 *   /tools/chore-wheel.html   -> 301 to /tools/chore-wheel
 *   /tools                    -> tools/index.html
 * Private folders (content, scripts, tests, reports, docs, .git ...) return 404.
 *
 *   node scripts/dev-server.js [--port 3000] [--with-sw]
 *
 * The service worker (sw.js) is replaced by a stub that unregisters itself, so
 * your edits always show up. Use --with-sw to serve the real one.
 */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const argv = process.argv.slice(2);
const portArg = argv.indexOf('--port');
const START_PORT = Number(process.env.PORT || (portArg >= 0 ? argv[portArg + 1] : 0) || 3000);
const WITH_SW = argv.includes('--with-sw');

const BLOCKED = /^\/(content|scripts|tests|reports|docs|node_modules|\.git|\.github)(\/|$)/i;
const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.mjs': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.webmanifest': 'application/manifest+json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.ico': 'image/x-icon',
    '.txt': 'text/plain; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.csv': 'text/csv; charset=utf-8',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.ogg': 'audio/ogg'
};

const SW_STUB = `self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).then(() => self.registration.unregister())
));
`;

function send(res, status, body, type) {
    res.writeHead(status, { 'Content-Type': type || 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(body);
}

function handler(req, res) {
    const url = new URL(req.url, 'http://localhost');
    let pathname;
    try {
        pathname = decodeURIComponent(url.pathname);
    } catch {
        return send(res, 400, 'Bad request');
    }
    if (pathname.includes('\0')) return send(res, 400, 'Bad request');

    const rel = path.posix.normalize(pathname);
    const abs = path.join(ROOT, rel);
    if (!abs.startsWith(ROOT) || BLOCKED.test(rel)) return send(res, 404, 'Not found');

    if (rel === '/sw.js' && !WITH_SW) return send(res, 200, SW_STUB, MIME['.js']);

    if (rel === '/index.html') {
        res.writeHead(301, { Location: '/' + url.search });
        return res.end();
    }
    if (/^\/(tools|blog|es|pt)$/i.test(rel)) {
        res.writeHead(301, { Location: rel + '/' + url.search });
        return res.end();
    }

    const htmlMatch = rel.match(/^(.*)\.html$/i);
    if (htmlMatch && !/(^|\/)index\.html$/i.test(rel) && fs.existsSync(abs)) {
        res.writeHead(301, { Location: (htmlMatch[1] || '/') + url.search });
        return res.end();
    }

    const file = [abs, abs + '.html', path.join(abs, 'index.html')].find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
    if (!file) return send(res, 404, 'Not found: ' + pathname);

    res.writeHead(200, {
        'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
}

function listen(port, attemptsLeft) {
    const server = http.createServer(handler);
    server.on('error', (err) => {
        if (err.code === 'EADDRINUSE' && attemptsLeft > 0) return listen(port + 1, attemptsLeft - 1);
        console.error('Could not start the server: ' + err.message);
        process.exit(1);
    });
    server.listen(port, '127.0.0.1', () => {
        console.log(`\n  Wheel of Names - local server running\n  Open:  http://localhost:${port}\n  Stop:  press Ctrl+C\n`);
    });
}

listen(START_PORT, 10);
