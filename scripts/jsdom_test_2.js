const jsdom = require("jsdom");
const { JSDOM } = jsdom;
const fs = require('fs');
const path = require('path');

const targetPath = path.join('c:/Users/Upendra Yadav/Desktop/wheel -newupdated/public/index_test.html');
const originalHtml = fs.readFileSync(targetPath, 'utf8');

const dom = new JSDOM(originalHtml, { runScripts: "dangerously", resources: "usable" });

dom.window.document.addEventListener('DOMContentLoaded', () => {
    console.log("JSDOM DOMContentLoaded fired!");
    setTimeout(() => {
        const menu = dom.window.document.getElementById('mobile-menu');
        const toggle = dom.window.document.getElementById('menu-toggle');
        
        console.log("BEFORE CLICK, mobile-menu classList: ", menu ? menu.className : 'NOT FOUND');
        
        if (toggle && menu) {
            console.log("Clicking menu-toggle now...");
            const event = new dom.window.MouseEvent('click', { bubbles: true, cancelable: true, view: dom.window });
            toggle.dispatchEvent(event);
            
            console.log("AFTER CLICK, mobile-menu classList: ", menu.className);
        } else {
            console.log("Error: menu-toggle or mobile-menu elements could not be resolved from DOM!");
        }
    }, 1000);
});
