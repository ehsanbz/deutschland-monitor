const $=s=>document.querySelector(s),out=$('section'),params=new URLSearchParams(location.search)
let lang=localStorage.lang||'de',tab=1,limit=20,world=0,all=[],rows=[],data,stars=JSON.parse(localStorage.stars||'[]'),compare=[]
const t=s=>s.split('|')[['de','en','fa'].indexOf(lang)]??s.split('|')[0],tr=x=>x?.[lang]??x??'',esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),norm=x=>String(x).toLowerCase().replace(/ß/g,'ss').replace(/([aou])e/g,'$1').normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ي','ی').replaceAll('ك','ک').replaceAll('‌',' ')
const tabs=['Überblick|Overview|نمای کلی','Zeitverlauf|Timeline|خط زمانی','Karte|Map|نقشه','Themen|Topics|موضوعات','Personen & Institutionen|People & institutions|افراد و نهادها','Vergleich|Compare|مقایسه','Quellen|Sources|منابع']
const cats=['','Bundesregierung|Federal government|دولت فدرال','Bundestag & Parteien|Parliament & parties|پارلمان و احزاب','Wirtschaft & Industrie|Economy & industry|اقتصاد و صنعت','Migration & Integration|Migration & integration|مهاجرت و ادغام','Außenpolitik & Europa|Foreign affairs & Europe|سیاست خارجی و اروپا','Sicherheit & Verteidigung|Security & defence|امنیت و دفاع','Energie & Klima|Energy & climate|انرژی و اقلیم','Gesellschaft & Soziales|Society & services|جامعه و خدمات','Bundesländer|Federal states|ایالت‌ها','Gesetze & Justiz|Legislation & justice|قانون و دادگستری']
const labels={archive:'Archiv|Archive|آرشیو',topics:'Thema|Topic|موضوع',party:'Partei|Party|حزب',actor:'Person|Person|شخص',institution:'Institution|Institution|نهاد',state:'Bundesland|State|ایالت',city:'Stadt|City|شهر',country:'Land (Ort)|Country (site)|کشور رویداد',mentions:'Bezug|Mention|اشاره',from:'Von|From|از',to:'Bis|To|تا',year:'Jahr|Year|سال',month:'Monat|Month|ماه',eventType:'Ereignis|Event type|نوع',caseId:'Vorgang|Case|پرونده',source:'Quelle|Source|منبع',verificationStatus:'Prüfung|Review|بررسی',importance:'Priorität|Priority|اهمیت',period:'Zeitraum|Period|دوره'}
const types={enactment:'Inkrafttreten|Entry into force|لازم‌الاجرا شدن',inquiry:'Anfrage|Inquiry|پرسش پارلمانی',statement:'Erklärung|Statement|بیانیه',implementation:'In Kraft|In force|اجرایی شده',verified:'Geprüft|Verified|بررسی‌شده',vote:'Abstimmung|Vote|رأی‌گیری',pledge:'Zusage|Pledge|تعهد',statistics:'Statistik|Statistics|آمار',committee:'Ausschuss|Committee|کمیسیون',election:'Wahl|Election|انتخابات',result:'Ergebnis|Result|نتیجه',decision:'Beschluss|Decision|تصمیم',past:'Bis heute|Through today|تا امروز',future:'Geplant|Scheduled|آینده',star:'Merkliste|Bookmarks|نشان‌ها'}
const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Berlin'})
function values(r,k){let d=r.eventDate,x=({source:r.sources.map(s=>s.name),year:d.slice(0,4),month:d.slice(0,7),period:d>today||r.scheduled?'future':'past',topics:r.topics.map(o=>o.de)})[k]??r[k];return [x].flat().filter(Boolean).map(String)}
const unique=(rs,k)=>[...new Set(rs.flatMap(r=>values(r,k)))].sort()
function name(k,v){return k==='archive'?t(cats[v]):k==='topics'?tr(all.flatMap(r=>r.topics).find(o=>o.de===v)):Object.hasOwn(types,v)?t(types[v]):v}
const button=(k,v,s,cl='')=>'<button class="'+cl+'" data-k="'+esc(k)+'" data-v="'+esc(v)+'">'+esc(s)+'</button>'
function controls(){
document.documentElement.lang=lang;document.documentElement.dir=lang==='fa'?'rtl':'ltr';$('#lang').value=lang
$('#query').placeholder=t('Archiv durchsuchen …|Search all languages …|جستجو در همه زبان‌ها …');$('#query').value=params.get('q')||''
$('#filter').textContent=t('Filter|Filters|فیلترها');$('#save').title=t(types.star)
$('#fields').innerHTML=Object.entries(labels).map(([k,l])=>'<label>'+t(l)+(['from','to'].includes(k)?'<input type=date value="'+esc(params.get(k))+'"':'<select')+' data-field="'+k+'">'+(['from','to'].includes(k)?'':'<option value="">—</option>'+unique(all,k).map(v=>'<option value="'+esc(v)+'" '+(params.get(k)===v?'selected':'')+'>'+esc(name(k,v))+'</option>').join('')+'</select>')+'</label>').join('')
}
function match(r,k,v){return k==='q'?norm(JSON.stringify(r)).includes(norm(v)):k==='from'?r.eventDate>=v:k==='to'?r.eventDate<=v:k==='star'?stars.includes(r.id):k==='asc'||values(r,k).includes(v)}
function set(k,v){if(v)params.set(k,v);else params.delete(k);limit=20;history.replaceState(null,'',location.pathname+(params.size?'?'+params:''));if(k!=='q')controls();render()}
const link=s=>'<a rel="noopener" target="_blank" href="'+esc(s.url)+'">'+esc(s.name)+' ↗</a>'
function highlight(x){let q=params.get('q');return !q?esc(x):x.split(new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi')).map((z,i)=>i%2?'<mark>'+esc(z)+'</mark>':esc(z)).join('')}
function card(r){
let rlink=location.href.split('?')[0]+'?id='+encodeURIComponent(r.id)
return '<article><aside>'+button('fav',r.id,stars.includes(r.id)?'★':'☆')+' <a href="'+esc(rlink)+'" title="'+esc(r.id)+'">#</a></aside>'+button('archive',r.archive,t(cats[r.archive]),'tag')+' · <small>'+esc(name('eventType',r.eventType))+' · '+esc(name('',r.verificationStatus))+(values(r,'period')[0]==='future'?' · '+t(types.future):'')+'</small><h2>'+highlight(tr(r.title))+'</h2><small>'+[r.actor,tr(r.role),r.institution,r.city||r.state,r.country].filter(Boolean).map(esc).join(' · ')+'</small><p>'+highlight(tr(r.summary))+'</p>'+values(r,'party').map(p=>button('party',p,p+(r.scores?.[p]!=null?' '+r.scores[p]+'%':''))).join(' ')+(r.indicator?'<p>'+esc(Object.values(r.indicator).join(' '))+'</p>':'')+'<details '+(params.has('id')?'open':'')+'><summary>'+t('Details & Quellen|Details & sources|جزئیات و منابع')+'</summary>'+esc(tr(r.details))+(r.originalQuote?'<blockquote dir=auto>“'+esc(r.originalQuote)+'” ('+esc(r.quoteLanguage)+')</blockquote>':'')+r.sources.map(s=>'<p>'+link(s)+' · '+esc(s.publishedAt)+'</p>').join('')+'<small>'+esc(r.id)+' · '+esc(r.verifiedDate)+'</small></details>'+button('caseId',r.caseId,t('Verlauf|Case history|سابقه')+' · '+r.caseId,'tag')+'</article>'
}
function timeline(rs){let last='';return '<div class=line>'+rs.slice(0,limit).map(r=>{let head=last===r.eventDate?'':'<time>'+r.eventDate+'</time>';last=r.eventDate;return head+card(r)}).join('')+'</div>'+(rs.length>limit?button('more',1,t('Mehr laden|Load more|نمایش بیشتر')):'')}
function bars(k,rs=rows){return '<div class=box><b>'+t(labels[k])+'</b>'+unique(rs,k).map(v=>[v,rs.filter(r=>match(r,k,v)).length]).sort((a,b)=>b[1]-a[1]).map(([v,n])=>'<div style="border-inline-start:'+Math.ceil(32*n/rs.length)+'px solid var(--blue)">'+button(k,v,name(k,v)+' · '+n,'bar')+'</div>').join('')+'</div>'}
function overview(){return '<div class=grid>'+['archive','actor','institution','source','state','city'].map(k=>'<div class=box>'+t(labels[k])+' <strong>'+unique(rows,k).length+'</strong></div>').join('')+'</div>'+[1,7,30].map(n=>{let rs=rows.filter(r=>today>=r.eventDate&&Date.parse(today)-Date.parse(r.eventDate)<n*86400000);return '<details><summary>'+n+t(' Tage| days| روز')+' · '+rs.length+'</summary>'+timeline(rs)+'</details>'}).join('')+'<div class=grid>'+['archive','month','actor','topics'].map(k=>bars(k)).join('')+'</div>'+unique(rows,'eventDate').map(d=>button('eventDate',d,d+' × '+rows.filter(r=>r.eventDate===d).length,rows.filter(r=>r.eventDate===d).length>1?'on':'')).join(' ')+timeline(rows.filter(r=>r.indicator||['vote','committee','pledge','election'].includes(r.eventType)))}
function geo(){let m=maps[world],k=world?'country':'stateCode'
return button('map',0,t('Deutschland|Germany|آلمان'),world?'':'on')+button('map',1,t('Welt|World|جهان'),world?'on':'')+'<div class=box><svg viewBox="'+m.viewBox+'">'+m.locations.map(o=>{let v=world?o.id.toUpperCase():o.id,n=rows.filter(r=>match(r,k,v)).length;return '<path tabindex="0" role="button" data-k="'+k+'" data-v="'+v+'" data-n="'+n+'" style="'+(n?'fill:var(--blue);opacity:'+(.45+Math.min(n,6)*.09):'opacity:.25')+'" d="'+o.path+'"><title>'+esc(o.name)+' · '+n+'</title></path>'}).join('')+'</svg><small>MapSVG · @svg-maps · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small></div><div class=grid>'+bars(world?'country':'state')+bars(world?'mentions':'city')+'</div>'}
function profiles(keys){return '<div class=grid>'+keys.flatMap(k=>unique(rows,k).map(v=>{let rs=rows.filter(r=>match(r,k,v));return '<div class=box>'+button(k,v,name(k,v)+' · '+rs.length)+'<p>'+esc([...new Set(rs.map(r=>tr(r.role)).filter(Boolean))].join(' · '))+'</p><small>'+esc(unique(rs,'actor').concat(unique(rs,'month')).join(' · '))+'</small><details><summary>'+t(tabs[1])+'</summary>'+timeline(rs)+'</details></div>'})).join('')+'</div>'}
function comparison(){let options=['actor','party','institution','state','year','month'].flatMap(k=>unique(rows,k).map(v=>[k,v]));return '<div class=grid>'+[0,1].map(i=>{let j=options[compare[i]]?compare[i]:i%options.length,[k,v]=options[j];return '<div><select data-side="'+i+'">'+options.map(([a,b],n)=>'<option value="'+n+'" '+(n==j?'selected':'')+'>'+t(labels[a])+' · '+esc(b)+'</option>').join('')+'</select>'+timeline(rows.filter(r=>match(r,k,v)))+'</div>'}).join('')+'</div>'}
function sources(){return '<p>'+t('Primärquellen. Beteiligung belegt keine Zustimmung. Korrekturen bleiben versioniert.|Primary sources. Participation does not imply support. Corrections retain prior versions.|منابع اولیه. حضور به معنی حمایت نیست. سوابق اصلاحات حفظ می‌شود.')+'</p>'+[...new Map(rows.flatMap(r=>r.sources.map(s=>[s.url,s]))).values()].map(s=>'<div class=box>'+link(s)+' · '+esc(s.type)+' · '+esc(s.publishedAt)+' → '+esc(s.accessedAt)+' · '+esc(s.linkStatus||'—')+rows.filter(r=>r.sources.some(x=>x.url===s.url)).map(r=>button('id',r.id,tr(r.title))).join('')+'</div>').join('')}
function render(){
rows=all.filter(r=>[...params].every(([k,v])=>match(r,k,v))).sort((a,b)=>a.eventDate.localeCompare(b.eventDate)*(params.has('asc')?1:-1))
$('nav').innerHTML=tabs.map((s,i)=>button('tab',i,t(s),tab===i?'on':'')).join('')
let nav=$('nav'),current=$('nav .on');nav.scrollLeft+=current.getBoundingClientRect().left+current.offsetWidth/2-nav.getBoundingClientRect().left-nav.clientWidth/2;$('h1').textContent=t(tabs[tab]);$('#count').textContent=rows.length+' / '+all.length+' '+t('Einträge|records|رکورد')
$('#sort').textContent=params.has('asc')?'↑':'↓'
let ds=unique(all,'eventDate')
$('#status').innerHTML=t('Auswahl · Lücken ab 01.01.2025|Selective coverage · gaps since 2025-01-01|پوشش گزینشی با شکاف از ۲۰۲۵-۰۱-۰۱')+' · <bdi dir=ltr>'+esc(ds[0])+' — '+esc(ds.at(-1))+'</bdi> · '+t('Recherche bis|Daily scan through|پایش تا')+' '+'<bdi dir=ltr>'+esc(data.asOf||'—')+'</bdi>'
$('#chips').innerHTML=params.size?[...params].map(([k,v])=>button('remove',k,(k==='q'?v:name(k,v))+' ×')).join('')+button('clear',1,t('Zurücksetzen|Reset|پاک کردن')):''
out.innerHTML=rows.length?[overview,()=>timeline(rows),geo,()=>profiles(['topics']),()=>profiles(['actor','institution','party']),comparison,sources][tab]():'<p>'+t('Keine Treffer|No matches|نتیجه‌ای یافت نشد')+'</p>'
if(tab===2)out.querySelectorAll('path').forEach(p=>{if(+p.dataset.n){let b=p.getBBox(),c=document.createElementNS(p.namespaceURI,'circle');for(let [k,v] of Object.entries({cx:b.x+b.width/2,cy:b.y+b.height/2,r:4+Math.sqrt(p.dataset.n)*2}))c.setAttribute(k,v);p.parentNode.append(c)}})
}
document.onclick=e=>{let b=e.target.closest('[data-k]');if(!b)return;let {k,v}=b.dataset
if(k==='tab'){tab=+v;window.scrollTo(0,0)}
else if(k==='map')world=+v
else if(k==='more')limit+=20
else if(k==='fav'){stars=stars.includes(v)?stars.filter(id=>id!==v):stars.concat(v);localStorage.stars=JSON.stringify(stars)}
else if(k==='remove')return set(v,'')
else if(k==='clear'){for(let key of [...params.keys()])params.delete(key);return set('q','')}
else {tab=1;if(k==='caseId')for(let key of [...params.keys()])params.delete(key);window.scrollTo(0,0);return set(k,v)}
render()}
document.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('path'))e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
document.onchange=e=>{let {field,side}=e.target.dataset;if(field)set(field,e.target.value);if(side){compare[side]=+e.target.value;render()}}
$('#lang').onchange=e=>{localStorage.lang=lang=e.target.value;controls();render()}
$('#query').oninput=e=>set('q',e.target.value)
$('#filter').onclick=()=>$('#fields').hidden=!$('#fields').hidden
$('#save').onclick=()=>set('star',params.has('star')?'':'star')
$('#sort').onclick=()=>set('asc',params.has('asc')?'':'1')
$('#theme').onclick=()=>localStorage.dark=+document.body.classList.toggle('dark')
document.body.classList.toggle('dark',localStorage.dark==='1')
$('#print').onclick=()=>{limit=Infinity;render();window.print()}
for(let ext of ['json','csv'])$('#'+ext).onclick=()=>{let a=document.createElement('a');a.download='monitor.'+ext;a.href=URL.createObjectURL(new Blob([ext==='json'?JSON.stringify(rows,null,2):'\ufeffid,date,title,summary,url\n'+rows.map(r=>[r.id,r.eventDate,tr(r.title),tr(r.summary),r.sources[0].url].map(x=>'"'+x.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\n')]));a.click();URL.revokeObjectURL(a.href)}
async function start(){try{data=window.snapshot||await (await fetch('data/archive.json',{cache:'no-store'})).json();if(data.schemaVersion!==1||!Array.isArray(data.records)||data.records.some(r=>!r.title?.[lang]||!r.sources?.length||r.sources.some(s=>!/^https:\/\//.test(s.url))))throw Error();all=data.records;controls();render()}catch(e){out.textContent=t('Archiv nicht verfügbar|Archive unavailable|آرشیو در دسترس نیست');console.error(e)}}
start()

