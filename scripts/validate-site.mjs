import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const read=p=>fs.readFileSync(p,'utf8'),file='data/archive.json',a=JSON.parse(read(file))
const date=d=>assert(/^\d{4}-\d\d-\d\d$/.test(d)&&new Date(d).toISOString().startsWith(d))
assert(a.schemaVersion===1&&a.timezone==='Europe/Berlin')
if(a.asOf!==null)date(a.asOf)
let ids=new Set(),events=new Set()
for(let r of a.records){
assert(/^DE-\d{8}-[\w-]+$/.test(r.id)&&!ids.has(r.id));ids.add(r.id)
let key=[r.eventDate,r.title.de,r.state].join();assert(!events.has(key));events.add(key)
assert(r.caseId&&r.institution&&r.eventType&&r.provenance&&r.verificationStatus&&r.topics.length&&Array.isArray(r.revisionHistory))
for(let d of [r.eventDate,r.publicationDate,r.verifiedDate])date(d)
for(let obj of [r.title,r.summary,...r.topics,...[r.details,r.role].filter(Boolean)])for(let k of ['de','en','fa'])assert(obj[k].trim())
assert(r.sources.length);for(let s of r.sources){assert(s.name&&s.type&&new URL(s.url).protocol==='https:');date(s.accessedAt);date(s.publishedAt)}
assert(Number.isInteger(r.archive)&&r.archive>=1&&r.archive<=10)
}
assert(new Set(a.records.map(r=>r.archive)).size===10)
if(process.argv[2]){
let old=JSON.parse(execFileSync('git',['show',process.argv[2]+':'+file],{maxBuffer:1e8}))
assert(!old.asOf||a.asOf>=old.asOf)
for(let r of old.records){let n=a.records.find(x=>x.id===r.id);assert(n&&n.provenance===r.provenance)
for(let s of r.sources)assert(n.sources.some(x=>x.url===s.url))
if(JSON.stringify(r)!==JSON.stringify(n))assert(n.revisionHistory.some(h=>JSON.stringify(h.previous)===JSON.stringify(r)))}
}
for(let p of ['home.html','dashboard.html'])assert(read(p).includes('layout: dashboard'))
assert(read('assets/app.js').includes('tab=1'))
execFileSync(process.execPath,['--check','assets/app.js'])
console.log(ids.size,'records OK')
