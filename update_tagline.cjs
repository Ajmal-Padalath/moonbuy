const fs = require('fs');
const path = require('path');

const dir = '/var/www/html/shine-heaven';

const walk = (d) => {
  let results = [];
  const list = fs.readdirSync(d);
  list.forEach((file) => {
    file = path.join(d, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      if (!file.includes('node_modules') && !file.includes('.git') && !file.includes('dist')) {
        results = results.concat(walk(file));
      }
    } else {
      if (
          file.endsWith('.js') || file.endsWith('.jsx') || 
          file.endsWith('.ts') || file.endsWith('.tsx') || 
          file.endsWith('.html') || file.endsWith('.json') ||
          file.endsWith('.css') || file.endsWith('.md')
      ) {
        if (!file.includes('package-lock.json')) {
            results.push(file);
        }
      }
    }
  });
  return results;
};

const files = walk(dir);

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let original = content;

  // Replacements
  content = content.replace(/Moonbuy By Ajmal/g, 'Moonbuy');
  content = content.replace(/Moonbuy BY Ajmal/gi, 'Moonbuy');
  
  if (content !== original) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Updated: ${file}`);
  }
});
