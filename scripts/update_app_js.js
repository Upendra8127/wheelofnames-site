const fs = require('fs');
const path = require('path');

const appJsPath = path.resolve(__dirname, '..', 'src', 'js', 'app.js');
let code = fs.readFileSync(appJsPath, 'utf8');

// 1. Hook Accumulation Leaderboard rendering in switchStudioTab
const tabResultsTarget = `            if (tabKey === 'results') {\n                renderResultsHistory();\n            }`;
const tabResultsReplacement = `            if (tabKey === 'results') {\n                renderResultsHistory();\n                if (engine && typeof engine.renderLeaderboard === 'function') {\n                    engine.renderLeaderboard();\n                }\n            }`;

if (code.includes(tabResultsTarget)) {
    code = code.replace(tabResultsTarget, tabResultsReplacement);
}

// 2. Add setupImportModal and game mode listeners before "Initial tab count sync"
if (!code.includes('const setupImportModal =')) {
    const targetHook = `        // Initial tab count sync`;
    const newLogic = `        // Mystery Wheel Mode Toggle
        const mysteryToggle = document.getElementById('mystery-mode-toggle');
        if (mysteryToggle && engine) {
            mysteryToggle.checked = Boolean(engine.mysteryMode);
            mysteryToggle.addEventListener('change', () => {
                engine.setMysteryMode(mysteryToggle.checked);
                showToast(mysteryToggle.checked 
                    ? '<span>🎭</span> <span>Mystery Mode ON (Labels Masked)</span>' 
                    : '<span>👁️</span> <span>Mystery Mode OFF</span>');
            });
        }

        // Accumulation Mode Toggle
        const accumulationToggle = document.getElementById('accumulation-mode-toggle');
        if (accumulationToggle && engine) {
            accumulationToggle.checked = Boolean(engine.accumulationMode);
            accumulationToggle.addEventListener('change', () => {
                engine.setAccumulationMode(accumulationToggle.checked);
                showToast(accumulationToggle.checked 
                    ? '<span>🏆</span> <span>Accumulation Mode ON (Score Tracker)</span>' 
                    : '<span>⏹️</span> <span>Accumulation Mode OFF</span>');
            });
        }

        // Reset Scores Button
        const resetScoresBtn = document.getElementById('reset-scores-btn');
        if (resetScoresBtn && engine) {
            resetScoresBtn.addEventListener('click', () => {
                engine.resetScores();
                showToast('<span>🗑️</span> <span>Leaderboard scores reset</span>');
            });
        }

        // Google Sheets & CSV Roster 1-Click Import Controller
        const setupImportModal = () => {
            const importBtn = document.getElementById('import-btn');
            const importModal = document.getElementById('import-modal');
            const closeImportBtn = document.getElementById('close-import-modal-btn');
            const closeImportBottomBtn = document.getElementById('close-import-bottom-btn');
            
            const tabSheetsBtn = document.getElementById('import-tab-sheets-btn');
            const tabFileBtn = document.getElementById('import-tab-file-btn');
            const panelSheets = document.getElementById('import-panel-sheets');
            const panelFile = document.getElementById('import-panel-file');
            
            const sheetUrlInput = document.getElementById('google-sheet-url-input');
            const fetchSheetBtn = document.getElementById('fetch-sheet-btn');
            const sheetsStatus = document.getElementById('import-sheets-status');
            
            const dropzoneArea = document.getElementById('dropzone-area');
            const fileInput = document.getElementById('roster-file-input');
            const fileStatus = document.getElementById('import-file-status');

            if (!importBtn || !importModal) return;

            const openModal = () => {
                importModal.classList.remove('hidden');
                if (sheetUrlInput) sheetUrlInput.focus();
            };
            const closeModal = () => {
                importModal.classList.add('hidden');
                if (sheetsStatus) sheetsStatus.textContent = '';
                if (fileStatus) fileStatus.textContent = '';
            };

            importBtn.addEventListener('click', openModal);
            if (closeImportBtn) closeImportBtn.addEventListener('click', closeModal);
            if (closeImportBottomBtn) closeImportBottomBtn.addEventListener('click', closeModal);

            // Tab switching
            if (tabSheetsBtn && tabFileBtn && panelSheets && panelFile) {
                tabSheetsBtn.addEventListener('click', () => {
                    tabSheetsBtn.className = 'py-2 rounded-xl bg-white text-slate-900 shadow-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5';
                    tabFileBtn.className = 'py-2 rounded-xl text-slate-500 hover:text-slate-900 font-bold transition cursor-pointer flex items-center justify-center gap-1.5';
                    panelSheets.classList.remove('hidden');
                    panelFile.classList.add('hidden');
                });
                tabFileBtn.addEventListener('click', () => {
                    tabFileBtn.className = 'py-2 rounded-xl bg-white text-slate-900 shadow-xs font-black transition cursor-pointer flex items-center justify-center gap-1.5';
                    tabSheetsBtn.className = 'py-2 rounded-xl text-slate-500 hover:text-slate-900 font-bold transition cursor-pointer flex items-center justify-center gap-1.5';
                    panelFile.classList.remove('hidden');
                    panelSheets.classList.add('hidden');
                });
            }

            // Google Sheets Fetch
            if (fetchSheetBtn && sheetUrlInput) {
                fetchSheetBtn.addEventListener('click', async () => {
                    const rawUrl = sheetUrlInput.value.trim();
                    if (!rawUrl) {
                        if (sheetsStatus) {
                            sheetsStatus.className = 'text-xs font-bold text-rose-600';
                            sheetsStatus.textContent = 'Please enter a valid Google Sheet URL';
                        }
                        return;
                    }

                    // Convert standard Google Sheet URL to direct CSV export URL
                    let fetchUrl = rawUrl;
                    const sheetIdMatch = rawUrl.match(/\\/spreadsheets\\/d\\/([a-zA-Z0-9-_]+)/);
                    if (sheetIdMatch && sheetIdMatch[1]) {
                        const sheetId = sheetIdMatch[1];
                        const gidMatch = rawUrl.match(/[#&?]gid=([0-9]+)/);
                        const gidParam = gidMatch ? \`&gid=\${gidMatch[1]}\` : '';
                        fetchUrl = \`https://docs.google.com/spreadsheets/d/\${sheetId}/export?format=csv\${gidParam}\`;
                    }

                    if (sheetsStatus) {
                        sheetsStatus.className = 'text-xs font-bold text-indigo-600 animate-pulse';
                        sheetsStatus.textContent = 'Connecting & loading roster...';
                    }

                    try {
                        const res = await fetch(fetchUrl);
                        if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
                        const text = await res.text();
                        
                        const rows = text.split(/\\r?\\n/).map(r => r.trim()).filter(Boolean);
                        const extractedNames = [];
                        rows.forEach((row, i) => {
                            let firstCell = row.split(',')[0].replace(/^["']|["']$/g, '').trim();
                            if (i === 0 && /^(name|students?|full name|item|roster|first name)$/i.test(firstCell)) {
                                return;
                            }
                            if (firstCell) extractedNames.push(firstCell);
                        });

                        if (extractedNames.length === 0) {
                            throw new Error('No entries found in sheet');
                        }

                        els.nameInput.value = extractedNames.join('\\n');
                        if (engine) engine.updateNames();
                        updateTabCounts();
                        closeModal();
                        showToast(\`<span>📊</span> <span>Loaded \${extractedNames.length} names from Google Sheet!</span>\`);
                    } catch (err) {
                        console.warn('Google Sheets fetch issue:', err);
                        if (sheetsStatus) {
                            sheetsStatus.className = 'text-xs font-bold text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200 mt-2 block';
                            sheetsStatus.innerHTML = \`
                                <p class="font-bold">Direct load blocked by Google permission:</p>
                                <p class="font-normal text-[11px] text-slate-700 mt-1">1. In Sheets: <strong>File → Share → Publish to web</strong> (select CSV) and paste that link here.<br>2. Or simply <strong>copy (Ctrl+C)</strong> names in Sheets and paste directly into Entries box!</p>
                            \`;
                        }
                    }
                });
            }

            // File Upload / Dropzone
            const handleFile = (file) => {
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (e) => {
                    const text = e.target.result;
                    const lines = text.split(/\\r?\\n/)
                        .map(l => l.split(',')[0].replace(/^["']|["']$/g, '').trim())
                        .filter(Boolean);
                    
                    if (lines.length === 0) {
                        if (fileStatus) {
                            fileStatus.className = 'text-xs font-bold text-rose-600';
                            fileStatus.textContent = 'File is empty.';
                        }
                        return;
                    }

                    if (/^(name|students?|full name|item|roster)$/i.test(lines[0])) {
                        lines.shift();
                    }

                    els.nameInput.value = lines.join('\\n');
                    if (engine) engine.updateNames();
                    updateTabCounts();
                    closeModal();
                    showToast(\`<span>📁</span> <span>Imported \${lines.length} entries from \${file.name}!</span>\`);
                };
                reader.readAsText(file);
            };

            if (dropzoneArea && fileInput) {
                dropzoneArea.addEventListener('click', () => fileInput.click());
                fileInput.addEventListener('change', (e) => {
                    if (e.target.files && e.target.files[0]) {
                        handleFile(e.target.files[0]);
                    }
                });

                dropzoneArea.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    dropzoneArea.classList.add('border-emerald-500', 'bg-emerald-50/50');
                });
                dropzoneArea.addEventListener('dragleave', () => {
                    dropzoneArea.classList.remove('border-emerald-500', 'bg-emerald-50/50');
                });
                dropzoneArea.addEventListener('drop', (e) => {
                    e.preventDefault();
                    dropzoneArea.classList.remove('border-emerald-500', 'bg-emerald-50/50');
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleFile(e.dataTransfer.files[0]);
                    }
                });
            }
        };
        setupImportModal();\n\n        // Initial tab count sync`;

    code = code.replace(targetHook, newLogic);
}

fs.writeFileSync(appJsPath, code, 'utf8');
console.log('Successfully updated app.js with Import Modal, Mystery Mode, and Accumulation Mode listeners.');
