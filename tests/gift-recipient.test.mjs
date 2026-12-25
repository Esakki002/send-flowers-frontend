import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';
const src = await readFile(new URL('../src/utils/giftRecipient.ts',import.meta.url),'utf8');
const {outputText} = ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});
const {parseLockedGift,msUntilUnlock,countdownParts,normalizeGiftOptions,giftBackgrounds,giftColorFilters}=await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
test('locked countdown anchored to server time and monotonic elapsed, not wall clock',()=>{
 const locked=parseLockedGift({locked:true,serverTime:'2026-12-25T08:00:00Z',unlockAt:'2026-12-26T09:02:03Z',language:'en',message:'must not be retained'});
 assert.equal('message' in locked,false);
 assert.deepEqual(countdownParts(msUntilUnlock(locked,0)),{days:1,hours:1,minutes:2,seconds:3});
 assert.equal(msUntilUnlock(locked,1e9),0);
 assert.equal(msUntilUnlock(locked,1000),90122000);
});
test('invalid locked responses cannot create a reveal state',()=>{
 for(const value of [null,{}, {locked:true,unlockAt:'not-date',serverTime:'2026-12-25T08:00:00Z',language:'en'}, {locked:true,unlockAt:'2026-12-26T08:00:00Z',language:'ta'}])assert.equal(parseLockedGift(value),null);
});
test('recipient normalizes invalid theme and photo input, preserves valid JPEG',()=>{
 assert.deepEqual(normalizeGiftOptions({color:'blue',background:'html',surprise:1,photoData:'https://example.com/photo'}), {color:'red',background:'romantic',surprise:false,photoData:undefined,unlockAt:undefined});
 for(const photoData of ['data:image/svg+xml;base64,AAAA','javascript:alert(1)','data:image/jpeg;base64,'+'A'.repeat(137001)])assert.equal(normalizeGiftOptions({photoData}).photoData,undefined);
 assert.equal(normalizeGiftOptions({photoData:'data:image/jpeg;base64,/9j/AA==',color:'purple',background:'christmas',surprise:true}).photoData,'data:image/jpeg;base64,/9j/AA==');
 assert.equal(new Set(Object.values(giftColorFilters)).size,4);
 assert.equal(new Set(Object.values(giftBackgrounds).map(v=>v.surface)).size,4);
});
