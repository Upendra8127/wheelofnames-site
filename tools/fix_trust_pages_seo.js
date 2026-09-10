const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const trustPages = [
    { file: 'about-us.html', slug: 'about-us', title: 'About Us - Wheel of Names USA', desc: 'Learn about the mission, technology, and engineering team behind Wheel of Names USA, building fair randomization tools for millions.' },
    { file: 'faq.html', slug: 'faq', title: 'Frequently Asked Questions (FAQ) - Wheel of Names USA', desc: 'Got questions about Wheel of Names USA? Discover how our random picker wheel works, fairness algorithm, keyboard shortcuts, and classroom use.' },
    { file: 'contact-us.html', slug: 'contact-us', title: 'Contact Us - Wheel of Names USA', desc: 'Get in touch with the Wheel of Names USA team for support, feature suggestions, partnership inquiries, or feedback.' },
    { file: 'privacy-policy.html', slug: 'privacy-policy', title: 'Privacy Policy - Wheel of Names USA', desc: 'Our commitment to your privacy. Learn how Wheel of Names USA protects your data with 100% client-side execution and zero tracking.' },
    { file: 'terms-and-conditions.html', slug: 'terms-and-conditions', title: 'Terms and Conditions - Wheel of Names USA', desc: 'Read the terms of service and conditions for utilizing the Wheel of Names USA random selection platform and tools.' },
    { file: 'disclaimer.html', slug: 'disclaimer', title: 'Disclaimer - Wheel of Names USA', desc: 'Official legal disclaimer regarding the randomized decision-making tools and content provided on Wheel of Names USA.' }
];

trustPages.forEach(p => {
    const filePath = path.join(rootDir, p.file);
    if (!fs.existsSync(filePath)) return;
    let html = fs.readFileSync(filePath, 'utf-8');

    // 1. Canonical tag
    const canonicalTag = `<link rel="canonical" href="https://wheelofnames-usa.com/${p.slug}">`;
    if (html.includes('<link rel="canonical"')) {
        html = html.replace(/<link rel="canonical" href="[^"]*">/i, canonicalTag);
    } else {
        html = html.replace('</title>', '</title>\n    ' + canonicalTag);
    }

    // 2. OpenGraph and Twitter tags
    const ogTags = `
    <meta property="og:type" content="website">
    <meta property="og:title" content="${p.title}">
    <meta property="og:description" content="${p.desc}">
    <meta property="og:url" content="https://wheelofnames-usa.com/${p.slug}">
    <meta property="og:image" content="https://wheelofnames-usa.com/assets/images/how_to_spin_wheel.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${p.title}">
    <meta name="twitter:description" content="${p.desc}">
    <meta name="twitter:image" content="https://wheelofnames-usa.com/assets/images/how_to_spin_wheel.png">`;

    html = html.replace(/<meta property="og:[^>]*>/gi, '');
    html = html.replace(/<meta name="twitter:[^>]*>/gi, '');

    // 3. Schema.org BreadcrumbList
    const breadcrumbSchema = `
    <!-- Schema.org BreadcrumbList -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://wheelofnames-usa.com/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "${p.title.split(' - ')[0]}",
          "item": "https://wheelofnames-usa.com/${p.slug}"
        }
      ]
    }
    </script>
</head>`;

    html = html.replace('</head>', ogTags + '\n' + breadcrumbSchema);

    fs.writeFileSync(filePath, html, 'utf-8');
    console.log(`Updated SEO and canonical for: ${p.file}`);
});
console.log('All trust pages updated!');
