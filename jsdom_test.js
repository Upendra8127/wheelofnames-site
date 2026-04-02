const jsdom = require("jsdom");
const { JSDOM } = jsdom;
const fs = require('fs');
const path = require('path');

const targetPath = path.join('c:/Users/Upendra Yadav/Desktop/wheel -newupdated/public/index.html');
const originalHtml = fs.readFileSync(targetPath, 'utf8');

// We simulate a browser environment
const dom = new JSDOM(originalHtml, { runScripts: "dangerously", resources: "usable" });

dom.window.document.addEventListener('DOMContentLoaded', () => {
    console.log("JSDOM DOMContentLoaded fired!");
    setTimeout(() => {
        const menu = dom.window.document.getElementById('mobile-menu');
        const toggle = dom.window.document.getElementById('menu-toggle');
        
        console.log("BEFORE CLICK, mobile-menu classes: ", menu ? menu.className : 'NOT FOUND');
        
        if (toggle && menu) {
            console.log("Clicking menu-toggle now...");
            // Manufacture a real click event
            const event = new dom.window.MouseEvent('click', { bubbles: true, cancelable: true, view: dom.window });
            toggle.dispatchEvent(event);
            
            console.log("AFTER CLICK, mobile-menu classes: ", menu.className);
        } else {
            console.log("Error: menu-toggle or mobile-menu elements could not be resolved from DOM!");
        }
    }, 500);
});
