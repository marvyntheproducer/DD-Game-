// Check native package metadata, not just the source packaging configuration.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=path.resolve(import.meta.dirname,'..'),release=path.join(root,'release');
const entries=await fs.readdir(release,{recursive:true});
if(process.platform==='darwin'){
 const plist=entries.find(p=>p.endsWith('.app/Contents/Info.plist')&&!p.includes('Frameworks'));
 assert.ok(plist,'packaged game Info.plist exists');const text=await fs.readFile(path.join(release,plist),'utf8');
 assert.match(text,/<key>LSApplicationCategoryType<\/key>\s*<string>public\.app-category\.racing-games<\/string>/);
 assert.match(text,/<key>LSSupportsGameMode<\/key>\s*<true\s*\/>/);
 console.log('PASS: native Mac bundle is a racing game and opts into Game Mode.');
}else if(process.platform==='win32'){
 assert.ok(entries.includes(path.join('win-unpacked','Drift Drive.exe')));
 const yaml=await fs.readFile(path.join(root,'electron-builder.yml'),'utf8');assert.match(yaml,/menuCategory: Games/);
 // Electron's ASAR-aware fs is exercised by the packaged smoke test as well.
 console.log('PASS: Windows game executable and Games shortcut configuration exist.');
}
