const fs = require('fs');
const path = require('path');

const safeStorageCode = `
const safeStorage = {
    getItem(key, fallback = null) {
        try {
            if (typeof window !== 'undefined' && window.localStorage) {
                const val = window.localStorage.getItem(key);
                return val !== null ? val : fallback;
            }
        } catch (e) {}
        return fallback;
    },
    setItem(key, value) {
        try {
            if (typeof window !== 'undefined' && window.localStorage) {
                window.localStorage.setItem(key, value);
            }
        } catch (e) {}
    },
    removeItem(key) {
        try {
            if (typeof window !== 'undefined' && window.localStorage) {
                window.localStorage.removeItem(key);
            }
        } catch (e) {}
    }
};
`;

// 1. Update src/js/wheel-engine.js
const wePath = path.resolve(__dirname, '..', 'src', 'js', 'wheel-engine.js');
let weContent = fs.readFileSync(wePath, 'utf8');

if (!weContent.includes('const safeStorage = {')) {
    weContent = safeStorageCode + '\n' + weContent;
}

// Replace localStorage calls in wheel-engine.js
weContent = weContent.replace(/localStorage\.getItem\(([^)]+)\)/g, 'safeStorage.getItem($1)');
weContent = weContent.replace(/localStorage\.setItem\(([^,]+),\s*([^)]+)\)/g, 'safeStorage.setItem($1, $2)');
weContent = weContent.replace(/localStorage\.removeItem\(([^)]+)\)/g, 'safeStorage.removeItem($1)');

fs.writeFileSync(wePath, weContent, 'utf8');
console.log('wheel-engine.js updated with safeStorage');

// 2. Update src/js/app.js
const appPath = path.resolve(__dirname, '..', 'src', 'js', 'app.js');
let appContent = fs.readFileSync(appPath, 'utf8');

if (!appContent.includes('const safeStorage = {')) {
    appContent = safeStorageCode + '\n' + appContent;
}

// Replace localStorage calls in app.js
appContent = appContent.replace(/localStorage\.getItem\(([^)]+)\)/g, 'safeStorage.getItem($1)');
appContent = appContent.replace(/localStorage\.setItem\(([^,]+),\s*([^)]+)\)/g, 'safeStorage.setItem($1, $2)');
appContent = appContent.replace(/localStorage\.removeItem\(([^)]+)\)/g, 'safeStorage.removeItem($1)');

fs.writeFileSync(appPath, appContent, 'utf8');
console.log('app.js updated with safeStorage');
