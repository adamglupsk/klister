const $=id=>document.getElementById(id);
const colors=['#ff3000','#f000bf','#a238ff','#1bf43c','#d3d3d3','#000000','#ffffff','#ffff00','#00ffff','#0000ff'];
const key='stickyboard-v1';
let notes=[], token='', gist=localStorage.getItem('stickyboard-gist')||'', highest=1, busy=false;
try{notes=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
const single=null;
const mobile=matchMedia('(max-width:600px)');
let activeNote=null;
function mobilePage(){
  let cards=[...document.querySelectorAll('.note')];
  if(!cards.some(c=>c.dataset.id===activeNote))activeNote=cards[0]?.dataset.id||null;
  for(let c of cards)c.classList.toggle('mobile-active',c.dataset.id===activeNote);
  $('prevNote').disabled=cards.length<2;$('nextNote').disabled=cards.length<2;
}
function ink(c){return ['#000000','#0000ff'].includes(c.toLowerCase())?'#ffffff':'#211526'}
function stepNote(delta){
  if(!mobile.matches)return;
  let cards=[...document.querySelectorAll('.note')];if(cards.length<2)return;
  let i=cards.findIndex(c=>c.dataset.id===activeNote);
  activeNote=cards[(Math.max(i,0)+delta+cards.length)%cards.length].dataset.id;mobilePage();
}
const stamp=()=>Date.now();
function save(){localStorage.setItem(key,JSON.stringify(notes));$('status').textContent='Sparat lokalt'}
function change(n){n.updated=Math.max(stamp(),(n.updated||0)+1);save();scheduleSync()}
function create(){let i=notes.filter(n=>!n.deleted).length;let width=innerWidth<600?175:220;let n={id:crypto.randomUUID(),text:'',color:colors[i%colors.length],x:Math.max(8,Math.min(innerWidth-width-8,20+(i*53)%Math.max(30,innerWidth-width-30))),y:85+(i*47)%Math.max(80,innerHeight-280),z:++highest,updated:stamp()};notes.push(n);activeNote=n.id;save();scheduleSync();render();document.querySelector('[data-id="'+n.id+'"] textarea')?.focus()}
function render(){const b=$('board');b.replaceChildren();highest=Math.max(1,...notes.map(n=>n.z||1));let visible=notes.filter(n=>!n.deleted&&(!single||n.id===single));if(single&&!visible.length){b.textContent='Lappen finns inte på den här enheten.';return}
for(const n of visible){let el=document.createElement('article');el.className='note';el.dataset.id=n.id;el.style.setProperty('--ink',ink(n.color));Object.assign(el.style,{left:n.x+'px',top:n.y+'px',zIndex:n.z||1,background:n.color});if(n.w&&!single)el.style.width=n.w+'px';if(n.h&&!single)el.style.height=n.h+'px';
let bar=document.createElement('div');bar.className='bar';bar.innerHTML='<span class="grip">⠿</span><div class="actions"></div>';let actions=bar.querySelector('.actions');
function action(label,title,fn){let btn=document.createElement('button');btn.textContent=label;btn.title=title;btn.setAttribute('aria-label',title);btn.onclick=e=>{e.stopPropagation();fn()};actions.append(btn)}
action('◉','Byt färg',()=>{let old=el.querySelector('.palette');if(old){old.remove();return}let p=document.createElement('div');p.className='palette';for(let c of colors){let s=document.createElement('button');s.style.background=c;s.title=c;s.onclick=()=>{n.color=c;el.style.background=c;el.style.setProperty('--ink',ink(c));p.remove();change(n)};p.append(s)}el.append(p)});

action('×','Ta bort lapp',()=>{n.deleted=true;change(n);render();$('status').textContent='Lapp borttagen · ångra';$('status').style.cursor='pointer';$('status').onclick=()=>{n.deleted=false;change(n);render();$('status').onclick=null}});
let area=document.createElement('textarea');area.value=n.text;area.placeholder='Skriv en anteckning…';area.setAttribute('aria-label','Anteckning');area.oninput=()=>{n.text=area.value;change(n)};
el.append(bar,area);b.append(el);
el.addEventListener('pointerdown',()=>{if(n.z!==highest){n.z=++highest;el.style.zIndex=n.z;change(n)}});
bar.addEventListener('pointerdown',e=>{if(single||mobile.matches||e.target.closest('button'))return; e.preventDefault();bar.setPointerCapture(e.pointerId);let sx=e.clientX,sy=e.clientY,x=n.x,y=n.y;bar.onpointermove=v=>{n.x=Math.max(0,Math.min($('board').clientWidth-50,x+v.clientX-sx));n.y=Math.max(42,y+v.clientY-sy);el.style.left=n.x+'px';el.style.top=n.y+'px'};bar.onpointerup=bar.onpointercancel=()=>{bar.onpointermove=null;change(n)}});
if(!single&&!mobile.matches&&typeof ResizeObserver!=='undefined'){let ro=new ResizeObserver(()=>{let w=el.offsetWidth,h=el.offsetHeight;if(w&&h&&(n.w!==w||n.h!==h)){n.w=w;n.h=h;change(n)}});ro.observe(el)}
}mobilePage();}
// Desktop controls live in the context menu.
let contextMenu=null;
function closeContext(){contextMenu?.remove();contextMenu=null}
function contextItem(menu,label,fn){
  let item=document.createElement('div');item.className='context-item';item.setAttribute('role','menuitem');item.tabIndex=0;item.textContent=label;
  item.onclick=()=>{closeContext();fn()};item.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();item.click()}};
  menu.append(item)
}
$('board').addEventListener('dblclick',e=>{if(!mobile.matches&&e.target===$('board'))create()});
$('board').addEventListener('contextmenu',e=>{
  if(mobile.matches)return;
  if(e.target.closest('textarea') && e.target.selectionStart!==e.target.selectionEnd){return}
  e.preventDefault();closeContext();
  let noteEl=e.target.closest('.note'),n=notes.find(x=>x.id===noteEl?.dataset.id);
  let menu=document.createElement('div');menu.className='context-menu';menu.setAttribute('role','menu');
  if(n){
    for(let [i,c] of colors.entries())contextItem(menu,['Röd','Magenta','Lila','Neongrön','Ljusgrå','Svart','Vit','Gul','Aqua','Blå'][i],()=>{
      n.color=c;noteEl.style.background=c;noteEl.style.setProperty('--ink',ink(c));change(n)
    });
  }else{
    contextItem(menu,'Ny lapp',create);contextItem(menu,'Synka',()=>syncNow(false));
    contextItem(menu,'Inställningar',()=>$('settings').click());
  }
  document.body.append(menu);contextMenu=menu;
  menu.style.left=Math.max(0,Math.min(e.clientX,innerWidth-menu.offsetWidth-8))+'px';
  menu.style.top=Math.max(0,Math.min(e.clientY,innerHeight-menu.offsetHeight-8))+'px';
  menu.firstElementChild?.focus()
});
document.addEventListener('pointerdown',e=>{if(contextMenu&&!contextMenu.contains(e.target))closeContext()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeContext();
  if(!mobile.matches&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='n'){e.preventDefault();create()}
});
$('add').onclick=create;
$('prevNote').onclick=()=>stepNote(-1);
$('nextNote').onclick=()=>stepNote(1);
let touchStart=null;
$('board').addEventListener('touchstart',e=>{if(mobile.matches&&e.touches.length===1){let t=e.touches[0];touchStart=[t.clientX,t.clientY]}},{passive:true});
$('board').addEventListener('touchend',e=>{if(!touchStart||!mobile.matches)return;let t=e.changedTouches[0],dx=t.clientX-touchStart[0],dy=t.clientY-touchStart[1];touchStart=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)stepNote(dx<0?1:-1)},{passive:true});
mobile.addEventListener('change',()=>render());
window.addEventListener('storage',e=>{if(e.key===key){notes=JSON.parse(e.newValue||'[]');render();save()}});
function merge(a,b){let map=new Map();for(let n of [...a,...b]){if(!n||typeof n.id!=='string'||!Number.isFinite(n.updated))continue;let prev=map.get(n.id);if(!prev||n.updated>prev.updated)map.set(n.id,n)}return [...map.values()]}
// Keep the encryption key non-exportable and the token ciphertext in IndexedDB.
function vaultDB(){return new Promise((resolve,reject)=>{
  let r=indexedDB.open('klister-vault',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('vault');
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
})}
async function vaultGet(key){let db=await vaultDB();return new Promise((resolve,reject)=>{
  let tx=db.transaction('vault','readonly'),r=tx.objectStore('vault').get(key);
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);tx.oncomplete=()=>db.close();
})}
async function vaultPut(key,value){let db=await vaultDB();return new Promise((resolve,reject)=>{
  let tx=db.transaction('vault','readwrite'),store=tx.objectStore('vault');
  if(value===undefined)store.delete(key);else store.put(value,key);
  tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>{db.close();reject(tx.error)};
})}
async function rememberToken(value){
  if(!value){await vaultPut('token');await vaultPut('key');return}
  let k=await vaultGet('key');
  if(!k){k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);await vaultPut('key',k)}
  let iv=crypto.getRandomValues(new Uint8Array(12));
  let data=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(value));
  await vaultPut('token',{iv,data});
}
let vaultReady=(async()=>{try{
  let saved=await vaultGet('token'),k=await vaultGet('key');
  if(saved&&k){let raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:saved.iv},k,saved.data);token=new TextDecoder().decode(raw)}
}catch{}})();
$('settings').onclick=async()=>{await vaultReady;$('token').value=token;$('gist').value=gist;$('prefs').showModal()};
$('savePrefs').onclick=async()=>{
  let nextGist=$('gist').value.trim(),nextToken=$('token').value.trim();
  if(nextGist&&!/^[a-f0-9]+$/i.test(nextGist)){$('gist').setCustomValidity('Ange ett giltigt Gist-ID');$('gist').reportValidity();return}
  try{await rememberToken($('remember').checked?nextToken:'')}catch{
    alert('Webbläsaren kunde inte spara token. Avmarkera Kom ihåg och försök igen.');return
  }
  token=nextToken;gist=nextGist;$('gist').setCustomValidity('');
  localStorage.setItem('stickyboard-gist',gist);$('prefs').close();$('status').textContent='Inställningar sparade';if(token&&gist)scheduleSync();
};
$('gist').oninput=()=>$('gist').setCustomValidity('');
async function api(path,method='GET',body){let r=await fetch('https://api.github.com'+path,{method,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});if(!r.ok)throw Error('GitHub svarade '+r.status);return r.json()}
function canonical(list){return JSON.stringify(list.map(n=>Object.fromEntries(Object.entries(n).sort(([a],[b])=>a.localeCompare(b)))).sort((a,b)=>a.id.localeCompare(b.id)))}
async function syncNow(quiet=false){await vaultReady;if(busy)return;if(!token){if(!quiet)$('settings').click();return}if(quiet&&!gist)return;busy=true;$('status').textContent='Synkar…';try{let remote=[];if(gist){let g=await api('/gists/'+gist);let f=g.files['stickyboard.json'];if(!f)throw Error('Gisten saknar stickyboard.json');if(f.truncated)throw Error('Gist-filen är för stor');remote=JSON.parse(f.content);if(!Array.isArray(remote))throw Error('Ogiltig Gist-fil')}let merged=merge(notes,remote);let body={files:{'stickyboard.json':{content:JSON.stringify(merged)}}};if(!gist||canonical(merged)!==canonical(remote)){let result=gist?await api('/gists/'+gist,'PATCH',body):await api('/gists','POST',{...body,description:'Klister',public:false});gist=result.id;localStorage.setItem('stickyboard-gist',gist)}let before=canonical(notes);notes=merge(notes,merged);save();if(before!==canonical(notes)){let active=document.activeElement, id=active?.closest('.note')?.dataset.id, start=active?.selectionStart, end=active?.selectionEnd;render();if(id){let area=[...document.querySelectorAll('.note')].find(el=>el.dataset.id===id)?.querySelector('textarea');if(area){area.focus();area.setSelectionRange(start,end)}}}$('status').textContent='Synkat med GitHub'}catch(e){$('status').textContent='Synk misslyckades: '+e.message}finally{busy=false}}
$('sync').onclick=()=>syncNow(false);
let syncTimeout;
function scheduleSync(){clearTimeout(syncTimeout);syncTimeout=setTimeout(()=>{if(busy){scheduleSync();return}syncNow(true)},2000)}
setInterval(()=>syncNow(true),60000);
window.addEventListener('focus',()=>syncNow(true));
window.addEventListener('online',()=>syncNow(true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncNow(true)});
vaultReady.then(()=>{if(token&&gist)syncNow(true)});
$('export').onclick=()=>{let url=URL.createObjectURL(new Blob([JSON.stringify(notes,null,2)],{type:'application/json'}));let a=document.createElement('a');a.href=url;a.download='stickyboard.json';a.click();URL.revokeObjectURL(url)};
$('import').onchange=async e=>{try{let data=JSON.parse(await e.target.files[0].text());if(!Array.isArray(data))throw Error();notes=merge(notes,data);save();scheduleSync();render();$('status').textContent='Importerat';$('prefs').close()}catch{$('status').textContent='Kunde inte läsa filen'}};
save();render();if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
