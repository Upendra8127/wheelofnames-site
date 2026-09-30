const fs = require('fs');
const path = require('path');

const indexPath = path.resolve(__dirname, '..', 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

// 1. Add Import button to Tab 1
const tab1ButtonsOld = `<div class="grid grid-cols-2 gap-2 pt-1">
                        <button id="add-entry-btn" type="button" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2.5 px-3 rounded-xl shadow-xs transition flex items-center justify-center gap-1 text-xs cursor-pointer active:scale-98">
                            <span>+</span> <span>Add Entry</span>
                        </button>
                        <button id="ideas-btn" type="button" class="w-full bg-amber-500 hover:bg-amber-600 text-white font-black py-2.5 px-3 rounded-xl shadow-xs transition flex items-center justify-center gap-1 text-xs cursor-pointer active:scale-98">
                            <span>💡</span> <span>Ideas</span>
                        </button>
                    </div>`;

const tab1ButtonsNew = `<div class="grid grid-cols-3 gap-1.5 pt-1">
                        <button id="add-entry-btn" type="button" class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-2 px-1.5 rounded-xl shadow-xs transition flex items-center justify-center gap-1 text-[11px] sm:text-xs cursor-pointer active:scale-98">
                            <span>+</span> <span>Add Entry</span>
                        </button>
                        <button id="import-btn" type="button" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-2 px-1.5 rounded-xl shadow-xs transition flex items-center justify-center gap-1 text-[11px] sm:text-xs cursor-pointer active:scale-98" title="Import from Google Sheets or CSV">
                            <span>📊</span> <span>Import</span>
                        </button>
                        <button id="ideas-btn" type="button" class="w-full bg-amber-500 hover:bg-amber-600 text-white font-black py-2 px-1.5 rounded-xl shadow-xs transition flex items-center justify-center gap-1 text-[11px] sm:text-xs cursor-pointer active:scale-98">
                            <span>💡</span> <span>Ideas</span>
                        </button>
                    </div>`;

if (html.includes(tab1ButtonsOld)) {
    html = html.replace(tab1ButtonsOld, tab1ButtonsNew);
}

// 2. Add Accumulation Leaderboard to Tab 2
const tab2LeaderboardHtml = `<!-- Live Accumulation Leaderboard -->
                        <div id="accumulation-leaderboard" class="hidden mb-3 p-3 bg-indigo-50/70 border border-indigo-100 rounded-2xl">
                            <div class="flex items-center justify-between pb-2 border-b border-indigo-200/60 mb-2">
                                <span class="text-xs font-black text-indigo-900 flex items-center gap-1.5">
                                    <span>🏆</span> <span>Accumulation Leaderboard</span>
                                </span>
                                <button id="reset-scores-btn" type="button" class="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 underline transition cursor-pointer">
                                    Reset Scores
                                </button>
                            </div>
                            <div id="accumulation-leaderboard-list" class="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                            </div>
                        </div>\n`;

const tab2Hook = `<span class="text-xs font-bold text-slate-600">Winners Log (<span id="results-tab-count" class="font-black text-slate-900">0</span>)</span>`;
if (html.includes(tab2Hook) && !html.includes('id="accumulation-leaderboard"')) {
    html = html.replace(tab2Hook, `${tab2LeaderboardHtml}                        ${tab2Hook}`);
}

// 3. Add Group D: Advanced Game Modes to Tab 3
const tab3ModesHtml = `\n                    <!-- Group D: Advanced Game Modes -->
                    <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                        <div class="text-[11px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                            <span>🎮</span> <span>Game & Presentation Modes</span>
                        </div>

                        <div class="space-y-2.5">
                            <!-- Accumulation Mode (Score Tracker) -->
                            <label class="flex items-center justify-between cursor-pointer group">
                                <div>
                                    <span class="text-xs font-bold text-slate-800 block">Accumulation Mode</span>
                                    <span class="text-[10px] text-slate-500">Track and tally wins on leaderboard</span>
                                </div>
                                <div class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="accumulation-mode-toggle" class="sr-only peer">
                                    <div class="w-10 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                                </div>
                            </label>

                            <!-- Mystery Wheel Mode -->
                            <label class="flex items-center justify-between cursor-pointer group pt-2 border-t border-slate-200/60">
                                <div>
                                    <span class="text-xs font-bold text-slate-800 block">Mystery Wheel Mode</span>
                                    <span class="text-[10px] text-slate-500">Mask slice labels until spin finishes</span>
                                </div>
                                <div class="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="mystery-mode-toggle" class="sr-only peer">
                                    <div class="w-10 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                                </div>
                            </label>
                        </div>
                    </div>`;

const tab3EndHook = `<button id="more-settings-btn" type="button" class="w-full bg-slate-800 hover:bg-slate-900 text-white font-black py-2.5 px-3 rounded-xl shadow-xs transition text-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-98">
                                <span>🎨</span> <span>Wheel Colors & Custom BG</span>
                            </button>
                        </div>
                    </div>`;

if (html.includes(tab3EndHook) && !html.includes('id="accumulation-mode-toggle"')) {
    html = html.replace(tab3EndHook, `${tab3EndHook}${tab3ModesHtml}`);
}

// 4. Add Import Modal before script tags
const importModalHtml = `<!-- GOOGLE SHEETS & CSV IMPORT MODAL -->
<div id="import-modal" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 hidden">
    <div class="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 modal-animate">
        <div class="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-6 py-4 flex items-center justify-between">
            <h3 class="text-base sm:text-lg font-black tracking-wide flex items-center gap-2">
                <span>📊</span> <span>Import Entries (Google Sheets & CSV)</span>
            </h3>
            <button id="close-import-modal-btn" type="button" class="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition cursor-pointer" aria-label="Close import modal">
                ✕
            </button>
        </div>

        <div class="p-6 space-y-4 text-left">
            <!-- Modal Tabs: Google Sheets vs File Upload -->
            <div class="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-2xl text-xs font-bold border border-slate-200">
                <button id="import-tab-sheets-btn" type="button" class="py-2 rounded-xl bg-white text-slate-900 shadow-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5">
                    <span>📈</span> <span>Google Sheets</span>
                </button>
                <button id="import-tab-file-btn" type="button" class="py-2 rounded-xl text-slate-500 hover:text-slate-900 font-bold transition cursor-pointer flex items-center justify-center gap-1.5">
                    <span>📁</span> <span>CSV / Text File</span>
                </button>
            </div>

            <!-- Tab 1: Google Sheets URL -->
            <div id="import-panel-sheets" class="space-y-3">
                <p class="text-xs text-slate-600 leading-relaxed">
                    Paste a link to your Google Sheet or online CSV file. Roster names will be loaded directly into your wheel!
                </p>
                <div>
                    <label for="google-sheet-url-input" class="block text-xs font-bold text-slate-800 mb-1">
                        Google Sheet Link:
                    </label>
                    <input type="url" id="google-sheet-url-input" placeholder="https://docs.google.com/spreadsheets/d/.../edit" class="w-full p-3 text-xs bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none">
                </div>
                <div class="p-3 bg-emerald-50/60 rounded-xl border border-emerald-100 text-[11px] text-emerald-900 space-y-1">
                    <p class="font-bold flex items-center gap-1"><span>💡</span> How to share your Google Sheet:</p>
                    <p>1. In Google Sheets, click <strong>File → Share → Publish to web</strong> (select CSV) or set link sharing to <em>"Anyone with the link can view"</em>.</p>
                    <p>2. Paste the URL above and click <strong>Fetch & Load Roster</strong>.</p>
                </div>
                <div class="flex items-center justify-between pt-1">
                    <span id="import-sheets-status" class="text-xs font-bold"></span>
                    <button id="fetch-sheet-btn" type="button" class="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-4 py-2.5 rounded-xl shadow-xs transition active:scale-95 cursor-pointer flex items-center gap-1.5">
                        <span>⬇️</span> <span>Fetch & Load Roster</span>
                    </button>
                </div>
            </div>

            <!-- Tab 2: File Upload (CSV, TXT, TSV) -->
            <div id="import-panel-file" class="hidden space-y-3">
                <p class="text-xs text-slate-600 leading-relaxed">
                    Upload a <strong>.csv</strong>, <strong>.txt</strong>, or <strong>.tsv</strong> file from your device. Names will be imported 100% locally with zero server upload.
                </p>
                <div id="dropzone-area" class="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-2xl p-6 text-center bg-slate-50 hover:bg-emerald-50/30 transition cursor-pointer">
                    <div class="text-3xl mb-1.5">📄</div>
                    <p class="text-xs font-bold text-slate-700">Click to browse or drop your CSV/TXT file here</p>
                    <p class="text-[11px] text-slate-400 mt-1">Accepts CSV, TSV, or plain text rosters</p>
                    <input type="file" id="roster-file-input" accept=".csv,.tsv,.txt" class="hidden">
                </div>
                <div class="flex items-center justify-between pt-1">
                    <span id="import-file-status" class="text-xs font-bold"></span>
                </div>
            </div>
        </div>

        <div class="bg-slate-50 px-6 py-3 border-t border-slate-100 flex justify-end">
            <button id="close-import-bottom-btn" type="button" class="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl transition cursor-pointer">
                Close
            </button>
        </div>
    </div>
</div>\n\n`;

if (!html.includes('id="import-modal"')) {
    html = html.replace('<script src="/src/js/palettes.js', `${importModalHtml}<script src="/src/js/palettes.js`);
}

fs.writeFileSync(indexPath, html, 'utf8');
console.log('Successfully injected Import Modal, Leaderboard, and Game Modes into index.html');
