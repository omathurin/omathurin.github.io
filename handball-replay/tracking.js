// All motion is precomputed for this clip. The video clock drives every seek and replay.
window.makeTracker=function({numbers,frames,redraw}){
 const $=id=>document.getElementById(id), lang=document.documentElement.lang.slice(0,2).toLowerCase();
 const T={
  en:['Select a player','Unidentified','Goals','7 m','Full match','Clip · est.','Isolate','Tap a player or number to follow them.','Out of view','Possible match','Tracking is approximate. Markers can drift or switch players during overlaps. Names and full-match goals and 7 m conversions come from the team sheets, matched by estimated jersey number. Average speed and distance are estimated from the 3D replay up to the current frame.','Player tracking','Team sheets','Jersey unclear'],
  de:['Spielerin auswählen','Unbekannt','Tore','7 m','Gesamtspiel','Clip · ca.','Nur Auswahl','Zum Verfolgen auf eine Spielerin oder Nummer tippen.','Nicht im Bild','Zuordnung unsicher','Die Markierungen sind Schätzungen. Bei Überschneidungen können sie verrutschen oder die Spielerin wechseln. Namen, Tore und verwandelte Siebenmeter für das gesamte Spiel stammen aus dem Spielbericht. Die Zuordnung beruht auf geschätzten Rückennummern. Durchschnittstempo und Strecke bis zum aktuellen Bild werden aus der 3D-Ansicht geschätzt.','Spielerinnen verfolgen','Spielbericht','Nummer unklar'],
  fr:['Choisir une joueuse','Non identifiée','Buts','7 m','Match entier','Extrait · est.','Isoler','Touchez une joueuse ou son numéro pour la suivre.','Hors champ','Attribution incertaine','Le suivi est approximatif. Les repères peuvent dériver ou changer de joueuse lors des croisements. Les noms, les buts et les jets de 7 m réussis sur le match entier proviennent de la feuille de match, selon les numéros estimés. La vitesse moyenne et la distance sont estimées depuis le début de l’extrait à partir de la reconstitution 3D.','Suivi des joueuses','Feuille de match','Numéro illisible']
 }[lang]||[];
 const red=i=>i>=6&&i<12||i===13;
 const names=['A. Bjelic','F. Freibauer','S. Mathurin','L. Simsek',T[1],'M. Durl','M. Dramac','L. Uvodic','O. Schuch','E. Malkic','S. Jerrahi','E. Rericha','K. Ondracek','A. Lindenthal'];
 const goals=[1,4,3,4,null,2,4,8,10,1,6,1,0,0];
 const nums=numbers.slice(); nums[12]=nums[13]='1?';
 const params=new URLSearchParams(location.search);
 let selected=/^([0-9]|1[0-3])$/.test(params.get('player'))?+params.get('player'):1;
 const info=$('trackinfo'), canvas=$('markers'), ctx=canvas.getContext('2d');
 const source='https://hbat-live.liga.nu/nuScoreLive/#/groups/218565/meetings/90533';
 info.innerHTML='<div class="pick"><select id="who" aria-label="'+T[0]+'"></select><button id="solo" aria-pressed="false">'+T[6]+'</button></div>'+
 '<div class="totals"><div><a target="_blank" rel="noopener noreferrer" href="'+source+'">'+T[4]+'</a><span><b id="goals"></b> '+T[2]+'　<b id="seven"></b> '+T[3]+'</span></div>'+
 '<div><small>'+T[5]+'</small><span><b id="kmh"></b> km/h '+({en:'avg',de:'Ø',fr:'moy.'}[lang])+'　<b id="metres"></b> m</span></div></div>'+
 '<div id="tip"><strong id="trackstatus"></strong><span>'+T[7]+'</span></div>';
 $('tracknote').innerHTML=T[10]+' <a href="'+source+'" target="_blank" rel="noopener noreferrer">'+T[12]+' · nuScore</a>';
 canvas.setAttribute('aria-label',T[11]);
 const picker=$('who');
 for(const [club,list] of [['St. Pölten',[1,0,2,3,5,4,12]],['Atzgersdorf',[7,8,9,10,6,11,13]]]){
  const group=document.createElement('optgroup');group.label=club;
  for(const i of list)group.append(new Option((red(i)?'ATZ':'STP')+'  #'+nums[i]+'  '+names[i],i));
  picker.append(group)
 }
 let solo=params.get('solo')==='1';
 function choose(i){
  selected=i;picker.value=String(i);
  picker.style.borderLeft='5px solid '+(red(i)?'#ff4867':'white');
  $('goals').textContent=goals[i]??'–';
  $('seven').textContent=i===7?'0/1':i===8?'3/3':i===4?'–':'0/0';
  $('solo').setAttribute('aria-pressed',String(solo));
  redraw()
 }
 picker.onchange=()=>choose(+picker.value);
 $('solo').onclick=()=>{solo=!solo;choose(selected)};
 choose(selected);
 const raw=atob(window.footPositions);
 const coords=new Uint16Array(raw.length/2);
 for(let i=0;i<coords.length;i++)coords[i]=raw.charCodeAt(2*i)+256*raw.charCodeAt(2*i+1);
 // Smooth the 25 fps court trajectories over 0.64 s before integrating the distance.
 const speed=new Float32Array(frames.length*14),meters=new Float32Array(speed.length);
 for(let f=0;f<frames.length;f++){
  const a=Math.max(0,f-8),b=Math.min(frames.length-1,f+8);
  for(let i=0;i<14;i++){
   const j=f*14+i,k=i*2;
   speed[j]=Math.min(9,Math.hypot(frames[b][k]-frames[a][k],frames[b][k+1]-frames[a][k+1])*.25/(b-a));
   if(f)meters[j]=meters[j-14]+(speed[j]+speed[j-14])/50
  }
 }
 let targets=[];
 canvas.addEventListener('click',e=>{
  const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
  let idx=-1,best=Infinity;
  for(const p of targets){
   const pin=Math.hypot(p.lx-x,p.ly-y), body=Math.hypot(p.x-x,.65*(y-Math.max(p.y-p.h,Math.min(p.y,y))));
   const d=pin<p.r+3?pin*.1:Math.min(pin,body+3);
   if(d<best&&d<Math.max(p.r+9,p.rx+5)){best=d;idx=p.i}
  }
  if(idx>=0)choose(idx)
 });
 const status=$('trackstatus'),fmt=new Intl.NumberFormat(lang,{maximumFractionDigits:1,minimumFractionDigits:1});
 let lastStatus='';
 function update(t){
  const f=Math.min(2410,Math.floor(t*25+.001)),n=f*14+selected;
  $('kmh').textContent=f>=25?fmt.format(meters[n]*90/f):'–';
  $('metres').textContent=Math.round(meters[n]);
  const W=canvas.clientWidth,H=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2.5);
  if(!W||!H)return;
  const w=Math.round(W*ratio),h=Math.round(H*ratio);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  ctx.setTransform(w/W,0,0,h/H,0,0);
  ctx.clearRect(0,0,W,H);
  const s=Math.min(W/768,H/432),ox=(W-768*s)/2,oy=(H-432*s)/2;
  const radius=Math.max(8,Math.min(16,W*.0165));
  const points=[];
  for(let i=0;i<14;i++){
   if(solo&&i!==selected)continue;
   const k=(Math.floor(f/2)*14+i)*2;
   let u=coords[k],v=coords[k+1];
   if(!v)continue;
   if(f%2&&coords[k+29]){u=(u+coords[k+28])/2;v=(v+coords[k+29])/2}
   const on=i===selected, x=ox+u*s,y=oy+v*s;
   const down=(i===1&&((t>6.8&&t<7.7)||(t>63.65&&t<65)))||(i===5&&t>85&&t<86.6)||(i===6&&t>52.5&&t<55);
   const ht=(21+v*.12)*s*(down?.48:1);
   points.push({i,x,y,h:ht,on,r:radius*(on?1.19:1),rx:Math.max(7,(11+v*.028)*s)*(on?1.29:1),col:red(i)?'#cf123c':'#f6fcff'})
  }
  const msg=[points.some(p=>p.on)?'':T[8],selected===4?T[13]:nums[selected].includes('?')?T[9]:''].filter(Boolean).join(' · ');
  if(msg!==lastStatus){status.textContent=msg;lastStatus=msg}
  points.sort((a,b)=>Number(b.on)-Number(a.on)||a.y-b.y);
  targets=[];
  for(const p of points){
   const {x,y,h,r}=p,base=y-h-r-3;
   // Stagger congested numbers and keep the original score graphic clear.
   let cost=Infinity;
   for(const [dx,dy] of [[0,0],[0,-2.35],[-2.25,-.6],[2.25,-.6],[-2,-2.6],[2,-2.6],[-3.9,0],[3.9,0],[0,-4.65],[-4,-2],[4,-2],[0,2.5]]){
    const lx=Math.max(r+2,Math.min(W-r-2,x+dx*r)),ly=Math.max(r+2,Math.min(H-r-2,base+dy*r));
    let penalty=dx*dx+dy*dy+(dy>0?16:0);
    if(Math.abs(lx-W/2)<W*.119+r&&ly<oy+H*.115+r)penalty+=24;
    for(const q of targets)if(Math.hypot(q.lx-lx,q.ly-ly)<q.r+r+2)penalty+=90;
    for(const q of points)if(q!==p&&Math.abs(q.x-lx)<r+q.h*.18&&ly>q.y-q.h-r&&ly<q.y+r)penalty+=12;
    if(penalty<cost){p.lx=lx;p.ly=ly;cost=penalty}
    if(!cost)break
   }
   targets.push(p)
  }
  ctx.lineJoin='round';
  for(const p of [...targets].reverse()){
   const {x,y,rx,on,col}=p;
   ctx.beginPath();ctx.ellipse(x,y,rx,rx*.33,0,0,Math.PI*2);
   ctx.fillStyle=on?'#c9f96a55':col+'27';ctx.fill();
   ctx.lineWidth=on?5:3.2;ctx.strokeStyle='#051625aa';ctx.stroke();
   ctx.lineWidth=on?3:1.75;ctx.strokeStyle=on?'#d1ff57':col;ctx.stroke()
  }
  for(const p of [...targets].reverse()){
   const {x,y,h,r,lx,ly,on,col,i}=p;
   const edge=on?'#d1ff57':red(i)?'#fff':'#102334';
   ctx.beginPath();ctx.moveTo(x,y-h*.92);ctx.lineTo(lx,ly);
   ctx.lineWidth=2.6;ctx.strokeStyle='#06132299';ctx.stroke();
   ctx.lineWidth=1.3;ctx.strokeStyle=on?edge:'#ffffffdc';ctx.stroke();
   ctx.beginPath();ctx.arc(lx,ly,r,0,Math.PI*2);
   ctx.fillStyle=col;ctx.fill();
   ctx.strokeStyle='#051320bb';ctx.lineWidth=on?5:2.8;ctx.stroke();
   ctx.strokeStyle=edge;ctx.lineWidth=on?3:1.25;ctx.stroke();
   ctx.fillStyle=red(i)?'white':'#0a1c2a';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='800 '+(r*(nums[i].length>2?.9:1.09))+'px system-ui,sans-serif';
   ctx.fillText(nums[i],lx,ly+.4)
  }
 }
 new ResizeObserver(redraw).observe(canvas);
 return {update,query:()=>['track=1','player='+selected,...(solo?['solo=1']:[])],open:params.get('track')==='1'}
};
