import test from 'node:test';import assert from 'node:assert/strict';import {forecastHistory,latestSignal} from '../lib/prediction.mjs';
const now=Date.parse('2026-12-25T00:00Z');const ev=(days,kind='completed',evidence='indexed-completion')=>days.map((d,i)=>({at:new Date(now-d*86400000).toISOString(),kind,evidence,dayOnly:false,source:'https://x.com/thsottiaux/status/'+(100+i)}));
test('ten distinct exact comparable events and sufficient observed span are required',()=>{assert.equal(forecastHistory(ev([5,10,15,20,25,30,35,40,45]),now,'completed',{asOf:new Date(now).toISOString()}).reason,'few');const e=ev([5,10,15,20,25,30,35,40,45,50]);const p=forecastHistory(e,now,'completed',{asOf:new Date(now).toISOString()});assert.equal(p.samples,10);assert.equal(p.medianDays,5);assert.equal(p.earliest,'2026-12-25');assert.equal(p.latest,'2026-12-25');assert.equal(p.confidence,'low');assert.equal(p.minGap,5);assert.equal(p.maxGap,5)});
test('exclude partial-day, announcements, duplicates, unrelated types and reported nonconfirmed events',()=>{let x=ev([5,10,15,20,25,30,35,40,45,50]);x[0].dayOnly=true;x.push({...x[1]},{...x[2],kind:'announced'},{...x[3],evidence:'reported'},{...x[4],kind:'banked'});assert.equal(forecastHistory(x,now,'completed',{asOf:new Date(now).toISOString()}).reason,'few')});
test('stale feed and expired reference do not manufacture future date',()=>{const e=ev([12,17,22,27,32,37,42,47,52,57]);assert.equal(forecastHistory(e,now,'completed',{asOf:new Date(now-4*86400000).toISOString()}).reason,'stale');assert.equal(forecastHistory(e,now,'completed',{asOf:new Date(now).toISOString()}).reason,'expired')});
test('latest explicit rollout outranks hints, no invented ETA; stale signal remains history only',()=>{const e=[{at:new Date(now-3600000).toISOString(),state:'hint',action:'unknown'},{at:new Date(now-7200000).toISOString(),state:'rolling',action:'automatic'}];assert.equal(latestSignal(e,now).state,'rolling');assert.equal(latestSignal([{...e[0],at:new Date(now-10*86400000).toISOString()}],now),null);assert.equal(latestSignal(e,now).eta,undefined)});
test('ongoing Beijing-day window exposes remaining dates while preserving historical quartiles',()=>{
 const e=ev([5,7,9,11,18,25,32,39,46,53]);const p=forecastHistory(e,now,'completed',{asOf:new Date(now).toISOString()});
 assert.equal(p.reason,null);assert.equal(p.earliest,'2026-12-22');assert.equal(p.latest,'2026-12-27');
 assert.equal(p.remainingStart,'2026-12-25');assert.equal(p.remainingEnd,'2026-12-27');assert.equal(p.windowStarted,true);
});
test('a window ending yesterday Beijing time is expired even before 24 hours elapse',()=>{
 const when=Date.parse('2026-12-24T16:00:00Z');const p=forecastHistory(ev([5.5,10.5,15.5,20.5,25.5,30.5,35.5,40.5,45.5,50.5]),when,'completed',{asOf:new Date(when).toISOString()});
 assert.equal(p.latest,'2026-12-24');assert.equal(p.reason,'expired');
});
test('a future window is not shifted and today is inclusive',()=>{
 const e=ev([1,6,11,16,21,26,31,36,41,46]);const p=forecastHistory(e,now,'completed',{asOf:new Date(now).toISOString()});
 assert.equal(p.remainingStart,'2026-12-29');assert.equal(p.remainingEnd,'2026-12-29');assert.equal(p.windowStarted,false);
 const today=forecastHistory(ev([5,10,15,20,25,30,35,40,45,50]),now,'completed',{asOf:new Date(now).toISOString()});
 assert.equal(today.remainingStart,'2026-12-25');assert.equal(today.reason,null);
});
