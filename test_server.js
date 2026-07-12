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
            let contentType = 'text/html';
            if (filePath.endsWith('.js')) contentType = 'text/javascript';
            if (filePath.endsWith('.css')) contentType = 'text/css';
            if (filePath.endsWith('.svg')) contentType = 'image/svg+xml';
            if (filePath.endsWith('.png')) contentType = 'image/png';
            if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) contentType = 'image/jpeg';
            res.writeHead(200, { 'Content-Type': contentType }); 
            res.end(content, 'utf-8'); 
        }
    });
}).listen(8080);
console.log('Test Server running at http://localhost:8080');
