const fs = require('fs');
const { JSDOM } = require('jsdom');
const html = fs.readFileSync('index.html', 'utf-8');
const dom = new JSDOM(html);
const document = dom.window.document;

const cards = document.querySelectorAll('.use-case-card');
cards.forEach((card, i) => {
    let h3 = card.querySelector('h3');
    let p = card.querySelector('p');
    if(h3 && p) {
        console.log(`[${i}] H3: ${h3.textContent.trim()}\nP: ${p.textContent.trim().substring(0, 150)}...`);
    } else {
        console.log(`[${i}] H3: ${h3 ? h3.textContent.trim() : 'none'} (no P)`);
    }
});
