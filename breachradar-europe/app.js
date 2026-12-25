'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const shapes={
 overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3',
 db:'M3 6a9 3.5 0 1 0 18 0 9 3.5 0 1 0-18 0M3 6v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
 bookmark:'M5 4q0-2 2-2h10q2 0 2 2v17l-7-4-7 4Z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 globe:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
 calendar:'M3 5h18v16H3z M3 10h18M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2',
 sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M6 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M13 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
 expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
 shrink:'M9 4v5H4M15 4v5h5M15 20v-5h5M9 20v-5H4',
 search:'M3 10.5a7.5 7.5 0 1 0 15 0 7.5 7.5 0 1 0-15 0M16 16l5 5',
 clock:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 6v6l4 2',
 shield:'M12 2q4 3 9 3v6q0 7-9 11Q3 18 3 11V5q5 0 9-3M12 8v5M12 16h.1',
 users:'M5 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M2 20v-1q0-5 7-5t7 5v1M17 4q6 3 0 7m1 4q4 1 4 5',
 card:'M2 7q0-3 3-3h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3ZM2 9h20M6 15h4',
 down:'m6 9 6 6 6-6',close:'M6 6l12 12M6 18 18 6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 reset:'M3 11a9 9 0 1 1 2 7m-2-7V4m0 7h7',
 shop:'M4 8h16l1 13H3zM8 10V6a4 4 0 0 1 8 0v4',
 media:'M3 4h15v14q0 3 3 3H6q-3 0-3-3zM18 9h4v10q0 2-1 2M7 9h7M7 13h7M7 17h3',
 tech:'M6 6h12v12H6zM10 10h4v4h-4zM9 3v3m6-3v3m3 3h3m-3 6h3M9 18v3m6-3v3M3 9h3m-3 6h3',
 telecom:'M12 8a2 2 0 1 0 .1 0M12 12 8 22M12 12l4 10M6 5q-4 5 0 10M18 5q4 5 0 10M3 2q-6 8 0 16M21 2q6 8 0 16',
 civic:'m2 8 10-5 10 5H2Zm3 3v7m5-7v7m4-7v7m5-7v7M2 21h20',
 info:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 11v5m0-9v.3'
};
const ico=(k,size=17)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[k]}"/></svg>`;
const e=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ext=(url,name)=>`<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(name)}</a>`;
const fmt=n=>n.toLocaleString('en-GB'), short=n=>n>=1e6?+(n/1e6).toFixed(1)+'M':n>=1000?+(n/1000).toFixed(1)+'K':fmt(n);
const date=d=>d.length===4?d:new Date(d+(d.length===7?'-01':'')+'T12:00Z').toLocaleDateString('en-GB',{month:'short',year:'numeric',day:d.length>7?'numeric':undefined,timeZone:'UTC'});
const normal=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const all=RADAR.items, markets=Object.fromEntries(MARKETS.map(m=>[m[0],m[1]]));
const uniq=a=>[...new Set(a)], years=uniq(all.map(r=>r.date.slice(0,4))).sort(), sectors=uniq(all.map(r=>r.sector)).sort();
const hibp=ext('https://haveibeenpwned.com/','Have I Been Pwned');
const finance=/Bank account|Invoice documents|Bank card|credit card|payment histor|Taxation|Income|Credit cards/i;
const groups={'Financial data':finance,'Identity documents & IDs':/social security|passport|issued ids|licen[cs]e|tax identifiers/i,'Account credentials':/Password|access pins|account credentials|login credentials/i,'Contact details':/email addresses|phone numbers|physical addresses|contact details/i,'Dates of birth':/dates of birth/i,'Health & insurance':/health|insurance|patient records|disability/i};
const sum=rs=>rs.reduce((n,r)=>n+(r.accounts||0),0), count=(rs,prop,key)=>rs.filter(r=>r[prop]===key).length;
const disputed=['Giglio','CTT','Questel','PhoneHouse'];
const sourceType=r=>r.evidence||(r.accounts?'HIBP catalogue':r.id==='Santander'?'Organisation notice':'Public authority');
// The release scripts reserve these ID prefixes for cases published without review.
const automatic=r=>/^Review_(A[0-9a-f]{10}|HIBP_)/.test(r.id);
const listing=r=>automatic(r)?'Automatic':'Reviewed';
const autoTag=r=>automatic(r)?'<span class="auto" title="Published by fixed rules without review">Automatic</span>':'';
// Several articles from one publisher count as one source.
const publishers=r=>uniq(r.sources.map(([name,,url])=>{const host=new URL(url).hostname.replace(/^www\./,'');return host==='news.google.com'?name:host})).length;
const basis=r=>sourceType(r)+' · '+publishers(r)+(publishers(r)===1?' source':' sources');
const MONITORED='2026-12-19'; // First hourly collection.
const sectorIcon=s=>({Retail:'shop',Media:'media',Technology:'tech',Telecom:'telecom',Finance:'card',Community:'users','Public sector':'civic',Civic:'civic'}[s]||'globe');
const storeKey='breachradar.saved.v1';
let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem(storeKey)||'[]').filter(id=>all.some(r=>r.id===id)))}catch{}
const asOf=new Date(RADAR.asOf+'T12:00Z');
const rolling=Array.from({length:6},(_,i)=>new Date(Date.UTC(asOf.getUTCFullYear(),asOf.getUTCMonth()-5+i,1)).toISOString().slice(0,7));
const reportMonths=uniq(all.filter(r=>r.report).map(r=>r.report.slice(0,7))).sort().reverse();
const monthly=(period=f.period)=>reportMonths.includes(period);
const recent=(period=f.period)=>period==='reports'||monthly(period);
const reportEnd=()=>f.period===RADAR.asOf.slice(0,7)?asOf.getUTCDate():new Date(Date.UTC(+f.period.slice(0,4),+f.period.slice(5),0)).getUTCDate();
const buckets=()=>monthly()?Array.from({length:Math.ceil(reportEnd()/7)},(_,i)=>1+i*7):rolling;
function reportBucket(r){
 if(!monthly())return rolling.indexOf(r.report?.slice(0,7));
 return r.report?.startsWith(f.period+'-')?Math.floor((+r.report.slice(8)-1)/7):-1;
}
const monthLabel=idx=>monthly()?(1+7*idx)+'–'+Math.min(7*(idx+1),reportEnd()):date(rolling[idx]).split(' ')[0]+(idx===rolling.length-1?' · '+asOf.getUTCDate():'');
const focusReports=(period='reports')=>{f={...defaults,period};page=0;sort='report';dir=-1;measure='cases'};
const defaults={exposure:'',quarter:'',country:'',period:'',sector:'',type:'',chain:'',source:'',listing:'',query:'',only:false};
let f={...defaults,period:'reports'},page=0, sort='report',dir=-1,view='overview',display='map',measure='cases',zoom=1,panX=0,panY=0,lastFocused;
const modal=$('#drawer');
$$('[data-icon]').forEach(x=>x.insertAdjacentHTML('afterbegin',ico(x.dataset.icon)));
const options=(a,label,v)=>`<option value="">${e(label)}</option>`+a.map(([k,t])=>`<option value="${e(k)}" ${k===v?'selected':''}>${e(t)}</option>`).join('');
$('#country').innerHTML=options(MARKETS.map(([k,t])=>[k,t]),'All countries');
$('#period').innerHTML=options([['reports','Last 6 months'],...reportMonths.map(m=>[m,date(m)]),...[...years].reverse().map(y=>[y,y+' cases'])],'All years');
$('#stamp').innerHTML=ico('clock',14)+' Snapshot · '+date(RADAR.asOf);
let geography='incidents';
const network=r=>RADAR.network?.[r.id]||{members:[]};
const parties=r=>network(r).members;
const linkedToday=m=>m.linked&&Date.now()>=Date.parse(m.linked)&&Date.now()-Date.parse(m.linked)<86400000;
const orgMode=()=>geography==='organisations';
const textMatch=(s,q)=>normal(s).includes(q)||(q.length>=3&&normal(s).replace(/[^a-z0-9]/g,'').includes(q.replace(/[^a-z0-9]/g,''))&&/[a-z0-9]/.test(q));
const orgMatch=(m,q)=>textMatch(m.name,q);
const caseText=r=>[r.title,markets[r.country],r.country,r.sector,...r.types,r.id,network(r).provider].join(' ');
function scoped(r){
 const q=normal(f.query.trim());
 const narrow=q&&!textMatch(caseText(r),q);
 return parties(r).filter(m=>(!orgMode()||!f.country||m.country===f.country)&&(!narrow||orgMatch(m,q)));
}
function uniqueOrgs(rs){
 return [...new Map(rs.flatMap(scoped).map(m=>[m.key,m])).values()];
}
function feedBadge(r){
 const group=network(r),q=normal(f.query.trim());
 const hits=q?parties(r).filter(m=>orgMatch(m,q)&&!normal(r.title).includes(normal(m.name))):[];
 const count=group.members.length;
 const kind=group.provider?'Supply chain':count>1?'Multi-organisation':'';
 return (hits.length?'<small class="found">'+hits.slice(0,2).map(m=>e(m.name)).join(' · ')+'</small>':'')+
  (kind?'<small class="via">'+kind+(count>1?' · '+count+' orgs':'')+'</small>':'');
}
function organisationBlock(r,highlight){
 const group=network(r),q=normal(f.query.trim());
 if(!group.members.length)return '<p class="secondary">Not included in organisation totals · '+e(group.reason||'No named organisation mapped')+'</p>';
 const score=m=>Number(m.key===highlight)*8+Number(!!q&&orgMatch(m,q))*4+Number(m.country===f.country)*2+Number(!!linkedToday(m));
 return `<details class="companyPanel" open><summary>Affected organisations <b>${group.members.length}</b></summary>
 ${group.provider?'<p class="via">Supply chain · '+e(group.provider)+' is the provider and is excluded from this count.</p>':''}
 ${[...group.members].sort((a,b)=>score(b)-score(a)).map(m=>`<div class="companyLine"><div><strong>${flag(m.country)} ${e(m.name)}</strong>${linkedToday(m)?'<small class="justLinked">New link</small>':''}<small>${e(markets[m.country])} · ${e(m.status)}</small></div>
 ${ext(m.source,'Source ↗')}${m.detail?'<p>'+e(m.detail)+'</p>':''}</div>`).join('')}
 </details>`;
}
function directory(){
 const rows=filtered(),orgs=uniqueOrgs(rows).sort((a,b)=>a.name.localeCompare(b.name));
 dialog('Affected organisations · '+orgs.length,`<p>Distinct named organisations and services in this selection. Includes possible exposure. Open a row to see the incident and evidence.</p>
 <input id="orgQuery" type="search" aria-label="Find an organisation" placeholder="Find an organisation…" autocomplete="off"><div id="brandResults"></div>`);
 const update=()=>{
  const q=normal($('#orgQuery').value.trim());
  $('#brandResults').innerHTML=orgs.filter(m=>orgMatch(m,q)).map(m=>{
    const cases=rows.filter(r=>parties(r).some(x=>x.key===m.key));
    return cases.map(r=>`<button class="updateRow" data-case="${r.id}" data-member="${m.key}"><span>${flag(m.country)} ${e(m.name)}<small>${e(r.title)} · ${e(date(r.report||r.date))}</small></span><small>${e(markets[m.country])} ↗</small></button>`).join('');
  }).join('')||'<p>No matching organisations in this selection.</p>';
 };
 $('#orgQuery').oninput=update;update();
}
for(const r of all)if(network(r).label)r.title=network(r).label;

function filtered(ignoreQuarter=false){
 const q=normal(f.query.trim());
 return all.filter(r=>(ignoreQuarter||!f.quarter||(recent()?reportBucket(r)+1:Math.ceil(Number(r.date.slice(5,7))/3))===Number(f.quarter))&&(!f.country||(orgMode()?scoped(r).length:r.country===f.country))&&(recent()?reportBucket(r)>=0:!f.period||r.date.startsWith(f.period))&&(!f.exposure||r.exposure===f.exposure)&&(!f.sector||r.sector===f.sector)&&(!f.type||r.types.some(t=>groups[f.type].test(t)))&&(!f.source||sourceType(r)===f.source)&&(!f.listing||listing(r)===f.listing)&&(!f.chain||(f.chain==='Multiple organisations'?parties(r).length>1:!!network(r).provider))&&(!f.only||saved.has(r.id))&&(!q||textMatch(caseText(r),q)||scoped(r).length));
}
function change(part){
 zoom=1;
 if('period' in part){
  if(view==='overview'&&typeof history!=='undefined'&&(monthly(part.period)||monthly(location.hash.slice(1))||location.hash==='#latest'))
   history.replaceState(null,'','#'+(monthly(part.period)?part.period:'overview'));
  part={...part,quarter:'',exposure:''};sort=recent(part.period)?'report':'date';dir=-1;measure='cases'}f={...f,...part};page=0;render();
}
function reset(){change({...defaults,period:recent()?f.period:''})}
function render(){
 activityBar();
 const rs=filtered(),src=view==='sources';
 $('#pageTitle').textContent=({sources:'Source directory',overview:monthly()?date(f.period)+' breach reports':recent()?'Latest breach reports':'Breach overview',incidents:'Incident explorer'})[view];
 $('#overview').hidden=view!=='overview';$('#feed').hidden=src;$('#sources').hidden=!src;$('#toolbar').hidden=src;
 $('#country').value=f.country;$('#period').value=f.period;$('#search').value=f.query;
 $('#saved').classList.toggle('on',f.only&&!src);$('#saved span').textContent='Saved'+(saved.size?' ('+saved.size+')':'');
 $('#export').hidden=src;$('#export').disabled=!rs.length;
 $$('nav a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+view?'page':'false'));
 document.body.classList.toggle('recent',recent()&&!src);
 $('#windowInfo').hidden=src;
 
 $('#windowInfo').innerHTML=monthly()?'<span>1–'+reportEnd()+' '+date(f.period)+' · Report dates · May include updates and allegations</span><button class="link" data-latest>Latest reports</button>':recent()?'<span>'+date(rolling[0]+'-01')+' – '+date(RADAR.asOf)+' · Report dates · Coverage varies by month' + '</span><button class="link" data-alltime>All years</button>':'<span>Case timeline · Incident month or disclosure month where unavailable</span><button class="link" data-latest>Latest reports</button>';
 const filters=Object.keys(f).filter(k=>f[k]&&!(k==='period'&&recent()));
 $('#active').innerHTML=src||!filters.length?'':filters.map(k=>`<button data-remove="${k}">${e(k==='quarter'?(recent()?monthLabel(+f[k]-1):'Q'+f[k]):k==='country'?(orgMode()?'Organisation · ':'Incident · ')+markets[f[k]]:k==='only'?'Saved only':k==='query'?'Search · '+f[k]:f[k])}${ico('close',14)}</button>`).join('')+'<button class="link" data-reset>Clear all</button>';
 $('#filters').classList.toggle('on',!!(f.sector||f.type||f.source||f.listing||f.chain||f.exposure));
 if(src){renderSources();return}
 if(view==='overview'){metrics(rs);map(rs);trend(f.quarter?filtered(true):rs);sectorBars(rs)}
 table(rs);
}
function metrics(rs){
 const financial=r=>r.types.some(t=>finance.test(t)),n=rs.filter(financial).length,added=rs.filter(automatic).length+' published automatically';
 const cards=[
 ['shield','Tracked incidents',rs.length,added,'#ff893e'],
 ['db','Exposed accounts',rs.some(r=>r.accounts)?short(sum(rs)):'—',rs.filter(r=>r.accounts).length+(rs.filter(r=>r.accounts).length===1?' case · ':' cases · ')+hibp,'#52b3ff'],
 ['card','Financial data',n,rs.length?Math.round(n/rs.length*100)+'% of tracked incidents':'No matching cases','#b097ff']];
 if(recent()){
  const byStatus=status=>rs.filter(r=>r.exposure===status).length;
  cards[0][1]='Breach incidents';
  if(monthly())cards[0][1]='Incidents tracked';
  cards[1]=['book','Reported exposure',byStatus('Reported'),byStatus('Potential')+' potential · '+byStatus('Alleged')+' alleged','#52b3ff'];
  cards[2][3]=rs.filter(financial).filter(r=>r.exposure==='Potential').length+' potential · '+rs.filter(financial).filter(r=>r.exposure==='Reported').length+' reported';
 }
 const orgs=uniqueOrgs(rs);

 cards.splice(1,0,['users','Affected organisations',orgs.length,'Browse '+uniq(orgs.map(m=>m.country)).length+' EU markets ↗','#43d4bd']);
 $('#metrics').innerHTML=cards.map(([icon,title,val,desc,color],i)=>`<article class="card kpi" style="--accent:${color}"><div class="k-title"><i>${ico(icon,18)}</i>${title}</div>${i===1?'<button id="directory" aria-label="Browse affected organisations" class="quick"></button>':i===3?'<button class="quick" aria-label="Filter financial data" title="Filter financial data" data-quick="Financial data"></button>':''}<div class="stat"><strong>${val}</strong></div><div class="secondary">${desc}</div></article>`).join('');
}
const empty=(msg='No matching incidents')=>`<div class="empty">${ico('search',24)}<b>${msg}</b><button class="link" data-reset>Clear filters</button></div>`;
const ranks=(rs,prop,keys)=>keys.map(k=>[k,count(rs,prop,k)]).filter(a=>a[1]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
function switches(key,value){$$(`[data-${key}]`).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===value)))}
function map(rs){
 switches('display',display);
 switches('geo',geography);
 const units=orgMode()?uniqueOrgs(rs):rs;
 const term=orgMode()?'organisation':'incident';
 const body=$('#mapBody'),list=ranks(units,'country',Object.keys(markets));
 $('#marketCount').textContent=list.length+' / 27 markets';
 $('#map').classList.toggle('companies',orgMode());
 if(display==='list'){
 body.innerHTML='<div class="marketlist">'+(list.map(([c,n])=>`<button data-country="${c}"><span>${flag(c)} ${markets[c]}</span><b>${n} ${term}${n===1?'':'s'}</b></button>`).join('')||empty())+'</div>';return}
 const markers=list.map(([c,n])=>{
 const [,title,x,y]=MARKETS.find(m=>m[0]===c);
 const r=10+Math.sqrt(n)*4.8, msg=title+' · '+n+' '+term+(n===1?'':'s');
 return `<button class="marker ${n>=6?'large':''} c${c}" style="left:${x}%;top:${y}%;--size:${r.toFixed(1)}px" data-country="${c}" data-tip="${msg}" aria-label="${msg}"><i></i><span>${title}</span></button>`
 }).join('');
 body.innerHTML=`<div class="viewport"><div class="geo"><img alt="" src="europe.webp" draggable="false"><span class="ocean">NORTH ATLANTIC</span><span class="ocean med">MEDITERRANEAN SEA</span>${markers}</div></div>
 <div class="zoom"><button data-zoom="1" title="Zoom in" aria-label="Zoom in">${ico('plus')}</button><button data-zoom="-1" title="Zoom out" aria-label="Zoom out">${ico('minus')}</button><button data-zoom="0" title="Reset map" aria-label="Reset map">${ico('reset',16)}</button></div>
 <div class="mapLegend"><span>${orgMode()?'Organisations':'Incidents'}</span><i></i><i></i><i></i> Fewer to more</div><small class="credit">Natural Earth</small>${units.length?'':empty(orgMode()?'No mapped organisations':'No matching incidents')}`;
 position();
 const vp=$('.viewport');let drag=null,moved=false;
 vp.onpointerdown=ev=>{if(zoom>1){drag=[ev.clientX-panX,ev.clientY-panY];moved=false}};
 vp.onpointermove=ev=>{
 if(!drag)return;
 const x=ev.clientX-drag[0],y=ev.clientY-drag[1];
 if(Math.hypot(x-panX,y-panY)>4||moved){moved=true;vp.setPointerCapture(ev.pointerId);panX=x;panY=y;position();hideTip()}
 };
 vp.onpointercancel=vp.onpointerup=()=>{drag=null};
 vp.addEventListener('click',ev=>{if(moved){ev.stopPropagation();moved=false}},true);
}
function position(){
 const geo=$('.geo');if(!geo)return;
 const vp=geo.parentElement,w=vp.clientWidth,h=vp.clientHeight;
 let width=Math.min(w*1.35,Math.max(w*1.02,h*1.8))*zoom;
 if(w<540)width=Math.max(w*1.46,Math.min(w*1.8,h*1.7))*zoom;
 const southeast=!!geo.querySelector('.cCY');
 if(southeast)width=Math.min(width,w*1.44*zoom);
 let height=Math.max(width*.6,h*1.02*zoom);
 if(southeast)height=Math.min(height,h*1.065*zoom);
 const edge=(x,max)=>Math.max(-max,Math.min(max,x));
 if(zoom===1)panX=panY=0;
 const x=edge(panX+width*(southeast?0:.054),(width-w)/2),y=edge(panY-height*(southeast ? .03 : .007),(height-h)/2);
 panX=x-width*(southeast?0:.054);panY=y+height*(southeast ? .03 : .007);
 Object.assign(geo.style,{width:width+'px',height:height+'px',left:(w-width)/2+x+'px',top:(h-height)/2+y+'px'});
 vp.classList.toggle('pannable',zoom>1);
 geo.classList.toggle('compact',width<690);
 // Keep every country selectable, omitting labels that would overlap a marker or another label.
 const dots=[...geo.querySelectorAll('.marker i')].map(el=>el.getBoundingClientRect());
 const labels=[...geo.querySelectorAll('.marker span')].map(el=>[el,el.getBoundingClientRect()]);
 const reserved=[...vp.parentElement.querySelectorAll('.zoom,.credit,.mapLegend')].map(el=>el.getBoundingClientRect());
 const bounds=vp.getBoundingClientRect();
 const overlaps=(a,b)=>a.left<b.right+2 && a.right+2>b.left && a.top<b.bottom+1 && a.bottom+1>b.top;
 labels.forEach(([el,box],i)=>{
  const hide=!box.width||box.left<bounds.left||box.right>bounds.right||box.top<bounds.top||box.bottom>bounds.bottom||dots.some((d,j)=>i!==j&&overlaps(box,d))||reserved.some(d=>overlaps(box,d));
  el.style.visibility=hide?'hidden':'visible';
  if(!hide)reserved.push(box);
 });
 $('[data-zoom="1"]').disabled=zoom>=3;
 $('[data-zoom="-1"]').disabled=zoom<=1;
}
new ResizeObserver(position).observe($('#mapBody'));
function trend(rs){
 switches('measure',measure);
 const cash=recent()&&measure==='accounts';
 $('[data-measure="accounts"]').textContent=recent()?'Financial':'Accounts';
 $('[data-measure="cases"]').textContent=recent()?'All':'Incidents';
 const accounts=!recent()&&measure==='accounts',ys=recent()?buckets().map((m,i)=>monthLabel(i)):f.period?['Q1','Q2','Q3','Q4']:years;
 const known=rs.filter(r=>recent()||!f.period||r.date.length>=7);
 const values=ys.map((y,i)=>{
 const sub=known.filter(r=>recent()?reportBucket(r)===i&&(!cash||r.types.some(t=>finance.test(t))):f.period?Math.floor((Number(r.date.slice(5,7))-1)/3)===i:r.date.startsWith(y));
 return accounts?(sub.some(r=>r.accounts)?sum(sub):null):sub.length;
 });
 $('#trendTitle').textContent=monthly()?'Reports by week · '+date(f.period):recent()?'Reports by month':accounts?'Account trend':'Incident trend';
 const since=!recent()?-1:monthly()?(f.period===MONITORED.slice(0,7)?Math.floor((+MONITORED.slice(8)-1)/7):-1):rolling.indexOf(MONITORED.slice(0,7));
 const noted=since>=0&&known.length>0;
 $('#trendNote').hidden=!noted;
 $('#trendNote').textContent=noted?'Shaded: hourly monitoring began on 19 Dec and finds more cases.'+(!monthly()&&rolling.includes('2026-07')?' July was also researched in depth.':'')+' A rise is not evidence of more breaches.':'';
 const box=$('#trend'),max=Math.max(...values);
 if(!known.length||accounts&&!max){box.innerHTML='<div class="empty">'+(rs.length?'No comparable '+(accounts?'account counts':'dates'):'No matching incidents')+'</div>';return}
 const step=Math.max(1,Math.ceil(max/4)),scale=accounts?Math.ceil(step/(10**Math.floor(Math.log10(step))))*10**Math.floor(Math.log10(step)):step;
 const w=480,h=128,x=i=>ys.length===1?w/2:w*i/(ys.length-1),y=v=>h-v/(4*scale)*h;
 let path='',area='';
 values.forEach((v,i)=>{
 if(v===null)return;
 let move=i===0||values[i-1]===null;
 let seg=(move?'M':'L')+x(i)+' '+y(v);
 path+=seg;
 area+=move?'M'+x(i)+' 128 L'+x(i)+' '+y(v):seg;
 if(values[i+1]==null)area+='L'+x(i)+' 128Z';
 });
 box.innerHTML=`<div class="plot">
 ${noted?`<div class="monitored" style="left:${since?x(since-.5)/w*100:0}%"></div>`:''}
 ${[0,1,2,3,4].map(t=>`<div class="grid" style="bottom:${t*25}%"><span>${short(t*scale)}</span></div>`).join('')}
 <svg width="100%" height="100%" viewBox="0 0 480 128" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".35"/><stop offset="1" stop-color="currentColor" stop-opacity=".015"/></linearGradient></defs><path d="${area}" fill="url(#area)"/><path d="${path}" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" vector-effect="non-scaling-stroke" fill="none"/></svg>
 ${values.map((v,i)=>{
 const label=ys[i]+' · '+(v==null?'No account count':fmt(v)+(accounts?' accounts':v===1?' incident':' incidents'));
 return `<button class="point" style="left:${x(i)/w*100}%;--top:${y(v)/h*100}%" aria-label="${label}" data-tip="${label}" ${f.period?'data-quarter="'+(i+1)+'"':'data-year="'+ys[i]+'"'}>${v===null?'':'<i></i>'}<span>${ys[i]}</span></button>`}).join('')}</div>
 ${known.length<rs.length?'<small class="dateWarning">Year-only cases excluded ('+(rs.length-known.length)+')</small>':''}`;
 box.classList.toggle('blue',accounts||cash);
}
function bars(rs,limit=99){
 const items=ranks(rs,'sector',sectors);
 return items.slice(0,limit).map(([k,n],i)=>`<button class="rank" data-sector="${e(k)}" style="--accent:${['#569fff','#a38bfc','#31cbb9','#f6aa59','#e37fab'][i%5]}">${ico(sectorIcon(k),16)}<span>${e(k)}</span><i><em style="width:${100*n/items[0][1]}%"></em></i><b>${n}</b></button>`).join('')||'<div class="empty">No matching sectors</div>';
}
function sectorBars(rs){$('#sectors').innerHTML=bars(rs,5);$('#sectorsBtn').disabled=!rs.length}
function flag(c){return `<span class="flag" aria-hidden="true">${[...c].map(z=>String.fromCodePoint(127397+z.charCodeAt(0))).join('')}</span>`}
function mark(r){
 const on=saved.has(r.id);
 return `<button class="mark" data-save="${r.id}" aria-pressed="${on}" aria-label="Save ${e(r.title)}" title="${on?'Remove from saved':'Save incident'}">${ico('bookmark',18)}</button>`;
}
function sorted(rs){
 return [...rs].sort((a,b)=>{
 const av=a[sort],bv=b[sort];if(av==null||bv==null)return (av==null)-(bv==null);
 const cmp=sort==='accounts'?av-bv:sort==='country'?markets[av].localeCompare(markets[bv]):av.localeCompare(bv);
 return dir*cmp||b.sources[0][1].localeCompare(a.sources[0][1])||a.title.localeCompare(b.title)
 });
}
function table(rs){
 const overview=view==='overview',limit=overview?6:15;
 const cols=[['title','Organisation'],['country','Case country'],['sector','Sector'],...(recent()?[['report','Reported'],['exposure','Exposure']]:[['date','Case date'],['accounts','HIBP accounts']])];
 const n=rs.length,pages=Math.ceil(n/limit);
 if(page>=pages)page=0;
 const start=page*limit;
 $('#feedTitle').textContent=overview?(recent()?'Latest disclosures':'Incident feed'):f.only?'Saved incidents':recent()?'Disclosure register':'All incidents';
 $('#more').hidden=!overview;$('#total').textContent=fmt(n);
 $('#rows').innerHTML=!n?empty(f.only&&!saved.size?'Use the bookmark icon to save an incident':'No matching incidents'):`<div class="tablehead">${cols.map(([key,label])=>`<button data-sort="${key}" aria-label="Sort by ${label}">${label}${key===sort?ico('down',14):''}</button>`).join('')}<span>Exposed data</span></div>`+sorted(rs).slice(start,start+limit).map(r=>{
 const kinds=Object.entries(groups).filter(([,re])=>r.types.some(t=>re.test(t))).map(([k])=>({'Financial data':'Financial','Identity documents & IDs':'Identity','Account credentials':'Credentials','Contact details':'Contact','Dates of birth':'Birth date','Health & insurance':'Health'}[k]));
 return `<div class="trow"><button class="case" data-case="${r.id}"><span class="org">${e(r.title)}${feedBadge(r)}${recent()?'<small>'+e(basis(r))+'</small>':(r.exposure==='Alleged'||disputed.includes(r.id))?'<small>Attribution alleged</small>':r.exposure==='Potential'?'<small>Potential exposure</small>':''}${autoTag(r)}</span>
 <span class="country">${flag(r.country)}${markets[r.country]}</span><span class="sector">${e(r.sector)}</span><span class="when">${recent()?date(r.report).replace(/ [0-9]{4}$/,''):date(r.date)}</span><strong class="accounts">${recent()?'<span class="status '+r.exposure+'">'+r.exposure+'</span>':r.accounts?fmt(r.accounts):'—'}</strong>
 <span class="tags">${(kinds.length?kinds:['Other']).slice(0,2).map(t=>`<small class="tag ${t.split(' ')[0]}">${t}</small>`).join('')}${kinds.length>2?'<small>+'+(kinds.length-2)+'</small>':''}</span></button>${mark(r)}</div>`
 }).join('');
 const caret=$('[data-sort] svg');if(caret&&dir===1)caret.style.transform='rotate(180deg)';
 $('#paging').innerHTML=n?`<span>${start+1}–${Math.min(n,start+limit)} of ${n} ${n===1?'incident':'incidents'}</span>${overview?'<a class="link" href="#incidents">Open explorer</a>':`<div class="inline"><button class="outline" data-page="-1" ${page?'':'disabled'}>Previous</button><button class="outline" data-page="1" ${page+1<pages?'':'disabled'}>Next</button></div>`}`:'';
}
const activity=RADAR.activity;
function confidence(r){
 if(disputed.includes(r.id)||r.exposure==='Alleged')return 'Limited · attribution disputed';
 if(r.exposure==='Potential')return 'Moderate · exposure uncertain';
 if(r.accounts)return 'High · HIBP verified';
 if(['Public authority','Organisation notice'].includes(r.evidence))return 'High · primary source';
 return 'Moderate · '+sourceType(r).toLowerCase();
}
function latestChanges(){
 const byId=new Map();
 for(const [stamp,kind,id] of activity.events){
  const age=Date.now()-Date.parse(stamp);
  if(age<0||age>=86400000)continue;
  const r=all.find(x=>x.id===id);
  if(r&&byId.get(id)?.kind!=='new')byId.set(id,{r,kind,stamp});
 }
 return [...byId.values()].reverse();
}
const vienna=stamp=>new Date(stamp).toLocaleString('en-GB',{timeZone:'Europe/Vienna',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function newLinks(){
 return all.flatMap(r=>parties(r).filter(linkedToday).map(m=>({r,m})));
}
function activityBar(){
 if(!activity)return;
 const root=$('#activity'),late=!activity.last||Date.now()-Date.parse(activity.last)>7200000;
 const changes=latestChanges(),added=changes.filter(x=>x.kind==='new').length;
 if(root.contains(document.activeElement))return;
 const run=collections(-Infinity)[0],fresh=run&&Date.parse(run.stamp)===Date.parse(activity.last)?run.cases.filter(x=>x.kind==='new').length:0;
 root.hidden=view==='sources';
 root.innerHTML=`<div class="pulseInfo ${late?'delayed':''}"><i></i>${activity.last?`<button id="lastCollection">${late?'Delayed · ':''}Last collection ${vienna(activity.last)} Vienna <b>${fresh} new</b></button>`:'<strong>No successful poll</strong>'}
 <span>${activity.scanned} checked this run · ${activity.healthy}/${activity.total} healthy</span></div>
 <button id="recentChanges">What’s new · 24h <b>${added} new</b><em>${changes.length-added} updated</em> ${newLinks().length?'<span class="linkTotal">+'+newLinks().length+' org links</span>':''} ${ico('list',14)}</button>`;
 $('#recentChanges').onclick=()=>{span='day';showUpdates()};
 if(activity.last)$('#lastCollection').onclick=()=>{span='last';showUpdates()};
}
// Changes grouped by the collection that published them, latest first.
function collections(since){
 const runs=new Map();
 for(const [stamp,kind,id] of activity.events){
  const r=all.find(x=>x.id===id);
  if(!r||Date.parse(stamp)<since)continue;
  if(!runs.has(stamp))runs.set(stamp,new Map());
  const cases=runs.get(stamp);
  if(cases.get(id)?.kind!=='new')cases.set(id,{r,kind});
 }
 return [...runs].map(([stamp,cases])=>({stamp,cases:[...cases.values()]})).sort((x,y)=>Date.parse(y.stamp)-Date.parse(x.stamp));
}
function collectionRow({r,kind},stamp){
 const linked=parties(r).filter(m=>m.linked===stamp&&normal(m.name)!==normal(r.title)).map(m=>m.name);
 const orgs=linked.length?'<small class="linkTotal">Organisations added · '+e(linked.slice(0,3).join(', '))+(linked.length>3?' +'+(linked.length-3)+' more':'')+'</small>':'';
 return `<button class="updateRow" data-case="${r.id}"><span>${flag(r.country)} ${e(r.title)}<small>${r.exposure?e(r.exposure)+' · ':''}${r.report?'Report dated '+date(r.report):'Case '+date(r.date)}</small>${orgs}</span><small class="change ${kind}">${kind==='new'?'New':'Updated'}</small></button>`;
}
let span='last';
function showUpdates(){
 const runs=collections(span==='day'?Date.now()-86400000:-Infinity);
 const shown=span==='last'?runs.slice(0,1):runs;
 const quiet=span==='last'&&activity.last&&Date.parse(activity.last)!==Date.parse(runs[0]?.stamp);
 dialog('Recent collections',`<div class="switch spans" role="group" aria-label="Collections to show">${[['last','Last collection'],['day','24 hours'],['week','7 days']].map(([k,t])=>`<button data-span="${k}" aria-pressed="${k===span}">${t}</button>`).join('')}</div>
 ${quiet?'<p>The last collection on '+vienna(activity.last)+' changed nothing.'+(runs.length?' This is the latest one that did.':'')+'</p>':''}
 ${shown.map(({stamp,cases},i)=>{
  const added=cases.filter(x=>x.kind==='new').length;
  return `<details class="companyPanel" ${i?'':'open'}><summary>${vienna(stamp)}<b>${added} new</b>${cases.length>added?'<b class="updated">'+(cases.length-added)+' updated</b>':''}</summary>${[...cases].sort((x,y)=>(x.kind==='updated')-(y.kind==='updated')||(y.r.report||'').localeCompare(x.r.report||'')||x.r.title.localeCompare(y.r.title)).map(x=>collectionRow(x,stamp)).join('')}</details>`;
 }).join('')||(quiet?'':'<p>No changes in this period.</p>')}
 <p class="secondary">Vienna time, all countries. New means new on this dashboard, so a case can have an earlier report date. Collections without changes are not listed. History covers seven days.</p>`);
}
if(activity){
 setInterval(activityBar,60000);
 // Check only our static public dataset. Keep in-progress work intact.
 async function checkRelease(){
  if(document.hidden||modal.open)return;
  try{
   const url='incidents.js?v='+Math.floor(Date.now()/300000);
   const body=await (await fetch(url,{cache:'no-store'})).text();
   if(!body.startsWith('window.RADAR = '))return;
   const next=JSON.parse(body.slice(15).trim().replace(/;$/,''));
   if(Date.parse(next.activity?.checked)>Date.parse(activity.checked)){
    if(view==='overview'&&!modal.open&&!window.scrollY&&JSON.stringify(f)===JSON.stringify({...defaults,period:'reports'})&&!document.activeElement.matches('input,select,button'))location.reload();
    else {const b=$('#loadChanges');b.hidden=false;b.onclick=()=>location.reload()}
   }
  }catch{}
 }
 setInterval(checkRelease,300000);
}

function renderSources(){
 const nr=all.filter(r=>r.accounts).length;
 $('#sources').innerHTML=`<section class="sourceCards"><article class="card"><h2>${ico('db')} Catalogue · ${nr} cases</h2><p>${hibp} supplies incident dates, account counts and exposed data classes. Classification and country assignments by BreachRadar.</p>${ext('https://haveibeenpwned.com/API/v3','API documentation')} · ${ext('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}</article>
 <article class="card"><h2>${ico('book')} Additional evidence · ${all.length-nr} cases</h2><p>Regulator findings, public notices, breach registers, news reports and company statements. These cases have separate scale estimates.</p><button class="link" id="evidence">Browse these cases</button></article>
 <article class="card"><h2>${ico('globe')} Regulatory statistics</h2><p>Notification datasets can include unnamed organisations and delayed reporting. They are excluded from the incident total.</p>${ext('https://www.data.gouv.fr/datasets/notifications-a-la-cnil-de-violations-de-donnees-a-caractere-personnel','CNIL open data')} · ${ext('https://ciras.enisa.europa.eu/ciras-visual','ENISA CIRAS')}</article></section>
 <div class="card directory"><h2>EU authority directory</h2><p>Reference links from the ${ext('https://www.edpb.europa.eu/about-edpb/about-edpb/members_en','European Data Protection Board')}. Counts show our full sample for each country, irrespective of source.</p>
 <div class="directoryGrid">${MARKETS.map(([c,title,x,y,host,authority])=>{let n=count(all,'country',c);return `<div><span>${flag(c)} ${title}</span>${ext('https://'+host+'/',authority)}${n?`<button class="link" data-browse="${c}">${n} ${n===1?'case':'cases'}</button>`:'<small>No sample</small>'}</div>`}).join('')}</div></div>`;
}
function dialog(title,content,cls=''){
 hideTip();
 if(!modal.open)lastFocused=document.activeElement;
 modal.className=cls;
 modal.innerHTML=`<div class="modalhead"><h2 id="modalTitle">${e(title)}</h2><button aria-label="Close" data-close>${ico('close',22)}</button></div><div class="inside">${content}</div>`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;document.body.classList.add('locked')
}
modal.onclose=()=>{document.body.classList.remove('locked');if(lastFocused?.isConnected&&document.activeElement===document.body)lastFocused.focus({preventScroll:true})};
modal.onclick=ev=>{if(ev.target===modal&&ev.clientX<modal.getBoundingClientRect().left)modal.close()};
function detail(r,highlight){
 const has=!!r.accounts;
 const guidance=[];
 if(r.types.some(t=>finance.test(t)))guidance.push('Check payment changes through a trusted channel and review unusual transactions.');
 if(r.types.some(t=>groups['Account credentials'].test(t)))guidance.push('Check for password reuse and strengthen account recovery controls.');
 if(r.types.some(t=>/birth|social security|government|passport|tax identifiers|licenses/i.test(t)))guidance.push('Avoid relying on static identity details alone when verifying a customer.');
 if(!guidance.length)guidance.push('Verify unexpected messages independently before responding to requests for personal information.');
 dialog(r.title,`<div class="detailHeading"><span>${flag(r.country)} ${markets[r.country]} · ${e(r.sector)}${autoTag(r)}</span>${mark(r)}</div>
 ${r.report?'<div class="reported"><span class="status '+r.exposure+'">'+r.exposure+'</span> Report date · '+date(r.report)+'</div>':''}
 <div class="detailData"><div><small>Case period</small><b>${date(r.date)}</b></div><div><small>${has?'HIBP accounts':'Reported scale'}</small><b>${has?fmt(r.accounts):e(r.scale)}</b></div></div>
 ${(r.exposure==='Alleged'||disputed.includes(r.id))?'<p class="warning">Attribution to the named organisation is alleged.</p>':''}
  ${r.exposure==='Potential'?'<p class="warning">Potential exposure. The notice does not establish that the listed information was taken.</p>':''}
 <p>${e(r.note||'This entry is based on the public HIBP catalogue. The listed data types describe the incident as a whole. Individual accounts may have different exposures.')}</p>
 ${organisationBlock(r,highlight)}
 <h3>Reported data categories</h3>${parties(r).length>1?'<p class="secondary">Across the incident. Exposure varies by organisation.</p>':''}<div class="chips">${r.types.map(t=>'<span>'+e(t)+'</span>').join('')}</div>
 <div class="guidance"><h3>${ico('shield')} Fraud prevention review</h3><p>${guidance.join(' ')}</p><small>Rule-based guidance. No downstream fraud has been inferred.</small></div>
 <h3>Evidence confidence</h3><p>${e(confidence(r))}. Based on ${publishers(r)===1?'one source':publishers(r)+' sources'}. ${automatic(r)?'Published by fixed rules without review. ':''}Confidence describes the available evidence. Individual exposure may vary.</p>
 ${activity?'<button class="link" id="changesBack">Recent collections</button>':''}
 <h3>Source history</h3>${r.sources.map(([name,d,url])=>`<div class="evidence">${ext(url,name)}<span>${date(d)}</span></div>`).join('')}
 <p class="secondary">${has?'The Have I Been Pwned date indicates catalogue inclusion. It may differ from the incident or disclosure date. The count is specific to the catalogue.':'Dates refer to notices or reporting. The case month may be a disclosure proxy. This case is excluded from HIBP account totals.'}</p>`)
}
function method(){
 dialog('Methodology',`<p>Snapshot as of ${date(RADAR.asOf)}. This is a selected history of publicly documented incidents associated with the EU. It cannot measure national breach rates or the probability of fraud.</p>
 <h3>Latest reports</h3><p>Six calendar months including the current snapshot month. Select an individual report month for a weekly breakdown starting on the first. July 2026 includes a retrospective review of notices, investigations, and regulatory findings. Records describe public reporting and may concern earlier events. Older cases remain in All years. This view uses a dated notice, public report or catalogue entry for each case. The selected date need not be the first public mention. Previous intrusions disclosed in this period qualify. Later catalogue additions for already public older cases are excluded. July and December received more extensive research. France has particularly detailed July coverage. Use the exposure filter to separate allegations from reported exposure. The current month can be partial. The monthly figures describe this collection only. The absence of a country means no case in this selection was assigned to it.</p>
 <p><b>Reported</b> means a source describes access, disclosure or copying. The exact fields and scale may remain uncertain. <b>Potential</b> means the source qualifies exposure. <b>Alleged</b> means attribution remains in doubt. Financial and identity filters include potential categories. Use Filters to limit by status.</p>
 <h3>How organisations are counted</h3><p>We count a named organisation, brand, public body or service once per selection, including potential exposures. Named national online shops may count separately within one group incident. A shared supplier is listed separately. Unnamed parties, disputed attribution and outages alone do not count. A single incident can involve several organisations. One organisation can appear in several incidents. This is a minimum documented count, not a census of legal entities.</p><p>Incidents use one country each. Organisations use one documented market or reporting entity per name. Neither identifies where victims live. In Organisations mode, country filters use the organisation market. Sector, data types and exposure filters still describe the incident. A company search narrows the organisation count to matching names when the case itself does not match.</p>
 <h3>What counts as one incident?</h3><p>One case per event or grouped public notice. Follow-up findings stay with their original case. A record is anchored to one EU market or reporting entity. For example, ARTE is assigned to France once. Markers represent countries, not incident locations or victim residences.</p>
 <h3>Accounts and people</h3><p>Exposed accounts sums the PwnCount field from ${hibp}, with no deduplication between incidents. One person may have multiple accounts. Other source estimates are shown only in the case details. A dash means no comparable account count.</p>
 <h3>Financial data</h3><p>Counts cases listing bank account or card information, payment histories, invoices, income or tax records. This does not imply a financial loss. Filters can overlap. A sector is assigned to the organisation, not its customers.</p>
 <h3>Dates and trends</h3><p>The archive uses the catalogue breach date, which can be approximate. Additional cases use the reported incident period or a disclosure or notification month when specified. Year-only cases are excluded from quarterly charts. The report chart uses seven-day groups within one report month and months for the rolling window. Its shaded area starts with the period in which hourly monitoring began, on 19 December 2026. More cases are found since then, so earlier and later periods are not comparable. Years with no sample do not establish an absence of breaches.</p>
 <h3>Sources and checks</h3><p>Catalogue entries must be marked verified by HIBP. Attribution may still be disputed. Public authority and issuer records are reviewed separately. No anonymous notification totals are added. Only public metadata is shown. Recent verified, non-sensitive HIBP entries with EU country domains may be added automatically. The domain determines their market. Cases can also be added automatically from structured breach registers, from two or more publishers naming the same organisation, or from a specialist publisher. They carry an Automatic tag, and Filters can show or hide them. The other cases were selected in a review, in some instances from headlines alone. Automatic cases rest on register fields and headlines, so sector, data fields and scale may be incomplete. Unconfirmed claims, conflicting reports and unclear markets are held back. The activity panel counts dashboard changes across all markets during the preceding 24 hours. Recent collections lists the changes of each collection for seven days. Health reflects the most recent result per endpoint.</p>
 <h3>Credits</h3><p>Adapted from ${hibp} under ${ext('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')}. Filtering, labels, summaries and grouping are ours. Map from ${ext('https://www.naturalearthdata.com/','Natural Earth')}. Typography by ${ext('Inter-LICENSE.txt','Inter')}.</p>`)
}
function filterDrawer(){
 const c=(k,label,keys,none)=>`<label class="field">${label}<span class="select"><select name="${k}">${options(keys.map(x=>[x,x]),none,f[k])}</select></span></label>`;
 dialog('Filter incidents',`<form id="apply">${recent()?c('exposure','Exposure status',['Reported','Potential','Alleged'],'All statuses'):''}${c('chain','Organisation links',['Supply chain','Multiple organisations'],'All incidents')}${c('sector','Industry sector',sectors,'All sectors')}${c('type','Exposed data',Object.keys(groups),'All data categories')}${c('source','Evidence type',uniq(all.map(sourceType)),'All sources')}${c('listing','Publication',['Reviewed','Automatic'],'Reviewed and automatic')}<div class="inline"><button type="button" class="outline" data-reset>Clear all</button><button class="primary" type="submit">Apply filters</button></div></form>`);
 $('#apply').onsubmit=ev=>{ev.preventDefault();const p=Object.fromEntries(new FormData(ev.target));modal.close();change(p)}
}
function exportCSV(){
 const records=sorted(filtered());if(!records.length)return;
 const csvCell=x=>{let value=String(x??'');if(/^[=+@\-\t\r]/.test(value))value="'"+value;return '"'+value.replaceAll('"','""')+'"'};
 const rows=[['Case ID','Incident','Country anchor','Sector','Case period','Selected report date','Exposure status','HIBP accounts (not unique people)','Other reported scale','Exposed categories','Evidence','Source history','Notes','Snapshot','Attribution','Provider','Affected organisations (all linked to case)','Organisation evidence','Publication'],
 ...records.map(r=>[r.id,r.title,markets[r.country],r.sector,r.date,r.report,r.exposure||((r.exposure==='Alleged'||disputed.includes(r.id))?'Alleged':''),r.accounts,r.scale,r.types.join(' | '),sourceType(r),r.sources.map(s=>s.join(' ')).join(' | '),r.note,RADAR.asOf,r.accounts?'Adapted from Have I Been Pwned https://haveibeenpwned.com/ CC BY 4.0 https://creativecommons.org/licenses/by/4.0/':'See source history',network(r).provider,parties(r).map(m=>m.name+' ['+m.country+', '+m.status+']').join(' | '),parties(r).map(m=>m.name+' '+m.source).join(' | '),listing(r)])];
 const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='BreachRadar-'+(monthly()?'reports-'+f.period:recent()?'reports-from-'+rolling[0]+'-01'+'-to-'+RADAR.asOf:RADAR.asOf)+'.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
let timer;
function notify(s){clearTimeout(timer);$('#status').textContent=s;$('#status').hidden=false;timer=setTimeout(()=>$('#status').hidden=true,2200)}
function hideTip(){$('#tooltip').hidden=true}
function showTip(el){
 if(!el)return;
 const t=$('#tooltip'),r=el.getBoundingClientRect();
 t.textContent=el.dataset.tip;t.hidden=false;
 t.style.left=Math.max(8,Math.min(innerWidth-t.offsetWidth-8,r.left+(r.width-t.offsetWidth)/2))+'px';t.style.top=Math.max(3,r.top-t.offsetHeight-8)+'px'
}
function expand(){
 const b=$('#map').classList.toggle('expanded');
 document.body.classList.toggle('fullscreen',b);
 $('#enlarge').innerHTML=ico(b?'shrink':'expand');$('#enlarge').title=b?'Exit expanded view':'Expand map';$('#enlarge').setAttribute('aria-label',$('#enlarge').title);
 zoom=1;position();
}
$$('nav a,.brand').forEach(a=>a.onclick=ev=>{
 if(a.hash===location.hash){ev.preventDefault();window.scrollTo(0,0)}
});
function route(){
 if(location.hash==='#latest')focusReports();
 const target=location.hash.slice(1);
 if(monthly(target))focusReports(target);
 if($('.expanded'))expand();hideTip();
 view=['incidents','sources'].includes(location.hash.slice(1))?location.hash.slice(1):'overview';
 page=0;window.scrollTo(0,0);render();
}
function browse(part){sort='date';dir=-1;measure='cases';f={...defaults,...part};if(view==='incidents')route();else location.hash='incidents'}
window.onhashchange=route;
$('#saved').onclick=()=>{if(f.only&&view!=='sources'){change({only:false})}else browse({only:true})};
$('#method').onclick=$('#credits').onclick=method;
$('#filters').onclick=filterDrawer;
$('#search').oninput=ev=>change({query:ev.target.value});
$('#period').onchange=ev=>change({period:ev.target.value});
$('#country').onchange=ev=>change({country:ev.target.value});
$('#export').onclick=exportCSV;
$('#enlarge').onclick=expand;
$('#sectorsBtn').onclick=()=>dialog('All sectors',bars(filtered()));
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!modal.open&&$('.expanded'))expand()});
document.addEventListener('focusin',ev=>showTip(ev.target.closest('[data-tip]')));
document.addEventListener('focusout',hideTip);
document.addEventListener('pointerover',ev=>{if(ev.pointerType!=='touch')showTip(ev.target.closest('[data-tip]'))});
document.addEventListener('pointerout',hideTip);window.addEventListener('scroll',hideTip);
document.addEventListener('click',ev=>{
 const btn=ev.target.closest('button');if(!btn)return;
 const d=btn.dataset;hideTip();
 if(btn.id==='directory')directory();
 if(d.geo){geography=d.geo;change({})}
 if(btn.id==='changesBack')showUpdates();
 if(d.span){span=d.span;showUpdates();modal.querySelector(`[data-span="${span}"]`).focus()}
 if('close' in d)modal.close();
 if('latest' in d)change({...defaults,period:'reports'});
 if('alltime' in d)change(defaults);
 if('reset' in d){if(modal.open)modal.close();reset()}
 if(d.remove)change({[d.remove]:defaults[d.remove]});
 if(d.display){display=d.display;map(filtered())}
 if(d.measure){measure=d.measure;trend(filtered(true))}
 if(d.zoom){zoom=d.zoom==='0'?1:Math.min(3,Math.max(1,zoom+.5*Number(d.zoom)));position()}
 if(d.country){if($('.expanded'))expand();zoom=1;change({country:d.country===f.country?'':d.country})}
 if(d.browse){geography='incidents';browse({country:d.browse})}
 if(d.quarter)change({quarter:f.quarter===d.quarter?'':d.quarter});
 if(d.year)change({period:d.year});
 if(d.quick)change({type:f.type===d.quick?'':d.quick});
 if(d.sector){if(modal.open)modal.close();change({sector:d.sector===f.sector?'':d.sector})}
 if(d.sort){dir=sort===d.sort?-dir:['accounts','date','report'].includes(d.sort)?-1:1;sort=d.sort;page=0;table(filtered())}
 if(d.page){page+=Number(d.page);table(filtered());$('#feed').scrollIntoView({block:'start'})}
 if(d.case){
  const row=all.find(r=>r.id===d.case);
  if(row)detail(row,d.member);
 }
 if(d.save){
 const id=d.save;
 if(saved.has(id))saved.delete(id);else saved.add(id);
 try{localStorage.setItem(storeKey,JSON.stringify([...saved]));notify(saved.has(id)?'Incident saved':'Removed from saved incidents')}catch{notify('Saved for this session only')}
 render();if(modal.open)modal.querySelector('.mark').setAttribute('aria-pressed',String(saved.has(id)));
 }
 if(btn.id==='evidence')dialog('Additional evidence',all.filter(r=>!r.accounts).sort((a,b)=>b.date.localeCompare(a.date)).map(r=>`<button class="evidence" data-case="${r.id}">${e(r.title)}<span>${date(r.date)}</span></button>`).join(''));
});
route();


