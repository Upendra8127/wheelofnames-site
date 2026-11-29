#!/usr/bin/env node
/**
 * Generates optimized WebP/JPG assets, author portrait, PWA PNG icons,
 * static hero wheel fallback, unique OG cards (1200x630 < 80 KB),
 * and unique featured images for every blog post and tool page using sharp.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const IMG_DIR = path.join(ROOT, 'assets', 'images');
const OG_DIR = path.join(IMG_DIR, 'og');
const BLOG_IMG_DIR = path.join(IMG_DIR, 'blog');
const TOOLS_IMG_DIR = path.join(IMG_DIR, 'tools');
const ICON_DIR = path.join(ROOT, 'assets', 'icons');
const GUIDES_DIR = path.join(ROOT, 'content', 'guides');

const escXml = (s) =>
    String(s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');

function wrapLines(text, maxChars = 34, maxLines = 3) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (const w of words) {
        const next = current ? current + ' ' + w : w;
        if (next.length <= maxChars) {
            current = next;
        } else {
            if (current) lines.push(current);
            current = w;
            if (lines.length === maxLines - 1) break;
        }
    }
    if (current && lines.length < maxLines) lines.push(current);
    if (words.join(' ').length > lines.join(' ').length && lines.length > 0) {
        lines[lines.length - 1] = lines[lines.length - 1].slice(0, Math.max(0, maxChars - 3)) + '...';
    }
    return lines;
}

const PALETTES = [
    { bg1: '#0B0628', bg2: '#1e1145', accent: '#ff2040', soft: '#fda4af', pill: '#311038' },
    { bg1: '#0f172a', bg2: '#1e3a8a', accent: '#38bdf8', soft: '#bae6fd', pill: '#0c4a6e' },
    { bg1: '#064e3b', bg2: '#0f766e', accent: '#34d399', soft: '#a7f3d0', pill: '#065f46' },
    { bg1: '#3b0764', bg2: '#581c87', accent: '#f472b6', soft: '#fbcfe8', pill: '#4c1d95' },
    { bg1: '#1e1b4b', bg2: '#312e81', accent: '#fbbf24', soft: '#fde68a', pill: '#3730a3' },
    { bg1: '#18181b', bg2: '#3f3f46', accent: '#fb7185', soft: '#fecdd3', pill: '#27272a' }
];

function ogCardSvg({ tag, title, subtitle, paletteIdx = 0, badge = 'wheelofnames-usa.com' }) {
    const p = PALETTES[paletteIdx % PALETTES.length];
    const lines = wrapLines(title, 25, 3);
    const titleTspans = lines
        .map((line, i) => `<tspan x="72" dy="${i === 0 ? 0 : 54}">${escXml(line)}</tspan>`)
        .join('');
    const subLines = wrapLines(subtitle || 'Free Fair Random Picker Wheel & Decision Science Guides', 44, 3);
    const subTspans = subLines
        .map((line, i) => `<tspan x="72" dy="${i === 0 ? 0 : 30}">${escXml(line)}</tspan>`)
        .join('');
    const startY = lines.length === 1 ? 285 : lines.length === 2 ? 255 : 230;
    const subY = startY + lines.length * 54 + 20;

    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${p.bg1}"/>
      <stop offset="100%" stop-color="${p.bg2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="85%" cy="50%" r="45%">
      <stop offset="0%" stop-color="${p.accent}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${p.bg1}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <!-- Stylized Decorative Wheel on Right -->
  <g transform="translate(1000, 315)">
    <circle r="195" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="22"/>
    <path d="M0,0 L0,-175 A175,175 0 0,1 151.5,-87.5 Z" fill="#ff2040" opacity="0.92"/>
    <path d="M0,0 L151.5,-87.5 A175,175 0 0,1 151.5,87.5 Z" fill="#f59e0b" opacity="0.92"/>
    <path d="M0,0 L151.5,87.5 A175,175 0 0,1 0,175 Z" fill="#10b981" opacity="0.92"/>
    <path d="M0,0 L0,175 A175,175 0 0,1 -151.5,87.5 Z" fill="#3b82f6" opacity="0.92"/>
    <path d="M0,0 L-151.5,87.5 A175,175 0 0,1 -151.5,-87.5 Z" fill="#8b5cf6" opacity="0.92"/>
    <path d="M0,0 L-151.5,-87.5 A175,175 0 0,1 0,-175 Z" fill="#ec4899" opacity="0.92"/>
    <circle r="175" fill="none" stroke="#ffffff" stroke-width="4" stroke-opacity="0.4"/>
    <circle r="44" fill="#ffffff" stroke="${p.accent}" stroke-width="5"/>
    <text x="0" y="7" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="20" fill="#0B0628" text-anchor="middle">SPIN</text>
    <polygon points="0,-155 -16,-202 16,-202" fill="#ff2040" stroke="#ffffff" stroke-width="3"/>
  </g>
  <!-- Left Card Content -->
  <rect x="72" y="76" width="44" height="44" rx="12" fill="#ff2040"/>
  <text x="94" y="107" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-style="italic" font-size="26" fill="#ffffff" text-anchor="middle">W</text>
  <text x="130" y="98" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="18" letter-spacing="3" fill="${p.soft}">WHEEL OF NAMES</text>
  <text x="130" y="117" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="13" fill="rgba(255,255,255,0.65)">${escXml(badge)}</text>
  <rect x="72" y="142" width="${Math.min(340, Math.max(150, String(tag).length * 13 + 36))}" height="34" rx="17" fill="${p.accent}" fill-opacity="0.22" stroke="${p.accent}" stroke-width="1.5"/>
  <text x="92" y="164" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="15" letter-spacing="1" fill="${p.soft}">${escXml(String(tag).toUpperCase())}</text>
  <text y="${startY}" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="42" fill="#ffffff">${titleTspans}</text>
  <text y="${subY}" font-family="Arial, Helvetica, sans-serif" font-weight="500" font-size="21" fill="rgba(226,232,240,0.9)">${subTspans}</text>
  <text x="72" y="564" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="16" fill="${p.soft}">CSPRNG Fair Draw  •  Zero Sign-Up  •  Runs in Your Browser</text>
</svg>`;
}

function heroWheelSvg() {
    const slices = [
        ['#ef4444', 'Emma'],
        ['#f59e0b', 'Liam'],
        ['#10b981', 'Olivia'],
        ['#3b82f6', 'Noah'],
        ['#8b5cf6', 'Ava'],
        ['#ec4899', 'Ethan'],
        ['#06b6d4', 'Sophia'],
        ['#84cc16', 'Lucas']
    ];
    const r = 260;
    const cx = 300;
    const cy = 300;
    const paths = slices
        .map(([col, label], idx) => {
            const a1 = (idx * 2 * Math.PI) / slices.length - Math.PI / 2;
            const a2 = ((idx + 1) * 2 * Math.PI) / slices.length - Math.PI / 2;
            const x1 = cx + r * Math.cos(a1);
            const y1 = cy + r * Math.sin(a1);
            const x2 = cx + r * Math.cos(a2);
            const y2 = cy + r * Math.sin(a2);
            const mid = ((a1 + a2) / 2) * (180 / Math.PI);
            return `
      <path d="M${cx},${cy} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 0,1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${col}" stroke="#ffffff" stroke-width="3"/>
      <text x="0" y="0" transform="translate(${cx},${cy}) rotate(${mid.toFixed(1)}) translate(${r * 0.62}, 6)" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="20" fill="#ffffff" text-anchor="middle">${escXml(label)}</text>`;
        })
        .join('');

    return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
  <rect width="600" height="600" fill="#f8fafc"/>
  <circle cx="${cx}" cy="${cy}" r="${r + 12}" fill="#e2e8f0"/>
  ${paths}
  <circle cx="${cx}" cy="${cy}" r="56" fill="#ff2040" stroke="#ffffff" stroke-width="6"/>
  <text x="${cx}" y="${cy + 8}" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="24" fill="#ffffff" text-anchor="middle">SPIN</text>
  <polygon points="${cx},52 ${cx - 18},12 ${cx + 18},12" fill="#ef4444" stroke="#ffffff" stroke-width="3"/>
</svg>`;
}

async function main() {
    fs.mkdirSync(OG_DIR, { recursive: true });
    fs.mkdirSync(BLOG_IMG_DIR, { recursive: true });
    fs.mkdirSync(ICON_DIR, { recursive: true });

    // 1. Author photo from profile.png
    const profileSrc = path.join(ROOT, 'profile.png');
    if (fs.existsSync(profileSrc)) {
        await sharp(profileSrc).resize(256, 256, { fit: 'cover' }).webp({ quality: 84 }).toFile(path.join(IMG_DIR, 'author-upendra-yadav.webp'));
        await sharp(profileSrc).resize(256, 256, { fit: 'cover' }).jpeg({ quality: 85 }).toFile(path.join(IMG_DIR, 'author-upendra-yadav.jpg'));
        console.log('Generated author-upendra-yadav.{webp,jpg}');
    }

    // 2. PWA PNG Icons from clean SVG
    const iconSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#1e0a6e"/>
  <circle cx="256" cy="256" r="210" fill="none" stroke="#ff2040" stroke-width="24" stroke-opacity="0.45"/>
  <text x="264" y="346" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-style="italic" font-size="290" fill="#0B0628" text-anchor="middle">W</text>
  <text x="252" y="336" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-style="italic" font-size="290" fill="#ff2040" text-anchor="middle">W</text>
</svg>`);
    await sharp(iconSvg).resize(192, 192).png().toFile(path.join(ICON_DIR, 'icon-192.png'));
    await sharp(iconSvg).resize(512, 512).png().toFile(path.join(ICON_DIR, 'icon-512.png'));
    await sharp(iconSvg).resize(180, 180).png().toFile(path.join(ICON_DIR, 'apple-touch-icon.png'));
    console.log('Generated PWA PNG icons (192, 512, apple-touch-icon)');

    // 3. Hero wheel static preview WebP
    await sharp(Buffer.from(heroWheelSvg())).webp({ quality: 82 }).toFile(path.join(IMG_DIR, 'wheel-hero-preview.webp'));
    console.log('Generated wheel-hero-preview.webp');

    // 4. Root / Hub / Landing OG Images (< 80 KB JPG 1200x630)
    const rootCards = [
        ['home', 'Free Picker Wheel', 'Wheel of Names – Random Name Picker & Decision Wheel', 'Spin a provably fair CSPRNG wheel with sound, confetti & bracket mode.', 0],
        ['es', 'En Español', 'Rueda de Nombres – Ruleta Aleatoria Gratis Online', 'Gira la ruleta para sorteos, clases y equipos 100% imparcial y gratis.', 1],
        ['pt', 'Em Português', 'Roleta de Nomes – Roleta Aleatória Grátis Online', 'Gire a roleta para sorteios, aulas e equipes com aleatoriedade CSPRNG.', 2],
        ['about', 'About Us', 'Meet Upendra Yadav – Creator of Wheel of Names', 'How we build zero-server, CSPRNG-verified random selection tools.', 3],
        ['faq', 'Help & FAQ', 'Frequently Asked Questions – Wheel of Names USA', 'Answers on CSPRNG fairness, CSV import, sound, privacy & embeds.', 4],
        ['contact', 'Support', 'Contact Wheel of Names Support Team', 'Report issues, suggest new wheels, or ask educator & creator questions.', 5],
        ['privacy', 'Privacy First', 'Privacy Policy – Wheel of Names USA', 'Your lists stay in your browser. Transparent analytics & GDPR rights.', 1],
        ['terms', 'Terms of Use', 'Terms & Conditions – Wheel of Names USA', 'Acceptable use, giveaway responsibility and open-source terms.', 5],
        ['disclaimer', 'Disclaimer', 'Fairness Disclaimer – Wheel of Names USA', 'Scope, limitations and responsible use of digital random draws.', 4],
        ['randomness-audit', 'Live Proof', '10,000-Spin Cryptographic Randomness Audit', 'Run a browser Pearson Chi-Square test and download an audit certificate.', 2],
        ['alternative', 'Comparison', 'Wheel of Names Alternatives Compared (2026)', 'Compare speed, privacy, tournament brackets and ads across spinner tools.', 0],
        ['tools-hub', '35 Free Wheels', 'Explore All 35 Specialized Random Picker Wheels', 'Classroom, standups, giveaways, dinner, sports, trivia & game spinners.', 1],
        ['blog-hub', 'Guides & Science', 'Decision Science, Classroom & Giveaway Guides', 'Evidence-based tutorials from the Wheel of Names editorial team.', 3],
        ['for-teachers', 'For Educators', 'Random Name Picker for Classrooms & Teachers', 'Warm calling, group makers, fair turns and interactive whiteboard tips.', 2],
        ['for-streamers', 'For Creators', 'Live Giveaway & Challenge Wheel for Streamers', 'Twitch, YouTube & Kick OBS overlays, FTC rules and verified winners.', 3],
        ['how-it-works', 'Architecture', 'How Wheel of Names Guarantees Cryptographic Fairness', 'Inside our Canvas 2D engine, quartic physics & Web Crypto CSPRNG.', 1],
        ['embed-guide', 'Embed Widget', 'How to Embed a Spinning Wheel on Your Site or LMS', 'Copy-paste iframe builder for Canvas, Notion, WordPress & blogs.', 4],
        ['changelog', 'Release History', 'Wheel of Names Changelog & Development Roadmap', 'Track performance, SEO, security and feature updates across versions.', 5]
    ];

    for (const [key, tag, title, subtitle, palIdx] of rootCards) {
        const svg = ogCardSvg({ tag, title, subtitle, paletteIdx: palIdx });
        await sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(OG_DIR, `${key}.jpg`));
    }
    console.log(`Generated ${rootCards.length} root/hub/landing OG images`);

    // 5. Unique Blog Featured + OG Images for every guide in content/guides/*.json
    if (fs.existsSync(GUIDES_DIR)) {
        const guides = fs.readdirSync(GUIDES_DIR).filter((f) => f.endsWith('.json')).sort();
        for (let i = 0; i < guides.length; i++) {
            const slug = guides[i].replace(/\.json$/, '');
            const g = JSON.parse(fs.readFileSync(path.join(GUIDES_DIR, guides[i]), 'utf8'));
            const svg = ogCardSvg({ tag: g.tag || 'Guide', title: g.h1 || g.title, subtitle: g.dek || g.description, paletteIdx: i });
            await sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(BLOG_IMG_DIR, `${slug}-og.jpg`));
            await sharp(Buffer.from(svg)).resize(960, 504).webp({ quality: 80 }).toFile(path.join(BLOG_IMG_DIR, `${slug}.webp`));
        }
        console.log(`Generated featured + OG images for ${guides.length} blog guide(s)`);
    }

    // 6. Unique 1200x630 OG card for each of the 35 tools cleanly (using their existing _step2_wheel.png resized or fallback SVG)
    const tools = fs.readdirSync(path.join(ROOT, 'tools')).filter((f) => f.endsWith('.html') && f !== 'index.html').sort();
    let toolOgCount = 0;
    for (let i = 0; i < tools.length; i++) {
        const slug = tools[i].replace(/\.html$/, '');
        const stepImg = path.join(TOOLS_IMG_DIR, `${slug}_step2_wheel.png`);
        const ogDest = path.join(TOOLS_IMG_DIR, `${slug}-og.jpg`);
        if (fs.existsSync(stepImg)) {
            await sharp(stepImg)
                .resize(1200, 630, { fit: 'contain', background: { r: 15, g: 23, b: 42, alpha: 1 } })
                .jpeg({ quality: 80, mozjpeg: true })
                .toFile(ogDest);
            toolOgCount++;
        }
    }
    console.log(`Generated ${toolOgCount} unique 1200x630 tool OG JPG images`);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
