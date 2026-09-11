const http = require('http');
const fs = require('fs');
const path = require('path');

http.createServer((req, res) => {
    let urlPath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
    let filePath = path.join(__dirname, urlPath);
    let extname = String(path.extname(filePath)).toLowerCase();

    if (!extname && !fs.existsSync(filePath)) {
        filePath += '.html';
    }

    fs.readFile(filePath, (error, content) => {
        if (error) { res.writeHead(404); res.end('Error'); } 
        else { 
            let contentType = 'text/html; charset=utf-8';
            if (filePath.endsWith('.js')) contentType = 'application/javascript; charset=utf-8';
            if (filePath.endsWith('.css')) contentType = 'text/css; charset=utf-8';
            if (filePath.endsWith('.json')) contentType = 'application/json; charset=utf-8';
            if (filePath.endsWith('.svg')) contentType = 'image/svg+xml';
            if (filePath.endsWith('.png')) contentType = 'image/png';
            if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) contentType = 'image/jpeg';

            const headers = {
                'Content-Type': contentType,
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache',
                'Expires': '0',
                'X-Content-Type-Options': 'nosniff'
            };

            if (filePath.endsWith('sw.js')) {
                headers['Service-Worker-Allowed'] = '/';
            }

            res.writeHead(200, headers); 
            res.end(content, 'utf-8'); 
        }
    });
}).listen(8080);
console.log('Test Server running at http://localhost:8080');
