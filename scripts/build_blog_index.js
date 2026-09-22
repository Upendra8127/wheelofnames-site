const fs = require('fs');
const path = require('path');
const { blogDir, getHeader, getFooter } = require('./blog_framework');

console.log('Generating full Blog and Knowledge Hub suite...');

// ==========================================
// 1. BLOG INDEX PAGE: blog/index.html
// ==========================================
const blogIndexHtml = `${getHeader(
    'Educational Guides & Randomization Science Hub – Wheel of Names',
    'Explore in-depth pedagogical frameworks, cryptographic randomness research, giveaway compliance guides, and cognitive decision science from the Wheel of Names engineering team.',
    'https://wheelofnames-usa.com/blog',
    'blog'
)}
<main class="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 w-full">
    <!-- Breadcrumb -->
    <nav class="text-xs text-slate-500 mb-6 flex items-center gap-2">
        <a href="/" class="hover:text-rose-600 transition font-bold">Home</a>
        <span>/</span>
        <span class="text-slate-900 font-semibold">Guides & Knowledge Hub</span>
    </nav>

    <!-- Hero Section -->
    <div class="text-center max-w-3xl mx-auto mb-14">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-xs font-bold uppercase tracking-wider mb-4">
            <span>📚</span> <span>Authoritative Decision Science & Guides</span>
        </div>
        <h1 class="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight mb-4">
            Pedagogical Insights, Cryptographic Fairness & Decision Science
        </h1>
        <p class="text-base sm:text-lg text-slate-600 leading-relaxed">
            Engineered research, pedagogical strategies, legal sweepstakes compliance, and algorithmic proofs to help educators, developers, streamers, and managers run fair, engaging selections.
        </p>
    </div>

    <!-- Featured Post -->
    <div class="mb-12">
        <div class="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-md hover:shadow-xl transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-7 space-y-4 text-left">
                <div class="flex items-center gap-2.5">
                    <span class="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-black uppercase tracking-wider">Education & Pedagogy</span>
                    <span class="text-xs text-slate-400 font-semibold">• 12 Min Read</span>
                </div>
                <h2 class="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                    <a href="/blog/classroom-random-selection-guide" class="hover:text-rose-600 transition">
                        The Pedagogical Guide to Fair Random Selection: Fostering Equitable Student Participation Without Anxiety
                    </a>
                </h2>
                <p class="text-sm sm:text-base text-slate-600 leading-relaxed">
                    Why traditional voluntary raising of hands creates participation gaps, how the "30-second warm call" eliminates student performance panic, and how digital random wheels transform classroom culture.
                </p>
                <div class="pt-2 flex items-center justify-between">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs">UY</div>
                        <div>
                            <p class="text-xs font-bold text-slate-900">Upendra Yadav</p>
                            <p class="text-[11px] text-slate-500">Lead Algorithm Engineer</p>
                        </div>
                    </div>
                    <a href="/blog/classroom-random-selection-guide" class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-rose-600 text-white text-xs font-black tracking-wide transition">
                        <span>Read Full Guide</span> <span>→</span>
                    </a>
                </div>
            </div>
            <div class="lg:col-span-5 bg-gradient-to-tr from-emerald-50 to-teal-50 rounded-2xl p-8 border border-emerald-100 flex flex-col items-center justify-center text-center space-y-3">
                <span class="text-6xl">🧑‍🏫</span>
                <p class="text-sm font-bold text-slate-800">Classroom Participation Framework</p>
                <p class="text-xs text-slate-500">Research-backed methods for K-12 and university educators.</p>
                <a href="/tools/classroom-picker" class="text-xs font-black text-emerald-700 hover:underline pt-2">Try Classroom Picker Wheel →</a>
            </div>
        </div>
    </div>

    <!-- Article Grid: Remaining 4 Guides -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
        
        <!-- Post 2: PRNG vs CSPRNG -->
        <article class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between text-left">
            <div class="space-y-3">
                <div class="flex items-center justify-between">
                    <span class="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-black uppercase tracking-wider">Algorithms & Math</span>
                    <span class="text-xs text-slate-400 font-semibold">10 Min Read</span>
                </div>
                <h3 class="text-xl font-bold text-slate-900 leading-snug">
                    <a href="/blog/prng-vs-csprng-randomness-guide" class="hover:text-rose-600 transition">
                        Demystifying Digital Randomness: PRNG vs CSPRNG, Entropy Pools, and Mathematical Fairness Explained
                    </a>
                </h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Why Math.random() fails high-stakes audits, how Web Crypto API hardware entropy works, and the statistical proofs (Chi-Square) required for uniform distribution.
                </p>
            </div>
            <div class="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                <span class="text-xs text-slate-500 font-medium">By Upendra Yadav</span>
                <a href="/blog/prng-vs-csprng-randomness-guide" class="text-xs font-black text-rose-600 hover:text-rose-800 transition">Read Article →</a>
            </div>
        </article>

        <!-- Post 3: Giveaway Compliance -->
        <article class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between text-left">
            <div class="space-y-3">
                <div class="flex items-center justify-between">
                    <span class="px-3 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-xs font-black uppercase tracking-wider">Legal & Compliance</span>
                    <span class="text-xs text-slate-400 font-semibold">9 Min Read</span>
                </div>
                <h3 class="text-xl font-bold text-slate-900 leading-snug">
                    <a href="/blog/fair-online-giveaways-compliance-guide" class="hover:text-rose-600 transition">
                        How to Run Legally Compliant & Transparent Social Media Giveaways on YouTube, Twitch, and Instagram
                    </a>
                </h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    The legal difference between sweepstakes and illegal lotteries, FTC disclosure mandates, anti-bot filtering, and verifiable public draw proof for streamers.
                </p>
            </div>
            <div class="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                <span class="text-xs text-slate-500 font-medium">By Upendra Yadav</span>
                <a href="/blog/fair-online-giveaways-compliance-guide" class="text-xs font-black text-rose-600 hover:text-rose-800 transition">Read Article →</a>
            </div>
        </article>

        <!-- Post 4: Agile Standups -->
        <article class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between text-left">
            <div class="space-y-3">
                <div class="flex items-center justify-between">
                    <span class="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-black uppercase tracking-wider">Agile & Leadership</span>
                    <span class="text-xs text-slate-400 font-semibold">8 Min Read</span>
                </div>
                <h3 class="text-xl font-bold text-slate-900 leading-snug">
                    <a href="/blog/gamification-agile-team-standups" class="hover:text-rose-600 transition">
                        Combating Standup Fatigue: How Agile Engineering Teams Use Decision Wheels for Scrum & Retrospectives
                    </a>
                </h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    How randomized speaking sequences eliminate the dreaded "down-the-Jira-list" boredom, balance extrovert dominance, and keep daily syncs under 15 minutes.
                </p>
            </div>
            <div class="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                <span class="text-xs text-slate-500 font-medium">By Upendra Yadav</span>
                <a href="/blog/gamification-agile-team-standups" class="text-xs font-black text-rose-600 hover:text-rose-800 transition">Read Article →</a>
            </div>
        </article>

        <!-- Post 5: Decision Fatigue -->
        <article class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs hover:shadow-md transition flex flex-col justify-between text-left">
            <div class="space-y-3">
                <div class="flex items-center justify-between">
                    <span class="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-black uppercase tracking-wider">Psychology</span>
                    <span class="text-xs text-slate-400 font-semibold">8 Min Read</span>
                </div>
                <h3 class="text-xl font-bold text-slate-900 leading-snug">
                    <a href="/blog/psychology-of-decision-fatigue" class="hover:text-rose-600 transition">
                        The Cognitive Science of Decision Fatigue: How Heuristics and Chance Relieve Everyday Choice Overload
                    </a>
                </h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    The neuroscience of ego depletion, Barry Schwartz's Paradox of Choice, and how externalizing low-stakes choices (dinner, chores) restores mental willpower.
                </p>
            </div>
            <div class="pt-6 mt-6 border-t border-slate-100 flex items-center justify-between">
                <span class="text-xs text-slate-500 font-medium">By Upendra Yadav</span>
                <a href="/blog/psychology-of-decision-fatigue" class="text-xs font-black text-rose-600 hover:text-rose-800 transition">Read Article →</a>
            </div>
        </article>

    </div>

    <!-- Author & E-E-A-T Commitment Box -->
    <div class="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 text-left flex flex-col md:flex-row items-center gap-6 border border-slate-800">
        <div class="w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-500 to-indigo-500 flex items-center justify-center font-black text-xl flex-shrink-0 text-white shadow-lg">
            UY
        </div>
        <div class="space-y-1.5 flex-1">
            <h3 class="text-lg font-black text-white">Our Editorial & Scientific Integrity Commitment</h3>
            <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
                All articles on Wheel of Names are authored by software engineers, educators, and statistical researchers. We build open web utilities backed by empirical math, peer-reviewed pedagogical studies, and transparent zero-server cryptographic randomness.
            </p>
        </div>
        <a href="/about-us" class="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white transition flex-shrink-0">
            Meet the Author & Team
        </a>
    </div>
</main>
${getFooter()}`;

fs.writeFileSync(path.join(blogDir, 'index.html'), blogIndexHtml, 'utf8');
console.log('Generated blog/index.html');

module.exports = true;
