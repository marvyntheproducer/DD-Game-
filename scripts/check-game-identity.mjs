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

if(process.platform==='linux'){
 assert.ok(entries.includes(path.join('linux-unpacked','drift-drive')),'packaged Linux executable exists');
 const asar=path.join(release,'linux-unpacked','resources','app.asar');assert.ok((await fs.stat(asar)).size>1000000,'offline game archive exists');
 const {execFileSync}=await import('node:child_process');
 const appImage=entries.find(p=>p.endsWith('.AppImage')),deb=entries.find(p=>p.endsWith('.deb'));
 assert.ok(appImage&&deb,'AppImage and Debian installers exist');
 const tmp=await fs.mkdtemp(path.join((await import('node:os')).tmpdir(),'dd-linux-identity-'));
 try{
  execFileSync('dpkg-deb',['--extract',path.join(release,deb),tmp]);
  const desktop=await fs.readFile(path.join(tmp,'usr/share/applications/com.marvyndesousa.driftdrive.desktop'),'utf8');
  assert.match(desktop,/^Name=Drift Drive$/m);assert.match(desktop,/^Categories=Game;Simulation;$/m);
  assert.match(desktop,/^StartupWMClass=com\.marvyndesousa\.driftdrive$/m);assert.match(desktop,/^Exec=.*drift-drive/m);
  assert.ok((await fs.readdir(path.join(tmp,'usr/share/icons/hicolor'),{recursive:true})).some(p=>p.endsWith('drift-drive.png')),'installed game icons exist');
  console.log('PASS: Linux executable, AppImage, Debian game-menu identity and icons.');
 }finally{await fs.rm(tmp,{recursive:true,force:true});}
}
