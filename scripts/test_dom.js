const fs = require('fs');
const jsdom = require("jsdom");
const { JSDOM } = jsdom;

const html = fs.readFileSync('public/index.html', 'utf8');
const dom = new JSDOM(html);
const document = dom.window.document;

const links = document.querySelectorAll('.absolute.left-1\\/2 > a');
console.log(`Found ${links.length} links in mega menu.`);
const textContents = Array.from(links).map(a => a.textContent.trim());
console.log(textContents);
