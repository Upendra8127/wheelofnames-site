const fs = require('fs');
const path = require('path');
const projectRoot = __dirname;

const analyticsCode = `    <script async src="https://www.googletagmanager.com/gtag/js?id=G-2SVWNYX7NG"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-2SVWNYX7NG');
    </script>`;

const adsenseMeta = `    <meta name="google-adsense-account" content="ca-pub-2379426096017353">`;
const adsenseScript = `    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2379426096017353" crossorigin="anonymous"></script>`;

function updateTracking(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');

    // Remove any scattered existing tags
    content = content.replace(/\s*<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-2SVWNYX7NG"><\/script>/g, '');
    content = content.replace(/\s*<script>\s*window\.dataLayer = window\.dataLayer \|\| \[\];\s*function gtag\(\)\{dataLayer\.push\(arguments\);\}\s*gtag\('js', new Date\(\)\);\s*gtag\('config', 'G-2SVWNYX7NG'\);\s*<\/script>/g, '');
    content = content.replace(/\s*<meta name="google-adsense-account" content="ca-pub-2379426096017353">/g, '');
    content = content.replace(/\s*<script async src="https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js\?client=ca-pub-2379426096017353" crossorigin="anonymous"><\/script>/g, '');

    // Analytics: Injects early in the header
    if (content.includes('<!-- Dark Mode Initialization Script -->')) {
        content = content.replace(/(<!-- Dark Mode Initialization Script -->[\s\S]*?<\/script>)/, "$1\n" + analyticsCode);
    } else {
        content = content.replace(/<head>/i, "<head>\n" + analyticsCode);
    }

    // AdSense Meta: Middle of header
    if (content.includes('<meta name="theme-color"')) {
        content = content.replace(/(<meta name="theme-color"[^>]*>)/, "$1\n" + adsenseMeta);
    } else if (content.includes('</title>')) {
        content = content.replace(/(<\/title>)/i, "$1\n" + adsenseMeta);
    }

    // AdSense Script: Before CMP scripts / End of Head
    if (content.includes('<!-- Ezoic / CMP scripts -->')) {
        content = content.replace(/(<!-- Ezoic \/ CMP scripts -->)/i, adsenseScript + "\n    $1");
    } else if (content.includes('<script async src="https://cmp.gatekeeperconsent.com/min.js"')) {
        content = content.replace(/(<script async src="https:\/\/cmp\.gatekeeperconsent\.com\/min\.js")/i, adsenseScript + "\n    $1");
    } else {
        content = content.replace(/<\/head>/i, "\n" + adsenseScript + "\n</head>");
    }

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Placed tracking codes in: ${path.basename(filePath)}`);
}

function walkDir(dir) {
    if(!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach(file => {
        let fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) walkDir(fullPath);
        else if (fullPath.endsWith('.html')) updateTracking(fullPath);
    });
}

function processSingleFile(fullPath) {
    if(!fs.existsSync(fullPath)) return;
    updateTracking(fullPath);
}

processSingleFile(path.join(projectRoot, 'index.html'));
processSingleFile(path.join(projectRoot, 'index_test.html'));
walkDir(path.join(projectRoot, 'tools'));
walkDir(path.join(projectRoot, 'src', 'pages'));
console.log('Successfully completed applying exact positions for Tracking Codes on all pages.');
