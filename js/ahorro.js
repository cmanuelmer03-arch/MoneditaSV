// Ahorro con el diseño original
App.ready(()=>{
  const main=document.querySelector('main'),$=(s,r=main)=>r.querySelector(s),$$=(s,r=main)=>[...r.querySelectorAll(s)];
  $('h1').closest('div').parentElement.querySelector('h1').remove();
  const nueva=$$('button').find(b=>/Crear nueva meta/.test(b.textContent));
  const [resumen,rejilla]=$$(':scope>section'),tarjeta=$('article',rejilla).cloneNode(true);
  const sig=t=>$$('span',resumen).find(s=>s.textContent.trim()===t).nextElementSibling;
  const texto=(el,t)=>{const n=[...el.childNodes].find(x=>x.nodeType===3&&/este mes/.test(x.textContent));n?n.textContent=t:el.prepend(t)};
  const semanas=x=>Math.max(1,Math.ceil((new Date(x.fechaObjetivo+'T23:59')-new Date())/6048e5));
  const corto=f=>f?new Date(f+'T00:00').toLocaleDateString('es',{day:'numeric',month:'short'}).replace('.',''):'';
  function form(x={}){UI.form(x.id?'Editar meta':'Nueva meta',[['nombre','Nombre','text',x.nombre],['objetivo','Objetivo','number',x.objetivo],['fechaObjetivo','Fecha objetivo','date',x.fechaObjetivo]],f=>{
    const l=Store.get().metas,i=l.findIndex(m=>m.id===x.id),o={icono:'savings',actual:0,...x,...f,id:x.id||crypto.randomUUID(),objetivo:+f.objetivo};i<0?l.push(o):l[i]=o;Store.save();});}
  function aportar(x){UI.form('Aportar a '+x.nombre,[['monto','Monto','number','']],f=>{x.actual+=+f.monto;Store.get().aportes.push({meta:x.id,monto:+f.monto,fecha:local(new Date())});Store.save();});}
  function opciones(x){const d=UI.dialog('<div class="flex justify-end gap-4"><button data-e>Editar</button><button data-d class="text-error">Eliminar</button><button data-x>Cerrar</button></div>');
    $('[data-e]',d).onclick=()=>{d.close();form(x)};
    $('[data-d]',d).onclick=()=>{d.close();UI.confirmar('¿Eliminar esta meta?',()=>{const s=Store.get();s.metas=s.metas.filter(m=>m.id!==x.id);Store.save();})};}
  function render(){
    const d=Store.get(),mes=local(new Date()).slice(0,7),total=d.metas.reduce((s,m)=>s+m.actual,0);
    sig('Total ahorrado').firstElementChild.textContent=money(total);
    texto($$('*',resumen).find(e=>[...e.childNodes].some(n=>n.nodeType===3&&/este mes/.test(n.textContent))),`+${money(d.aportes.filter(a=>a.fecha.startsWith(mes)&&d.metas.some(m=>m.id===a.meta)).reduce((s,a)=>s+a.monto,0))} este mes`);
    sig('Metas activas').textContent=d.metas.length+(d.metas.length===1?' meta':' metas');
    sig('Aporte semanal').textContent=money(d.metas.filter(m=>m.fechaObjetivo&&m.actual<m.objetivo).reduce((s,m)=>s+(m.objetivo-m.actual)/semanas(m),0));
    rejilla.innerHTML='';
    d.metas.forEach((x,k)=>{const n=tarjeta.cloneNode(true),falta=Math.max(0,x.objetivo-x.actual),pct=Math.min(100,Math.round(x.actual/x.objetivo*100));
      const h=$('h2',n);h.textContent=x.nombre;h.nextElementSibling.textContent=`${k===0?'Meta prioritaria · ':''}${corto(x.fechaObjetivo)}`;
      $('.material-symbols-outlined',n).textContent=x.icono||'savings';
      $$('span',n).find(s=>/^\d+%$/.test(s.textContent.trim())).textContent=pct+'%';
      const b=$('[style*="width"]',n);b.style.width=pct+'%';
      const m=$$('span',n).find(s=>s.querySelector('span')&&s.textContent.includes('/'));m.firstChild.textContent=money(x.actual)+' ';m.querySelector('span').textContent='/ '+money(x.objetivo);
      $$('span',n).find(s=>/^Faltan/.test(s.textContent.trim())).textContent=falta?`Faltan ${money(falta)}`:'¡Meta cumplida!';
      const aviso=$$('span',n).find(s=>s.textContent==='auto_awesome')?.parentElement;
      if(aviso){if(falta&&x.fechaObjetivo)$('strong',aviso).textContent=money(falta/semanas(x))+'/semana';else aviso.remove();}
      $$('button',n).find(b=>/Aportar/.test(b.textContent)).onclick=()=>aportar(x);
      h.parentElement.style.cursor='pointer';h.parentElement.title='Editar o eliminar';h.parentElement.onclick=()=>opciones(x);rejilla.append(n);});
    if(!d.metas.length)rejilla.textContent='Crea tu primera meta con el botón de arriba.';
  }
  nueva.onclick=()=>form();document.addEventListener('datos',render);render();
});
