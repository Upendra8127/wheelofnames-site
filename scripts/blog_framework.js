const fs = require('fs');
const path = require('path');

const blogDir = path.resolve(__dirname, '..', 'blog');
if (!fs.existsSync(blogDir)) {
    fs.mkdirSync(blogDir, { recursive: true });
}

// Common Header and Footer template generators
function getHeader(title, description, canonicalUrl, activeNav = 'blog') {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${canonicalUrl}">
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <meta name="theme-color" content="#1E90FF">
    <meta name="robots" content="index, follow">

    <!-- Open Graph / Twitter -->
    <meta property="og:type" content="article">
    <meta property="og:url" content="${canonicalUrl}">
    <meta property="og:site_name" content="Wheel of Names">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="https://wheelofnames-usa.com/assets/images/how_to_spin_wheel.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="https://wheelofnames-usa.com/assets/images/how_to_spin_wheel.png">

    <!-- Google AdSense Verification -->
    <meta name="google-adsense-account" content="ca-pub-2762548960215918">
    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2762548960215918" crossorigin="anonymous"></script>

    <!-- Google Analytics -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-2SVWNYX7NG"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-2SVWNYX7NG');
    </script>

    <!-- Fonts & Tailwind -->
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
      tailwind.config = { theme: { extend: { colors: { brand: '#ff2040', brandDark: '#cc1933', brandBg: '#ffffff' } } } };
    </script>

    <style>
        body { font-family: 'Poppins', sans-serif; touch-action: manipulation; }
        .prose p { margin-bottom: 1.5rem; line-height: 1.85; color: #334155; font-size: 1.05rem; }
        .prose h2 { font-size: 1.85rem; font-weight: 800; color: #0f172a; margin-top: 2.75rem; margin-bottom: 1.25rem; line-height: 1.3; }
        .prose h3 { font-size: 1.4rem; font-weight: 700; color: #1e293b; margin-top: 2rem; margin-bottom: 1rem; line-height: 1.4; }
        .prose ul, .prose ol { padding-left: 1.75rem; margin-bottom: 1.75rem; color: #475569; }
        .prose li { margin-bottom: 0.75rem; line-height: 1.75; }
        .prose strong { color: #0f172a; font-weight: 700; }
        .prose blockquote { border-left: 4px solid #ff2040; padding-left: 1.25rem; font-style: italic; color: #475569; margin: 1.75rem 0; background: #fff1f2; padding: 1rem 1.25rem; border-radius: 0 0.75rem 0.75rem 0; }
        .prose code { background: #f1f5f9; color: #0f172a; padding: 0.2rem 0.4rem; border-radius: 0.375rem; font-size: 0.9em; font-family: monospace; }
        .prose pre { background: #0f172a; color: #f8fafc; padding: 1.25rem; border-radius: 1rem; overflow-x: auto; margin: 1.5rem 0; font-size: 0.88rem; }
        .prose pre code { background: transparent; color: inherit; padding: 0; }
        #tools-mega-menu.active { opacity: 1 !important; visibility: visible !important; pointer-events: auto !important; }
    </style>
</head>
<body class="bg-slate-50 text-slate-800 flex flex-col min-h-screen antialiased selection:bg-rose-500 selection:text-white">

<header class="w-full relative z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
    <!-- Top Micro Announcement Bar -->
    <div class="bg-gradient-to-r from-rose-50/90 via-indigo-50/90 to-purple-50/90 border-b border-slate-200/60 py-2 px-4 text-center">
        <p class="text-[11px] sm:text-xs font-semibold text-slate-700 tracking-wide flex items-center justify-center gap-2">
            <span class="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span class="text-slate-900 font-bold">100% Fair Random PRNG</span>
            <span class="text-slate-400">•</span>
            <span class="hidden sm:inline text-slate-600">Free Decision Science & Educational Guides</span>
            <span class="text-slate-400 hidden sm:inline">•</span>
            <span class="text-rose-600 font-black">Zero Server Tracking</span>
        </p>
    </div>

    <div class="max-w-7xl mx-auto py-3 px-4 sm:px-6 lg:px-8 flex justify-between items-center h-20">
        <!-- Logo -->
        <a href="/" class="flex items-center gap-3 hover:opacity-95 transition group" aria-label="Wheel of Names Home">
            <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-[#ff2040] via-[#ff3b5c] to-[#ff6b8b] flex items-center justify-center relative shadow-[0_4px_14px_rgba(255,32,64,0.35)] group-hover:shadow-[0_6px_20px_rgba(255,32,64,0.5)] group-hover:scale-105 transition-all duration-300 border border-white/40">
                <span class="text-white font-black text-2xl sm:text-3xl italic tracking-tighter" style="text-shadow: 0 2px 4px rgba(0,0,0,0.25);">W</span>
            </div>
            <div class="flex flex-col font-sans justify-center">
                <div class="flex items-center gap-1.5">
                    <span class="text-[0.62rem] sm:text-[0.68rem] tracking-[0.22em] font-black text-slate-400 uppercase">wheel of names</span>
                    <span class="hidden sm:inline-block px-1.5 py-0.2 text-[9px] font-black uppercase tracking-wider rounded bg-indigo-50 text-indigo-700 border border-indigo-200">PRO</span>
                </div>
                <span class="text-xl sm:text-2xl font-black tracking-widest leading-none text-slate-900">ONLINE</span>
            </div>
        </a>

        <!-- Desktop Navigation -->
        <div class="hidden lg:flex flex-1 justify-end items-center gap-6 xl:gap-8">
            <nav class="flex items-center gap-4 xl:gap-6 text-xs xl:text-sm font-bold tracking-wider uppercase text-slate-700">
                <a href="/tools" class="hover:text-[#ff2040] transition duration-200 text-slate-800 font-bold">Tools Directory</a>
                <a href="/blog" class="hover:text-[#ff2040] transition duration-200 ${activeNav === 'blog' ? 'text-[#ff2040] font-black' : 'text-slate-800 font-bold'}">Guides & Hub</a>
                <a href="/about-us" class="hover:text-[#ff2040] transition duration-200 text-slate-700 font-bold">About Us</a>
                <a href="/faq" class="hover:text-[#ff2040] transition duration-200 text-slate-700 font-bold">FAQ</a>
                <a href="/contact-us" class="hover:text-[#ff2040] transition duration-200 text-slate-700 font-bold">Contact</a>
            </nav>

            <div class="flex items-center gap-3 border-l border-slate-200 pl-6">
                <a href="/#wheel-container" class="bg-gradient-to-r from-[#ff2040] to-[#e61c39] hover:from-[#ff3855] hover:to-[#ff2040] text-white font-black tracking-wider uppercase text-xs sm:text-sm py-2.5 px-6 rounded-xl transition duration-300 shadow-[0_4px_14px_rgba(255,32,64,0.35)] hover:shadow-[0_6px_20px_rgba(255,32,64,0.45)] transform hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2 cursor-pointer">
                    <span>🎡</span> <span>Spin Wheel</span>
                </a>
            </div>
        </div>

        <!-- Mobile Menu Toggle -->
        <div class="flex lg:hidden items-center gap-2.5">
            <button id="menu-toggle" class="text-slate-800 hover:text-[#ff2040] focus:outline-none p-2 transition cursor-pointer" aria-label="Open Navigation Menu">
                <svg class="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M4 6h16M4 12h16m-16 6h16"></path></svg>
            </button>
        </div>
    </div>

    <!-- Mobile Menu Drawer -->
    <div id="mobile-menu" class="hidden flex-col bg-white border-t border-slate-200 lg:hidden text-slate-900 absolute w-full shadow-2xl z-[100] left-0 top-[100%] max-h-[85vh] overflow-y-auto p-5">
        <div class="flex flex-col gap-4">
            <a href="/#wheel-container" class="bg-gradient-to-r from-[#ff2040] to-[#e61c39] text-white text-center font-black tracking-widest uppercase text-sm py-3 px-6 rounded-xl shadow-md flex items-center justify-center gap-2">
                <span>🎡</span> <span>Spin Main Wheel</span>
            </a>
            <div class="grid grid-cols-2 gap-2 pt-2">
                <a href="/" class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-center hover:bg-slate-100 text-slate-800">Home</a>
                <a href="/tools" class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-center hover:bg-slate-100 text-slate-800">Tools</a>
                <a href="/blog" class="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs font-black text-center text-[#ff2040]">Guides Hub</a>
                <a href="/about-us" class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-center hover:bg-slate-100 text-slate-800">About Us</a>
                <a href="/faq" class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-center hover:bg-slate-100 text-slate-800">FAQ</a>
                <a href="/contact-us" class="p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-center hover:bg-slate-100 text-slate-800">Contact</a>
            </div>
        </div>
    </div>
</header>
`;
}

function getFooter() {
    return `
<footer class="w-full bg-[#0B0628] text-gray-300 border-t border-indigo-900/40 pt-16 pb-12 mt-auto">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-indigo-900/40 text-left">
            <!-- Brand Column -->
            <div class="flex flex-col gap-4">
                <a href="/" class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff2040] to-[#ff6b8b] flex items-center justify-center shadow-[0_0_20px_rgba(255,32,64,0.4)]">
                        <span class="text-white font-black text-2xl italic">W</span>
                    </div>
                    <div class="flex flex-col text-white font-sans">
                        <span class="text-[0.62rem] tracking-[0.2em] font-bold text-slate-400 uppercase">wheel of names</span>
                        <span class="text-xl font-black tracking-widest leading-none text-white">ONLINE</span>
                    </div>
                </a>
                <p class="text-xs text-slate-400 leading-relaxed">
                    The premier free, client-side decision-making platform. High-entropy cryptographic random selection for educators, remote engineering teams, streamers, and organizers.
                </p>
                <div class="flex flex-col gap-2 pt-2 text-[11px] font-semibold text-slate-400">
                    <div class="flex items-center gap-2">
                        <span class="text-emerald-400">✓</span> <span>100% Client-Side PRNG (Zero Logs)</span>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="text-indigo-400">⚡</span> <span>No Registration or Subscription Needed</span>
                    </div>
                </div>
            </div>

            <!-- Guides Column -->
            <div class="flex flex-col gap-3">
                <h4 class="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
                    <span class="text-rose-400">📚</span> <span>Guides & Resources</span>
                </h4>
                <ul class="space-y-2 text-xs">
                    <li><a href="/blog/classroom-random-selection-guide" class="hover:text-[#ff4365] transition">Classroom Participation Guide</a></li>
                    <li><a href="/blog/prng-vs-csprng-randomness-guide" class="hover:text-[#ff4365] transition">PRNG vs CSPRNG Randomness</a></li>
                    <li><a href="/blog/fair-online-giveaways-compliance-guide" class="hover:text-[#ff4365] transition">Social Media Giveaway Rules</a></li>
                    <li><a href="/blog/gamification-agile-team-standups" class="hover:text-[#ff4365] transition">Agile Scrum Standup Gamification</a></li>
                    <li><a href="/blog/psychology-of-decision-fatigue" class="hover:text-[#ff4365] transition">Cognitive Decision Fatigue</a></li>
                    <li><a href="/blog" class="hover:text-[#ff4365] transition text-amber-300 font-bold">Explore All Guides →</a></li>
                </ul>
            </div>

            <!-- Popular Wheels -->
            <div class="flex flex-col gap-3">
                <h4 class="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
                    <span class="text-emerald-400">🎡</span> <span>Popular Wheels</span>
                </h4>
                <ul class="space-y-2 text-xs">
                    <li><a href="/tools/classroom-picker" class="hover:text-[#ff4365] transition">Classroom Student Picker</a></li>
                    <li><a href="/tools/team-picker-wheel" class="hover:text-[#ff4365] transition">Random Team Generator</a></li>
                    <li><a href="/tools/yes-no-picker-wheel" class="hover:text-[#ff4365] transition">Yes or No Decision Wheel</a></li>
                    <li><a href="/tools/number-picker-wheel" class="hover:text-[#ff4365] transition">Random Number Generator</a></li>
                    <li><a href="/tools/dinner-decider" class="hover:text-[#ff4365] transition">Dinner & Takeout Decider</a></li>
                    <li><a href="/tools/picker-wheel" class="hover:text-[#ff4365] transition">Universal Picker Wheel</a></li>
                    <li><a href="/tools" class="hover:text-[#ff4365] transition text-indigo-300 font-bold">Browse All 35 Wheels →</a></li>
                </ul>
            </div>

            <!-- Transparency & Company -->
            <div class="flex flex-col gap-3">
                <h4 class="text-xs font-black uppercase tracking-widest text-white flex items-center gap-2">
                    <span class="text-blue-400">🛡️</span> <span>Company & Trust</span>
                </h4>
                <ul class="space-y-2 text-xs">
                    <li><a href="/about-us" class="hover:text-[#ff4365] transition">About Us & Developer Bio</a></li>
                    <li><a href="/faq" class="hover:text-[#ff4365] transition">Frequently Asked Questions</a></li>
                    <li><a href="/contact-us" class="hover:text-[#ff4365] transition">Contact Support Team</a></li>
                    <li><a href="/privacy-policy" class="hover:text-[#ff4365] transition">Privacy Policy (Zero Logs)</a></li>
                    <li><a href="/terms-and-conditions" class="hover:text-[#ff4365] transition">Terms & Conditions</a></li>
                    <li><a href="/disclaimer" class="hover:text-[#ff4365] transition">Fairness Disclaimer</a></li>
                    <li><a href="/wheel-of-names-alternative" class="hover:text-[#ff4365] transition">Alternatives Comparison</a></li>
                </ul>
            </div>
        </div>

        <div class="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© 2026 Wheel of Names (<a href="/" class="hover:text-indigo-400 transition">wheelofnames-usa.com</a>). All rights reserved.</p>
            <div class="flex items-center gap-4 text-[11px]">
                <span class="inline-flex items-center gap-1 text-emerald-400">
                    <span class="w-2 h-2 rounded-full bg-emerald-500"></span> System Operational
                </span>
                <span class="hidden sm:inline text-slate-600">•</span>
                <span>Cryptographic PRNG Enabled</span>
                <span class="hidden sm:inline text-slate-600">•</span>
                <a href="#top" onclick="window.scrollTo({top:0,behavior:'smooth'});return false;" class="text-indigo-400 hover:text-indigo-300 transition font-bold">Back to Top ↑</a>
            </div>
        </div>
    </div>
</footer>

<script>
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (menuToggle && mobileMenu) {
        menuToggle.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
</script>
</body>
</html>
`;
}

module.exports = {
    blogDir,
    getHeader,
    getFooter
};
console.log('Blog framework generator module ready.');
