import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadGame} from './game-harness.mjs';
test('archived benchmark exports may omit later UI helpers, while current tests remain strict',()=>{
 const source=fs.readFileSync(new URL('../Drift Drive/index.html',import.meta.url),'utf8');
 const older=source.replace('function showRoadResult(result)','function archivedResult(result)');assert.notEqual(older,source);
 assert.throws(()=>loadGame(older),/showRoadResult is not defined/);
 const {game}=loadGame(older,{}, {legacyExports:true});assert.equal(game.showRoadResult,null);assert.equal(typeof game.step,'function');assert.equal(typeof game.startRace,'function');assert.equal(typeof game.boot,'function');
});
