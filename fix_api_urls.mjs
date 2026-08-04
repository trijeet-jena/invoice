import { readFileSync, writeFileSync } from 'fs';

function fixFile(filePath) {
  let content = readFileSync(filePath, 'utf8');
  
  // Strategy: find every occurrence of the broken pattern 
  // fetch(`${API_BASE}/some/path', {
  // and replace it with
  // fetch(`${API_BASE}/some/path`, {
  //
  // The problem: backtick opens but single-quote closes the URL string before {
  // We need to match: backtick + ${API_BASE} + path chars + single-quote + , 
  
  // This regex matches the broken url inside fetch(), replacing the closing ' with `
  content = content.replace(/(`\$\{API_BASE\}\/[a-z\/\-]+)'\s*,\s*\{/g, '$1`, {');
  
  // Also fix standalone fetch calls with no options object: 
  // fetch(`${API_BASE}/path') -> fetch(`${API_BASE}/path`)
  content = content.replace(/(`\$\{API_BASE\}\/[a-z\/\-]+)'\)/g, '$1`)');
  
  writeFileSync(filePath, content, 'utf8');
  console.log(`Fixed: ${filePath}`);
}

fixFile('./src/components/EmailMarketing.jsx');
fixFile('./src/components/WhatsAppMarketing.jsx');
console.log('All done!');
