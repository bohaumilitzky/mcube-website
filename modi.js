/* Belebt das Display am Würfel. Ohne JavaScript bleibt die Seite vollständig lesbar und umschaltbar. */
{
const $=id=>document.getElementById(id), ring=$('ring'), NS='http://www.w3.org/2000/svg';
const ruhig=matchMedia('(prefers-reduced-motion:reduce)');
const punkt=(r,g)=>{const a=(g-90)*Math.PI/180;return [r*Math.cos(a),r*Math.sin(a)].map(x=>x.toFixed(1)).join(' ')};
const neu=(art,attr)=>{const e=document.createElementNS(NS,art);for(const k in attr)e.setAttribute(k,attr[k]);ring.append(e);return e};
const bogen=(von,bis,r,w,klasse)=>neu('path',{d:`M${punkt(r,von)}A${r} ${r} 0 ${bis-von>180?1:0} 1 ${punkt(r,bis)}`,fill:'none','stroke-width':w,class:klasse});
const zeig=(oben,gross,unten)=>{$('d-oben').textContent=oben;$('d-gross').textContent=gross;$('d-gross').classList.toggle('lang',gross.length>4);$('d-unten').textContent=unten};

const songs=[['Alte Schule',3],['Rotes Licht',3],['Warten auf Regen',4],['Neonherz',3],['Hinterm Deich',4],['Kein Schlaf',3]];
const teile=[['Intro',4],['Strophe',8],['Refrain',8],['Solo',8],['Schluss',4]];
const kreis=['C','G','D','A','E','H','Fis','Des','As','Es','B','F'], moll=['a','e','h','fis','cis','gis','dis','b','f','c','g','d'];
let uhr=0, stand={song:0,teil:1,schlag:0,ton:3};

const modi={
 show:{knopf:'Nächster Song',tu(){stand.song=(stand.song+1)%songs.length},mal(){
  const ges=songs.reduce((s,x)=>s+x[1],0);let g=0;
  songs.forEach((s,i)=>{const w=s[1]/ges*360;bogen(g+5,g+w-5,196,20,i===stand.song?'an':i<stand.song?'nah':'aus');g+=w});
  const rest=songs.slice(stand.song).reduce((s,x)=>s+x[1],0), n=songs[stand.song+1];
  zeig(songs[stand.song][0],rest+' min',n?'im Set, danach '+n[0]:'letzter Song im Set')}},
 session:{knopf:'Nächster Teil',tu(){stand.teil=(stand.teil+1)%teile.length;stand.schlag=0},mal(){
  for(let i=0;i<4;i++)bogen(i*90+7,i*90+83,196,20,i===stand.schlag%4?'an':'aus');
  zeig(teile[stand.teil][0],'118','BPM · Alte Schule · Takt '+(Math.floor(stand.schlag/4)+1))},
  takt(){if(++stand.schlag>=teile[stand.teil][1]*4){stand.schlag=0;stand.teil=(stand.teil+1)%teile.length}}},
 studio:{knopf:'Eine Quinte weiter',tu(){stand.ton=(stand.ton+1)%12},mal(){
  kreis.forEach((k,i)=>{const d=Math.min((i-stand.ton+12)%12,(stand.ton-i+12)%12);
   const p=bogen(i*30-13.4,i*30+13.4,186,50,'taste '+(d===0?'an':d===1?'nah':'aus'));p.onclick=()=>{stand.ton=i;male()};
   const [x,y]=punkt(186,i*30).split(' ');neu('text',{x,y}).textContent=k});
  const t=stand.ton;zeig('Tonart',kreis[t]+'-Dur',`${kreis[(t+11)%12]} · ${kreis[(t+1)%12]} · ${moll[t]}-Moll`)}},
 admin:{knopf:'Jetzt sichern',tu(){const a=ring.querySelector('.an');zeig('Stand','gesichert','gerade eben');if(a&&a.animate&&!ruhig.matches){const l=a.getTotalLength();a.animate([{strokeDasharray:`0 ${l}`},{strokeDasharray:`${l} 0`}],{duration:1100,easing:'ease-out'})}return true},mal(){
  bogen(0,359.9,196,20,'an');zeig('Stand','gesichert','heute, 18:40')}}
};
const jetzt=()=>document.querySelector('[name=modus]:checked').value;
function male(){ring.replaceChildren();modi[jetzt()].mal()}
function stell(){clearInterval(uhr);const m=modi[jetzt()];$('tat').textContent=m.knopf;male();
 if(m.takt&&!ruhig.matches&&!document.hidden&&sichtbar)uhr=setInterval(()=>{m.takt();male()},60000/118)}
let sichtbar=true;
$('tat').onclick=()=>{if(!modi[jetzt()].tu())male()};
document.querySelectorAll('[name=modus]').forEach(r=>r.onchange=()=>{history.replaceState(null,'','#'+r.value);stell();
 const oben=document.querySelector('.buehne').getBoundingClientRect();if(oben.bottom<120)scrollTo({top:0,behavior:ruhig.matches?'auto':'smooth'})});
const ausAdresse=()=>{const r=$('m-'+location.hash.slice(1));if(r){r.checked=true;stell()}};
addEventListener('hashchange',ausAdresse);document.addEventListener('visibilitychange',stell);ruhig.addEventListener('change',stell);
new IntersectionObserver(e=>{sichtbar=e[0].isIntersecting;stell()}).observe(ring.ownerSVGElement);

// Songregal: gleiche Kacheln, je Sortierung andere Zahl im Ring
const regal=$('regal'), quinte={C:0,Am:0,G:1,Em:1,D:2,Hm:2,A:3,'F♯m':3,E:4}, sek=l=>{const [m,s]=l.split(':');return m*60+ +s};
const arten={oft:['Wie oft gespielt',d=>-d.o,d=>[d.o+'×','gespielt',d.o/32]],tempo:['Tempo',d=>+d.b,d=>[d.b,'BPM',(d.b-60)/100]],ton:['Tonart',d=>quinte[d.k],d=>[d.k,'Tonart',(quinte[d.k]+1)/12]],
 lang:['Länge',d=>sek(d.l),d=>[d.l,'Minuten',sek(d.l)/300]],titel:['Titel',d=>d.t,d=>[d.t[0],'',0]],zufall:['Zufall',()=>Math.random(),d=>[d.b,'BPM',(d.b-60)/100]]};
const jeModus={show:'oft',session:'tempo',studio:'ton',admin:'titel'};
function ordne(art,sanft=true){const [,wert,bild]=arten[art], li=[...regal.children], vorher=new Map(li.map(e=>[e,e.getBoundingClientRect()]));
 const w=new Map(li.map(e=>[e,wert(e.dataset)]));
 li.sort((a,b)=>{const x=w.get(a),y=w.get(b);return (typeof x==='string'?x.localeCompare(y,'de'):x-y)||a.dataset.t.localeCompare(b.dataset.t,'de')});regal.append(...li);
 li.forEach(e=>{const [g,k,r]=bild(e.dataset);e.querySelector('b').textContent=g;e.querySelector('i').textContent=k;e.querySelector('.reif').style.setProperty('--w',r);
  if(!sanft||ruhig.matches)return;const v=vorher.get(e),n=e.getBoundingClientRect();if(n.width&&(v.x!==n.x||v.y!==n.y))e.animate([{transform:`translate(${v.x-n.x}px,${v.y-n.y}px)`},{transform:'none'}],{duration:450,easing:'cubic-bezier(.2,.8,.2,1)'})});
 sortier.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.value===art))}
const sortier=$('sortier');for(const a in arten){const b=document.createElement('button');b.type='button';b.value=a;b.textContent=arten[a][0];b.onclick=()=>ordne(a);sortier.append(b)}
sortier.hidden=false;
const passend=()=>ordne(jeModus[jetzt()],false);
document.querySelectorAll('[name=modus]').forEach(r=>r.addEventListener('change',passend));addEventListener('hashchange',passend);

// Setlist-Blatt: ohne JavaScript steht das Ergebnis schon da
const lesen=$('lesen');lesen.classList.remove('fertig');$('lesetun').hidden=false;
$('lies').onclick=()=>{$('lies').textContent=lesen.classList.toggle('fertig')?'Noch einmal':'Blatt einlesen'};

stell();ausAdresse();passend();
}
