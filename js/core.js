/* Núcleo común a las cinco versiones: precios, ficha, carrito simulado y listado con filtros. */
(()=>{
const I=MU.items, $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=p=>p?'$ '+p.toLocaleString('es-UY'):'Consultar';
const by=id=>I.find(p=>p.id===+id);
const CATS=[['mates','Mates'],['bombillas','Bombillas'],['set','Sets'],['termos','Termos'],['materas','Materas'],['posa-mates','Posa mates'],['cuchillos','Cuchillos'],['yerberas','Yerberas'],['accesorios','Accesorios'],['personalizados','Personalizados']];
const catName=p=>(CATS.find(c=>p.c.includes(c[0]))||[,'Accesorios'])[1];
const norm=t=>t.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
/* primero lo disponible con precio */
const rank=p=>(p.s?0:2)+(p.p?0:1);
const list=(cat)=>I.filter(p=>!cat||p.c.includes(cat)).sort((a,b)=>rank(a)-rank(b));
const img=(p,big,eager)=>`<img src="${big?p.big:p.img}" alt="${esc(p.n)}"${eager?'':' loading="lazy"'}${p.cut?' class="cut"':''}>`;
const card=p=>`<button class="card" data-open="${p.id}"><span class="ph">${img(p)}${p.s?'':'<span class="out">Agotado</span>'}</span><span class="nm">${esc(p.n)}</span><span class="pr">${fmt(p.p)}</span></button>`;
let cart=[];try{cart=JSON.parse(localStorage.getItem('mu-boceto')||'[]').filter(l=>by(l.id))}catch(e){}
document.body.insertAdjacentHTML('beforeend','<div class="mu-ov"></div><div class="mu-modal" role="dialog" aria-modal="true" aria-label="Producto"></div><aside class="mu-draw" aria-label="Tu pedido"></aside>');
const ov=$('.mu-ov'),modal=$('.mu-modal'),draw=$('.mu-draw');let back=null,sent=false;
const close=()=>{[ov,modal,draw].forEach(e=>e.classList.remove('on'));document.body.style.overflow='';back&&back.focus&&back.focus()};
const show=e=>{if(!ov.classList.contains('on'))back=document.activeElement;[modal,draw].forEach(x=>x!==e&&x.classList.remove('on'));ov.classList.add('on');e.classList.add('on');document.body.style.overflow='hidden';setTimeout(()=>{const x=$('.mu-x',e);x&&x.focus()},60)};
function open(id){const p=by(id);if(!p)return;const rel=list(p.c[0]).filter(x=>x.id!==p.id&&x.s).slice(0,4);
modal.innerHTML=`<button class="mu-x" data-close aria-label="Cerrar">×</button><img class="big" src="${p.big}" alt="${esc(p.n)}"><div class="info"><small>${catName(p)}</small><h3>${esc(p.n)}</h3><div class="mu-price">${fmt(p.p)}</div>${p.d?`<p>${esc(p.d)}</p>`:''}<p><small>${p.s?'Disponible. Envíos a todo el país.':'Agotado por ahora. Consultá cuándo vuelve.'}</small></p><button class="btn" data-add="${p.id}" ${p.s?'':'disabled'}>${p.p?'Agregar al pedido':'Agregar para consultar'}</button><small>Cambios dentro del mes de compra. Garantía de 1 mes por fallas de fabricación.</small>${rel.length?`<small>También te puede servir</small><div class="mu-rel">${rel.map(r=>`<button data-open="${r.id}" aria-label="${esc(r.n)}"><img src="${r.img}" alt=""></button>`).join('')}</div>`:''}<small><a href="${p.url}" target="_blank" rel="noopener">Ver en la tienda actual</a></small></div>`;show(modal);modal.scrollTop=0}
/* Kit matero: % según cantidad de piezas (valores de ejemplo). Solo con mate; no descuenta grabados. */
const KIT=[0,0,5,10,15];
const kitPct=l=>{if(!l.kit)return 0;const g=cart.filter(x=>x.kit===l.kit);return g.some(x=>x.slot==='mate')?KIT[Math.min(g.length,4)]:0};
const off=l=>Math.round(by(l.id).p*kitPct(l)/100);
const unit=l=>by(l.id).p-off(l)+(l.x?l.x.p:0);
const saved=()=>cart.reduce((s,l)=>s+off(l)*l.q,0);
/* Un kit que ya está en el pedido se actualiza; las piezas que ya estaban sueltas pasan al kit (no se duplican). */
/* En la versión 1 el kit se arma solo: alcanza con un mate y una pieza más en el pedido. */
const V1=/\/v1[^/]*$/.test(location.pathname),SERVICIOS=[7719,7723,7698,7745,7713,7725,7704],SLOTS=['mate','bombilla','matera','termo'];
function slotOf(x){const h=c=>x.c.includes(c);if(SERVICIOS.includes(x.id)||h('set')||h('grabados')||/caja|tap[oó]n|luz mate|conjunto|yerber/i.test(x.n))return null;
 return h('bombillas')?'bombilla':h('materas')?'matera':h('mates')?'mate':h('termos')?'termo':null}
function autoKit(){if(!V1)return;
 const groups=()=>[...new Set(cart.filter(l=>l.kit).map(l=>l.kit))],of=k=>cart.filter(l=>l.kit===k);
 groups().forEach(k=>{const g=of(k);if(g.length<2||!g.some(l=>l.slot==='mate'))g.forEach(l=>{delete l.kit;delete l.slot})});
 cart=cart.reduce((a,l)=>{const same=!l.kit&&a.find(x=>!x.kit&&x.id===l.id&&(x.x&&x.x.n)===(l.x&&l.x.n));same?same.q+=l.q:a.push(l);return a},[]);
 const loose=(s,q=1)=>[...cart].reverse().find(l=>!l.kit&&l.q>=q&&by(l.id).p&&by(l.id).s&&slotOf(by(l.id))===s);
 const take=(l,q,kit,slot)=>{if(l.q>q){l.q-=q;cart.push({...l,q,kit,slot})}else Object.assign(l,{kit,slot})};
 groups().forEach(k=>SLOTS.forEach(s=>{const g=of(k);if(g.some(l=>l.slot===s))return;const l=loose(s,g[0].q);l&&take(l,g[0].q,k,s)}));
 for(let n=0;n<20;n++){const m=loose('mate');if(!m)break;const extra=SLOTS.slice(1).map(s=>[loose(s),s]).filter(e=>e[0]);if(!extra.length)break;
  const q=Math.min(m.q,...extra.map(e=>e[0].q)),k='k'+Date.now()+'-'+n;take(m,q,k,'mate');extra.forEach(([l,s])=>take(l,q,k,s))}
 const pos=new Map();cart.forEach((l,i)=>{const key=l.kit||l;if(!pos.has(key))pos.set(key,i)});
 cart.sort((a,b)=>pos.get(a.kit||a)-pos.get(b.kit||b)||SLOTS.indexOf(a.slot)-SLOTS.indexOf(b.slot))}
function kitNote(){if(!V1||!cart.length)return'';const href=document.querySelector('#kit')?'#kit':'v1.html#kit',art={mate:'un mate',bombilla:'una bombilla',matera:'una matera',termo:'un termo'};
 const k=cart.find(l=>l.kit);let t='';
 if(k){const g=cart.filter(l=>l.kit===k.kit),pct=kitPct(k),falta=SLOTS.find(s=>!g.some(l=>l.slot===s));t=`<b>Kit armado: ${pct}% off</b>${falta?`Sumá ${art[falta]} y pasás a ${KIT[Math.min(g.length+1,4)]}%.`:'Tenés el descuento máximo.'}`}
 else if(cart.some(l=>slotOf(by(l.id))==='mate'))t=`<b>Estás a una pieza del kit</b>Sumá una bombilla, matera o termo y tenés ${KIT[2]}% off.`;
 return t?`<a class="mu-kit" data-kitlink href="${href}">${t}</a>`:''}
function addKit(items,kid){const old=kid?cart.filter(l=>l.kit===kid):[];const q=old.length?Math.max(...old.map(l=>l.q)):1;if(old.length)cart=cart.filter(l=>l.kit!==kid);else kid='k'+Date.now();
items.forEach(i=>{if(!old.some(l=>l.id===i.id)){const n=cart.findIndex(l=>!l.kit&&l.id===i.id&&(l.x&&l.x.n)===(i.x&&i.x.n));if(n>-1){if(cart[n].q>1)cart[n].q--;else cart.splice(n,1);
/* si las dos piezas estaban agregadas, la desplazada queda suelta: no se pierde */
const prev=old.find(l=>l.slot===i.slot);if(prev)cart.push({id:prev.id,q:prev.q,x:prev.x})}}
cart.push({id:i.id,q,x:i.x,slot:i.slot,kit:kid})});sent=false;paint();show(draw);return kid}
const openCart=()=>{paint();show(draw)}
const total=()=>cart.reduce((s,l)=>s+unit(l)*l.q,0);
const msg=()=>'Hola Matesuru, quiero este pedido:\n'+cart.map(l=>`${l.q} x ${by(l.id).n}${l.x?' + '+l.x.n:''}${kitPct(l)?' [kit -'+kitPct(l)+'%]':''} (${fmt(unit(l))})`).join('\n')+(total()?'\nTotal estimado: '+fmt(total()):'');
function paint(){autoKit();try{localStorage.setItem('mu-boceto',JSON.stringify(cart))}catch(e){}
setTimeout(()=>document.dispatchEvent(new CustomEvent('mu-cart')));
const total_n=cart.reduce((s,l)=>s+l.q,0);$$('[data-count]').forEach(e=>{e.textContent=total_n;e.dataset.n=total_n;const h=e.closest('.hbtn');h&&h.setAttribute('aria-label','Ver carrito, '+total_n+(total_n===1?' producto':' productos'))});
draw.innerHTML=`<header><strong>Tu pedido</strong><button class="mu-x" data-close aria-label="Cerrar">×</button></header><div class="mu-lines">${kitNote()}${cart.length?cart.map((l,i)=>{const p=by(l.id);return `<div class="mu-line"><img src="${p.img}" alt=""><div>${esc(p.n)}${kitPct(l)?`<br><small>Kit matero, ${kitPct(l)}% off <s>${fmt(by(l.id).p)}</s></small>`:''}${l.x?`<br><small>${esc(l.x.n)}</small>`:''}<br><small>${l.q} x ${fmt(unit(l))}</small><br><button data-del="${i}">Quitar</button></div><strong>${fmt(unit(l)*l.q)}</strong></div>`}).join(''):'<p class="empty">Todavía no agregaste nada.</p>'}</div>${cart.length?`<div class="mu-foot">${saved()?`<div style="display:flex;justify-content:space-between"><span>Ahorro por kit</span><span>${fmt(saved())}</span></div>`:''}<div class="mu-tot"><span>Total</span><span>${fmt(total())}</span></div>${window.MU_CART?'<a class="btn" href="v1-checkout.html">Finalizar compra</a><a class="btn line" href="v1-carrito.html">Ver carrito</a>':sent?`<div class="mu-msg">${esc(msg())}</div><small>Esto es un boceto: el mensaje no se envía. En el sitio real se abre WhatsApp o Mercado Pago.</small>`:'<button class="btn" data-send>Pedir por WhatsApp</button><small>Mercado Pago, transferencia o hasta 6 cuotas fijas en el local.</small>'}</div>`:''}`}
function add(ids,x,q=1){[].concat(ids).forEach((id,i)=>{const e=i?undefined:x,l=cart.find(l=>!l.kit&&l.id===+id&&(l.x&&l.x.n)===(e&&e.n));l?l.q+=q:cart.push({id:+id,q,x:e})});sent=false;paint();show(draw);document.dispatchEvent(new CustomEvent('mu-added',{detail:[].concat(ids).map((id,i)=>({id:+id,x:i?undefined:x}))}))}
document.addEventListener('click',e=>{const t=e.target.closest('[data-open],[data-add],[data-del],[data-close],[data-cart],[data-send],[data-cat]');
if(e.target===ov)return close();if(!t)return;const d=t.dataset;
if(d.open){window.MU_PDP?location.href=MU_PDP+d.open:open(d.open)}else if(d.add)add(d.add);else if(d.del){cart.splice(+d.del,1);paint()}else if('close'in d)close();else if('cart'in d){paint();show(draw)}else if('send'in d){sent=true;paint()}else if(d.cat!==undefined&&MUC._shop){e.preventDefault();MUC._shop.set(d.cat);const s=$('#tienda');s&&s.scrollIntoView()}});
document.addEventListener('click',e=>{if(e.target.closest('[data-kitlink]'))close()});
document.addEventListener('keydown',e=>e.key==='Escape'&&close());
/* Listado: MUC.shop({grid,chips,search,sort,more,count,card,page,start}) */
function shop(o){const g=$(o.grid),st={c:o.start??'',q:'',s:'',n:o.page||12},r=o.card||card;
const ch=o.chips&&$(o.chips),m=o.more&&$(o.more);
if(ch)ch.innerHTML=[['','Todo'],...CATS].map(c=>`<button type="button" data-f="${c[0]}">${c[1]}</button>`).join('');
function run(){let l=list(st.c);if(st.q){const w=norm(st.q).split(/\s+/);l=l.filter(p=>w.every(x=>norm(p.n+' '+catName(p)+' '+p.c.join(' ')).includes(x)))}
if(st.s)l=[...l].sort((a,b)=>(!a.p)-(!b.p)||(st.s==='up'?a.p-b.p:b.p-a.p));
g.innerHTML=l.slice(0,st.n).map(r).join('')||'<p class="empty">No encontramos nada con esa búsqueda. Probá con otra palabra.</p>';
if(m){m.hidden=l.length<=st.n;m.textContent=`Ver más (${l.length-st.n})`}
if(o.count)$(o.count).textContent=l.length+' productos';
if(ch)$$('button',ch).forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===st.c))}
const api={set(c){st.c=c;st.n=o.page||12;run()}};
ch&&ch.addEventListener('click',e=>{const b=e.target.closest('[data-f]');b&&api.set(b.dataset.f)});
o.search&&$(o.search).addEventListener('input',e=>{st.q=e.target.value;st.n=o.page||12;run()});
o.sort&&$(o.sort).addEventListener('change',e=>{st.s=e.target.value;run()});
m&&m.addEventListener('click',()=>{st.n+=o.page||12;run()});run();MUC._shop=api;return api}
const info={logo:'https://matesuru.com/wp-content/uploads/2023/02/Logo-MatesUru.png',logoW:'https://matesuru.com/wp-content/uploads/2023/02/Logo-MatesUru-blanco.png',dir:'Cerro Largo 1165, Montevideo',hs:'Lunes a viernes de 10 a 18. Sábados de 10 a 14.',wa:'091 705 760'};
$$('.ft').forEach(f=>f.insertAdjacentHTML('beforeend','<p class="wrap" style="margin-top:28px;font-size:13px;opacity:.7">Boceto de propuesta. No es la tienda oficial: los pedidos y pagos son simulados.</p>'));
const calc=l=>({pct:kitPct(l),off:off(l),unit:unit(l)});
function setQty(i,d){const l=cart[i];if(!l)return;const g=l.kit?cart.filter(x=>x.kit===l.kit):[l];const q=Math.min(20,Math.max(1,l.q+d));g.forEach(x=>x.q=q);paint()}
const clear=()=>{cart=[];paint()};
/* WhatsApp flotante: número público de Matesuru; el mensaje lleva el producto que se está mirando. */
if(!document.querySelector('.ck')){const h=document.querySelector('#pdp h1'),texto=()=>{const n=document.querySelector('#pdp h1');return n?'Hola Matesuru! Quiero consultar por '+n.textContent:'Hola Matesuru! Tengo una consulta'};
document.body.insertAdjacentHTML('beforeend','<a class="wa" target="_blank" rel="noopener" href="https://wa.me/59891705760" aria-label="Escribinos por WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg><span>¿Consultas? Escribinos</span></a>');
const w=document.querySelector('.wa'),set=()=>w.href='https://wa.me/59891705760?text='+encodeURIComponent(texto());['pointerdown','focus','mouseenter'].forEach(e=>w.addEventListener(e,set));set();setTimeout(set)}
window.MUC={calc,setQty,clear,KIT,addKit,openCart,lines:()=>cart,$,$$,fmt,by,list,card,img,shop,add,open,esc,CATS,catName,info};paint();
})();
