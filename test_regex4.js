const renames = [
    {old: 'terms.html', new: 'terms-and-conditions.html', oldPath: 'terms', newPath: 'terms-and-conditions'},
    {old: 'about.html', new: 'about-us.html', oldPath: 'about', newPath: 'about-us'},
    {old: 'contact.html', new: 'contact-us.html', oldPath: 'contact', newPath: 'contact-us'}
];

const testStrings = [
    "href=\"/terms\"",
    "href=\"/about.html\"",
    "<loc>https://wheelofnames.com/contact-us</loc>",
    "<loc>https://wheelofnames.com/terms-and-conditions.html</loc>",
    "href=\"https://wheelofnames.com/about\""
];

testStrings.forEach(str => {
    let result = str;
    renames.forEach(r => {
        let regexUrl1 = new RegExp(`(['"=])\\/${r.oldPath}(['"])`, 'g');
        result = result.replace(regexUrl1, `$1/${r.newPath}$2`);

        let regexUrl2 = new RegExp(`(['"=])\\/${r.old}(['"])`, 'g');
        result = result.replace(regexUrl2, `$1/${r.new}$2`);
        
        let regexFullUrl1 = new RegExp(`(https?:\\/\\/[^\\/"'<]+\\/)${r.oldPath}(?=[/"'<]|\\s|$)`, 'g');
        result = result.replace(regexFullUrl1, `$1${r.newPath}`);

        let regexFullUrl2 = new RegExp(`(https?:\\/\\/[^\\/"'<]+\\/)${r.old}(?=[/"'<]|\\s|$)`, 'g');
        result = result.replace(regexFullUrl2, `$1${r.new}`);
    });
    console.log(str, '->', result);
});
