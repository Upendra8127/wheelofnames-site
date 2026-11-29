/** Tailwind CSS v3 build config - replaces the in-browser cdn.tailwindcss.com script. */
module.exports = {
    content: ['./*.html', './tools/**/*.html', './blog/**/*.html', './es/**/*.html', './pt/**/*.html', './src/js/**/*.js', './content/**/*.json'],
    theme: {
        extend: {
            colors: { brand: '#ff2040', brandDark: '#cc1933', brandBg: '#ffffff' }
        }
    }
};
