const fs = require('fs');
const path = require('path');

const directory = './src';

const replacements = [
  { match: /\bbg-neutral-950\b/g, replace: 'bg-neutral-50 dark:bg-neutral-950' },
  { match: /\bbg-neutral-900\b/g, replace: 'bg-white dark:bg-neutral-900' },
  { match: /\bbg-neutral-800\b/g, replace: 'bg-neutral-100 dark:bg-neutral-800' },
  { match: /\bborder-neutral-800\b/g, replace: 'border-neutral-200 dark:border-neutral-800' },
  { match: /\btext-white\b/g, replace: 'text-neutral-900 dark:text-white' },
  { match: /\btext-neutral-400\b/g, replace: 'text-neutral-500 dark:text-neutral-400' },
  { match: /\btext-neutral-300\b/g, replace: 'text-neutral-600 dark:text-neutral-300' },
  { match: /\bbg-neutral-950\/50\b/g, replace: 'bg-neutral-50/50 dark:bg-neutral-950/50' },
  { match: /\bbg-neutral-800\/50\b/g, replace: 'bg-neutral-100/50 dark:bg-neutral-800/50' },
  { match: /\bborder-neutral-700\b/g, replace: 'border-neutral-300 dark:border-neutral-700' },
  { match: /\btext-neutral-500\b/g, replace: 'text-neutral-400 dark:text-neutral-500' }
];

function processDirectory(dir) {
  const files = fs.readdirSync(dir);
  
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let changed = false;
      
      for (const { match, replace } of replacements) {
        if (content.match(match)) {
          // ensure we don't replace if it's already got a dark: prefix right before it
          // actually this script just runs once so we don't worry about idempotency right now unless we run it twice
          content = content.replace(match, replace);
          changed = true;
        }
      }
      
      if (changed) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

processDirectory(directory);
console.log('Refactor complete.');
