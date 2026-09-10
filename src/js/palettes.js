// palettes.js - World-Class Color Schemes for Wheel of Names USA

const WheelPalettes = {
    'classic': {
        name: 'Classic Carnival',
        colors: ['#FF2040', '#FF7A00', '#FFB800', '#00C853', '#00B0FF', '#304FFE', '#7C4DFF', '#E040FB'],
        darkColors: ['#E61C39', '#E66E00', '#E6A600', '#00A846', '#0099DE', '#2841D6', '#6C3FE6', '#C732DF'],
        textColor: '#FFFFFF'
    },
    'cyberpunk': {
        name: 'Cyberpunk Neon',
        colors: ['#00F0FF', '#7000FF', '#FF007A', '#FFE600', '#00FF66', '#FF003C', '#05D9E8', '#D300C5'],
        darkColors: ['#00D4E0', '#6200E0', '#E0006B', '#E0CA00', '#00E05A', '#E00035', '#04BFCB', '#B800AC'],
        textColor: '#FFFFFF'
    },
    'pastel': {
        name: 'Pastel Dream',
        colors: ['#FFB5B5', '#FFD1B5', '#FFF0B5', '#D4FFB5', '#B5FFE6', '#B5E8FF', '#C7B5FF', '#FFB5F2'],
        darkColors: ['#E09E9E', '#E0B89E', '#E0D49E', '#BBE09E', '#9EE0CA', '#9ECCDF', '#AF9EE0', '#E09ED4'],
        textColor: '#1F2937'
    },
    'sunset': {
        name: 'Sunset Mirage',
        colors: ['#3A1C71', '#D76D77', '#FFAF7B', '#FF5E62', '#FF9966', '#F857A6', '#FF5858', '#4A00E0'],
        darkColors: ['#2F165B', '#BD5F68', '#E09B6C', '#E05356', '#E08659', '#D94C91', '#E04D4D', '#3F00BF'],
        textColor: '#FFFFFF'
    },
    'emerald': {
        name: 'Emerald Forest',
        colors: ['#0B6623', '#2E8B57', '#3CB371', '#20B2AA', '#008B8B', '#008080', '#48D1CC', '#8FBC8F'],
        darkColors: ['#09531D', '#27754A', '#349B62', '#1C9992', '#007575', '#006E6E', '#3FB5B0', '#7CA37C'],
        textColor: '#FFFFFF'
    }
};

function getSliceColors(paletteKey, count) {
    const palette = WheelPalettes[paletteKey] || WheelPalettes['classic'];
    const colors = palette.colors;
    const result = [];
    for (let i = 0; i < count; i++) {
        result.push(colors[i % colors.length]);
    }
    return {
        slices: result,
        textColor: palette.textColor
    };
}
