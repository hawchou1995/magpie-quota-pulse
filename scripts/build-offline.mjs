import {readFileSync,writeFileSync} from 'node:fs';
import {normalizeFeed} from '../lib/core.mjs';
import {officialEvents,verifiedAt,reportedSignals} from '../lib/official.mjs';
import {renderOverview,externalScript} from '../lib/view.mjs';
const base=new URL('../',import.meta.url);
const states=Object.fromEntries(['codex','claude'].map(provider=>[provider,{status:'bundled',feed:normalizeFeed(JSON.parse(readFileSync(new URL('data/'+provider+'.json',base),'utf8')),provider)}]));
const registry=Object.fromEntries([...new Set([...Object.keys(officialEvents),...Object.keys(reportedSignals)])].map(p=>[p,{entries:officialEvents[p]??[],signals:reportedSignals[p]??[],status:'bundled',checkedAt:verifiedAt}]));
writeFileSync(new URL('page/index.html',base),renderOverview({offline:true,states,registry}));
writeFileSync(new URL('page/sources.js',base),externalScript);