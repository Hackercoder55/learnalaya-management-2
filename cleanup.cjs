const fs = require('fs');
const path = require('path');

const directory = './src';

const replacements = [
  { match: /dark:text-neutral-500 dark:text-neutral-400/g, replace: 'dark:text-neutral-400' },
  { match: /dark:bg-neutral-50\/50 dark:bg-neutral-950\/50/g, replace: 'dark:bg-neutral-950/50' },
  { match: /bg-neutral-50 dark:bg-neutral-50\/50 dark:bg-neutral-950\/50/g, replace: 'bg-neutral-50 dark:bg-neutral-950/50' },
  { match: /text-neutral-400 dark:text-neutral-500 dark:text-neutral-400/g, replace: 'text-neutral-500 dark:text-neutral-400' },
  { match: /text-neutral-400 dark:text-neutral-500/g, replace: 'text-neutral-500 dark:text-neutral-400' }, // swap
  { match: /dark:text-neutral-500 dark:text-neutral-500/g, replace: 'dark:text-neutral-500' }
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
          content = content.replace(match, replace);
          changed = true;
        }
      }
      if (changed) {
        fs.writeFileSync(fullPath, content, 'utf8');
      }
    }
  }
}

processDirectory(directory);
console.log('Cleanup complete.');
