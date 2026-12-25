import {readFileSync,writeFileSync} from 'node:fs';
import {normalizeFeed} from '../lib/core.mjs';
import {officialEvents,verifiedAt} from '../lib/official.mjs';
import {renderOverview,externalScript} from '../lib/view.mjs';
const base=new URL('../',import.meta.url);
const states=Object.fromEntries(['codex','claude'].map(provider=>[provider,{status:'bundled',feed:normalizeFeed(JSON.parse(readFileSync(new URL('data/'+provider+'.json',base),'utf8')),provider)}]));
const registry=Object.fromEntries(Object.entries(officialEvents).map(([p,entries])=>[p,{entries,status:'bundled',checkedAt:verifiedAt}]));
writeFileSync(new URL('page/index.html',base),renderOverview({offline:true,states,registry}));
writeFileSync(new URL('page/sources.js',base),externalScript);