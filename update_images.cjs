const fs = require('fs');

const filePath = '/var/www/html/shine-heaven/src/data/products/items.ts';
let content = fs.readFileSync(filePath, 'utf8');

// The file exports an array of products. We will replace the image properties based on category.

content = content.replace(/\{([\s\S]*?)category:\s*'([^']+)'([\s\S]*?)\}/g, (match, before, category, after) => {
    let imgName = '/product-necklace.png';
    if (category.toLowerCase().includes('earring')) imgName = '/product-earrings.png';
    if (category.toLowerCase().includes('bracelet')) imgName = '/product-bracelet.png';
    if (category.toLowerCase().includes('ring')) imgName = '/product-ring.png';

    // Replace the main image
    let newMatch = match.replace(/image:\s*'[^']+'/, `image: '${imgName}'`);
    
    // Replace the images array
    newMatch = newMatch.replace(/images:\s*\[[\s\S]*?\]/, `images: [\n            '${imgName}'\n        ]`);
    
    return newMatch;
});

fs.writeFileSync(filePath, content, 'utf8');
console.log('Finished updating items.ts');
