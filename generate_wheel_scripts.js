const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;
const toolsDir = path.join(projectRoot, 'tools');

const wheelScriptTemplate = fs.readFileSync(path.join(projectRoot, 'wheel_template.txt'), 'utf8');

const getDefaults = (toolName) => {
    switch (toolName) {
        case 'dinner-decider': return 'Pizza\\nBurger\\nSushi\\nTacos\\nPasta\\nSalad\\nSteak\\nCurry';
        case 'color-picker-wheel': return 'Red\\nBlue\\nGreen\\nYellow\\nOrange\\nPurple\\nPink\\nBlack';
        case 'number-picker-wheel': return '1\\n2\\n3\\n4\\n5\\n6\\n7\\n8';
        case 'yes-no-picker-wheel': return 'Yes\\nNo\\nYes\\nNo\\nYes\\nNo\\nYes\\nNo';
        case 'mlb-picker-wheel': return 'Yankees\\nDodgers\\nRed Sox\\nCubs\\nBraves\\nMets\\nAstros\\nPhillies';
        case 'nba-picker-wheel': return 'Lakers\\nBulls\\nWarriors\\nCeltics\\nHeat\\nKnicks\\nSpurs\\nMavericks';
        case 'nfl-picker-wheel': return 'Chiefs\\nEagles\\n49ers\\nCowboys\\nBills\\nBengals\\nPackers\\nSteelers';
        case 'movie-night': return 'Action\\nComedy\\nHorror\\nRomance\\nSci-Fi\\nDocumentary\\nDrama\\nThriller';
        case 'chore-wheel': return 'Dishes\\nVacuum\\nLaundry\\nTrash\\nBathrooms\\nDusting\\nMop\\nGroceries';
        case 'date-picker-wheel': return 'Monday\\nTuesday\\nWednesday\\nThursday\\nFriday\\nSaturday\\nSunday';
        default: return 'Alice\\nBob\\nCharlie\\nDave\\nEve\\nFrank\\nGrace\\nHeidi';
    }
};

const filesToFix = [];
if (fs.existsSync(toolsDir)) {
    fs.readdirSync(toolsDir).filter(f => f.endsWith('.html')).forEach(tool => {
        filesToFix.push(path.join(toolsDir, tool));
    });
}
filesToFix.push(path.join(projectRoot, 'public', 'index.html'));

for (const filepath of filesToFix) {
    if (fs.existsSync(filepath)) {
        let content = fs.readFileSync(filepath, 'utf8');
        
        const toolId = path.basename(filepath, '.html');
        // Only inject if missing
        if (!content.includes('els.wheelCanvas.addEventListener')) {
            const defaultTxt = getDefaults(toolId);
            const injectorStr = "if(els.nameInput && !els.nameInput.value) { els.nameInput.value = '" + defaultTxt + "'; }";
            const injector = wheelScriptTemplate.replace('%%DEFAULTS%%', injectorStr);
            content = content.replace(/<\/body>/, injector + '\n</body>');
            fs.writeFileSync(filepath, content, 'utf8');
            console.log(`Restored wheel logic synthesized for ${toolId}`);
        }
    }
}

console.log('Synthesized script injection completed.');
