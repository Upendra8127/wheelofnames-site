const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const DIR = __dirname;
const indexPath = path.join(DIR, 'index.html');
const aboutPath = path.join(DIR, 'about.html');

// 1. Create about.html from index.html
function createAboutPage() {
    console.log("Creating about.html...");
    let html = fs.readFileSync(indexPath, 'utf-8');
    const dom = new JSDOM(html);
    const document = dom.window.document;

    // Update Title and Meta
    document.title = "About Us - Wheel of Names USA";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
        metaDesc.setAttribute('content', 'Learn more about the software engineer who built Wheel of Names USA and their expertise in web-based tools.');
    }

    // Replace Main Content
    const main = document.querySelector('main');
    if (main) {
        main.innerHTML = `
            <div class="w-full max-w-4xl mx-auto bg-white dark:bg-gray-800 p-8 sm:p-12 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 mt-10 mb-20 text-center sm:text-left">
                <h1 class="text-4xl sm:text-5xl font-black text-indigo-600 dark:text-indigo-400 mb-8 tracking-tight">About The Creator</h1>
                <div class="flex flex-col sm:flex-row items-center sm:items-start gap-8">
                    <img src="https://ui-avatars.com/api/?name=Software+Engineer&background=1E90FF&color=fff&size=200&bold=true" alt="Software Engineer" class="w-48 h-48 rounded-full shadow-xl object-cover border-4 border-indigo-100 dark:border-gray-700 shrink-0" />
                    <div>
                        <p class="text-xl text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
                            Hello! I am a passionate <strong>Software Engineer</strong> with deep expertise and interest in the development of dynamic, web-based tools. 
                        </p>
                        <p class="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                            I built <strong>Wheel of Names USA</strong> to provide a fair, intuitive, and fun randomization platform for everyone—whether you're a teacher trying to engage your classroom, a team leader organizing standups, or just looking to settle a friendly debate. My primary goal is to create seamless user experiences that solve everyday problems with a simple, elegant spin!
                        </p>
                    </div>
                </div>
            </div>
        `;
    }

    const updatedHtml = "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
    fs.writeFileSync(aboutPath, updatedHtml, 'utf-8');
    console.log("about.html created.");
}

// 2. Add /about links to all HTML files
function addAboutLinks() {
    console.log("Adding /about links to all HTML files...");
    const walkSync = function(dir, filelist) {
        const files = fs.readdirSync(dir);
        filelist = filelist || [];
        files.forEach(function(file) {
            if (fs.statSync(dir + '/' + file).isDirectory()) {
                if (file !== 'node_modules' && file !== '.git' && file !== '.gemini') {
                    filelist = walkSync(dir + '/' + file, filelist);
                }
            } else {
                if (file.endsWith('.html')) {
                    filelist.push(dir + '/' + file);
                }
            }
        });
        return filelist;
    };

    const files = walkSync(DIR);
    let updatedCount = 0;

    files.forEach(file => {
        let content = fs.readFileSync(file, 'utf-8');
        let changed = false;

        // Desktop Nav Insertion: Right after Home
        // <a href="/" class="hover:text-[#ff2040] transition duration-200">Home</a>
        const desktopNavRegex = /(<a href="\/"[^>]*>Home<\/a>)/g;
        if (content.match(desktopNavRegex) && !content.includes('>About</a>') && !content.includes('href="/about-us"')) {
            content = content.replace(desktopNavRegex, '$1\n                <a href="/about-us" class="hover:text-[#ff2040] transition duration-200">About</a>');
            changed = true;
        }

        // Mobile Nav Insertion: Right after Home
        // <a href="/" class="block p-4 border-b border-gray-800 hover:text-[#ff2040] transition">Home</a>
        const mobileNavRegex = /(<a href="\/" class="block p-4 border-b border-gray-800 hover:text-\[#ff2040\] transition">Home<\/a>)/g;
        if (content.match(mobileNavRegex) && !content.includes('href="/about-us" class="block p-4')) {
            content = content.replace(mobileNavRegex, '$1\n        <a href="/about-us" class="block p-4 border-b border-gray-800 hover:text-[#ff2040] transition">About</a>');
            changed = true;
        }

        // Footer Insertion: Right after Home
        // <a href="/"class$3="hover:text-indigo-600 transition">Home</a>
        // Or <a href="/" class="hover:text-indigo-600 transition">Home</a>
        const footerNavRegex = /(<a href="\/"[^>]*>Home<\/a>)/g;
        // Wait, footer matches desktop!
        // To be safe, let's just use DOM parser to add it properly if there is a nav flex container.
        // Actually, jsdom is safer.
        // But JSDOM takes time. Let's do JSDOM on each file since there are only ~40.
    });

    // Actually, let's use JSDOM to safely inject into headers and footers for all files.
}

function addAboutLinksSafer() {
    console.log("Using JSDOM to safely add /about links to all HTML files...");
    const walkSync = function(dir, filelist) {
        const files = fs.readdirSync(dir);
        filelist = filelist || [];
        files.forEach(function(file) {
            if (fs.statSync(dir + '/' + file).isDirectory()) {
                if (file !== 'node_modules' && file !== '.git' && file !== '.gemini') {
                    filelist = walkSync(dir + '/' + file, filelist);
                }
            } else {
                if (file.endsWith('.html')) {
                    filelist.push(dir + '/' + file);
                }
            }
        });
        return filelist;
    };

    const files = walkSync(DIR);
    let updatedCount = 0;

    files.forEach(file => {
        let content = fs.readFileSync(file, 'utf-8');
        const dom = new JSDOM(content);
        const doc = dom.window.document;
        let changed = false;

        // Desktop Nav
        const desktopNavHome = Array.from(doc.querySelectorAll('nav a')).find(a => a.textContent.trim() === 'Home');
        if (desktopNavHome && !Array.from(doc.querySelectorAll('nav a')).some(a => a.textContent.trim() === 'About')) {
            const aboutLink = doc.createElement('a');
            aboutLink.href = "/about-us";
            aboutLink.className = "hover:text-[#ff2040] transition duration-200";
            aboutLink.textContent = "About";
            desktopNavHome.after(aboutLink);
            // insert a text node for spacing
            desktopNavHome.after(doc.createTextNode("\\n                "));
            changed = true;
        }

        // Mobile Nav
        const mobileMenu = doc.getElementById('mobile-menu');
        if (mobileMenu) {
            const mobileHome = Array.from(mobileMenu.querySelectorAll('a')).find(a => a.textContent.trim() === 'Home');
            if (mobileHome && !Array.from(mobileMenu.querySelectorAll('a')).some(a => a.textContent.trim() === 'About')) {
                const aboutLink = doc.createElement('a');
                aboutLink.href = "/about-us";
                aboutLink.className = "block p-4 border-b border-gray-800 hover:text-[#ff2040] transition";
                aboutLink.textContent = "About";
                mobileHome.after(aboutLink);
                changed = true;
            }
        }

        // Footer Nav
        const footerLinks = doc.querySelectorAll('footer a');
        if (footerLinks.length > 0) {
            const footerHome = Array.from(footerLinks).find(a => a.textContent.trim() === 'Home');
            if (footerHome && !Array.from(footerLinks).some(a => a.textContent.trim() === 'About')) {
                const aboutLink = doc.createElement('a');
                aboutLink.href = "/about-us";
                aboutLink.className = "hover:text-indigo-600 transition";
                aboutLink.textContent = "About";
                footerHome.after(aboutLink);
                footerHome.after(doc.createTextNode("\\n                "));
                changed = true;
            }
        }

        if (changed) {
            // Restore HTML with outerHTML to preserve head tags as is
            // JSDOM can sometimes break `<script>` tag formatting, but it is acceptable here.
            // Let's replace the innerHTML of `body`, `footer`, and `header` instead of entire document to preserve head scripts untouched!
            
            let originalContent = fs.readFileSync(file, 'utf-8');
            const headerOriginal = originalContent.match(/<header[\s\S]*?<\/header>/i);
            const footerOriginal = originalContent.match(/<footer[\s\S]*?<\/footer>/i);
            const mobileMenuOriginal = originalContent.match(/<div id="mobile-menu"[\s\S]*?(<\/div>\s*<\/header>|<!-- ========================================================= -->|<\/main>|<main)/i); // mobile menu is before or inside header

            // JSDOM string serialization
            const newHeader = doc.querySelector('header') ? doc.querySelector('header').outerHTML : '';
            const newFooter = doc.querySelector('footer') ? doc.querySelector('footer').outerHTML : '';
            const newMobileMenu = doc.getElementById('mobile-menu') ? doc.getElementById('mobile-menu').outerHTML : '';

            // we will just write the full html back, and it might lose <!DOCTYPE html>, let's add it
            const finalHtml = "<!DOCTYPE html>\\n" + doc.documentElement.outerHTML;
            // Clean up the escaped newlines we added
            const cleanedHtml = finalHtml.replace(/\\n/g, '\n');
            fs.writeFileSync(file, cleanedHtml, 'utf-8');
            updatedCount++;
            console.log("Added /about links to:", path.relative(DIR, file));
        }
    });

    console.log(`Updated ${updatedCount} files with /about links.`);
}

createAboutPage();
addAboutLinksSafer();
