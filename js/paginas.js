// Contenido dinámico de las páginas
function pagina(titulo,draw){App.ready(()=>{const main=document.querySelector('main');let per='mes',acc={};
  const r=()=>{acc={};main.innerHTML=(titulo?`<h1 class="font-headline-md text-headline-md">${titulo}</h1>`:'')+draw({per,
    btn:(t,f)=>{const i=Object.keys(acc).length;acc[i]=f;return `<button type="button" data-a="${i}" class="px-3 py-1.5 rounded-lg border border-outline-variant text-primary font-label-md">${t}</button>`},
    periodos(ops){return `<div class="flex gap-2">${ops.map(([k,t])=>this.btn((per===k?'● ':'')+t,()=>{per=k})).join('')}</div>`}});};
  main.onclick=e=>{const b=e.target.closest('[data-a]');if(b){acc[b.dataset.a]();r();}};
  document.querySelectorAll('header [data-period]').forEach(b=>b.onclick=()=>{per=b.dataset.period;r();});
  document.addEventListener('datos',r);r();});}
const card=h=>`<div class="bg-surface-container border border-outline-variant rounded-xl p-5 my-3 space-y-2">${h}</div>`;
const grid=a=>`<div class="grid md:grid-cols-3 gap-3">${a.join('')}</div>`;
const kpi=(t,v)=>card(`<p class="text-on-surface-variant">${t}</p><p class="font-headline-md text-headline-md tabular-nums">${v}</p>`);
const bar=(v,max,c='bg-primary')=>`<div class="h-2 rounded-full bg-surface-container-highest"><div class="h-2 rounded-full ${c}" style="width:${max?Math.min(100,v/max*100):0}%"></div></div>`;
const suma=a=>a.reduce((s,m)=>s+m.monto,0);
function enPeriodo(p,ref){const {inicio,fin}=getPeriodRange(p,ref);return Store.get().movimientos.filter(m=>new Date(m.fecha)>=inicio&&new Date(m.fecha)<=fin);}
const de=(a,t)=>suma(a.filter(m=>m.tipo===t));
const anterior=p=>{const d=getPeriodRange(p).inicio;d.setDate(d.getDate()-1);return d;};
const porCat=a=>Object.entries(a.filter(m=>m.tipo==='gasto').reduce((o,m)=>(o[m.categoria]=(o[m.categoria]||0)+m.monto,o),{})).sort((a,b)=>b[1]-a[1]);
const vacio=t=>card(`<p class="text-on-surface-variant">${t}</p>`);
const quitar=(lista,id)=>UI.confirmar('¿Eliminar este elemento?',()=>{Store.get()[lista]=Store.get()[lista].filter(x=>x.id!==id);Store.save();});
const guardar=(lista,o)=>{const l=Store.get()[lista],i=l.findIndex(x=>x.id===o.id);i<0?l.push(o):l[i]=o;Store.save();};
