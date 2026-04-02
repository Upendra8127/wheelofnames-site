const names = ['faq', 'contact', 'privacy', 'terms', 'disclaimer'];

const testStrings = [
    "href=\"/faq\"",
    "href=\"/contact\"",
    "href=\"/privacy\"",
    "https://wheelofnames.com/terms-and-conditions",
    "/disclaimer"
];

let allPassed = true;
testStrings.forEach(str => {
    let result = str;
    names.forEach(name => {
        result = result.replace(new RegExp(`(https?:\\/\\/[a-zA-Z0-9.-]+)?(?:\\/*(?:\\.\\.\\/)*)*(?:src\\/)?pages\\/info\\/${name}(\\.html)?`, 'g'), (match, domain, ext) => {
            return (domain || '') + `/${name}` + (ext || '');
        });
    });
    console.log(`${str} -> ${result}`);
});
