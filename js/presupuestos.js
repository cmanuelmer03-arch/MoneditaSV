// Presupuestos con el diseño original
App.ready(()=>{
  const main=document.querySelector('main'),$=(s,r=main)=>r.querySelector(s),$$=(s,r=main)=>[...r.querySelectorAll(s)];
  $('h1').remove(); // el título ya está en el encabezado
  const tm=$('#btn-mensual'),ts=$('#btn-semanal'),on=tm.className,off=ts.className;
  const nuevo=$$('button').find(b=>b.textContent.includes('Nuevo presupuesto'));
  const [general,rejilla]=$$(':scope>section'),sw=$('#alert-toggle'),knob=$('#alert-knob');
  const tarjeta=rejilla.querySelector('article').cloneNode(true);
  let tipo='mensual';
  const cambiar=(el,...c)=>{el.classList.remove('bg-primary-container','bg-secondary','bg-tertiary-container','bg-surface-container-highest','translate-x-0','translate-x-5');el.classList.add(...c)};
  function form(x={}){const d=Store.get();UI.form('Presupuesto '+tipo,[['categoria',`Categoría (${d.categorias.join(', ')})`,'text',x.categoria],['limite','Límite','number',x.limite]],f=>{
    const t=f.categoria.trim(),cat=d.categorias.find(c=>c.toLowerCase()===t.toLowerCase())||t,l=d.presupuestos;
    const i=l.findIndex(p=>x.id?p.id===x.id:p.categoria===cat&&p.periodo===tipo),o={id:l[i]?.id||crypto.randomUUID(),categoria:cat,limite:+f.limite,periodo:tipo};
    i<0?l.push(o):l[i]=o;Store.save();});}
  function opciones(x){const d=UI.dialog('<div class="flex justify-end gap-4"><button data-e>Editar</button><button data-d class="text-error">Eliminar</button><button data-x>Cerrar</button></div>');
    $('[data-e]',d).onclick=()=>{d.close();form(x)};
    $('[data-d]',d).onclick=()=>{d.close();UI.confirmar('¿Eliminar este presupuesto?',()=>{Store.get().presupuestos=Store.get().presupuestos.filter(p=>p.id!==x.id);Store.save();})};}
  function render(){
    const d=Store.get(),r=getPeriodRange(tipo==='mensual'?'mes':'semana'),l=d.presupuestos.filter(p=>p.periodo===tipo);
    const gasto=c=>d.movimientos.filter(m=>m.tipo==='gasto'&&m.categoria===c&&new Date(m.fecha)>=r.inicio&&new Date(m.fecha)<=r.fin).reduce((s,m)=>s+m.monto,0);
    tm.className=tipo==='mensual'?on:off;ts.className=tipo==='semanal'?on:off;
    const total=l.reduce((s,p)=>s+p.limite,0),usado=l.reduce((s,p)=>s+gasto(p.categoria),0),pct=total?Math.round(usado/total*100):0;
    $('h2',general).nextElementSibling.textContent=usado>total?`Te pasaste por ${money(usado-total)}`:`Te quedan ${money(total-usado)} para ${tipo==='mensual'?'este mes':'esta semana'}`;
    const monto=$('.text-headline-sm',general);monto.textContent=money(usado);monto.nextElementSibling.textContent=` / ${money(total)} gastados`;
    const barra=$('[style*="width"]',general),pies=barra.parentElement.nextElementSibling.children;
    barra.style.width=Math.min(100,pct)+'%';pies[0].textContent=pct+'% utilizado';pies[1].textContent=Math.max(0,100-pct)+'% disponible';
    const a=d.settings.alerta;sw.setAttribute('aria-checked',a);cambiar(sw,a?'bg-primary-container':'bg-surface-container-highest');knob.classList.remove('translate-x-0','translate-x-5');knob.classList.add(a?'translate-x-5':'translate-x-0');
    rejilla.innerHTML='';
    l.forEach(p=>{const n=tarjeta.cloneNode(true),g=gasto(p.categoria),q=g/p.limite,est=q>1?2:q>=.8&&a?1:0;
      const color=['primary','secondary','tertiary'][est],fondo=['bg-primary-container','bg-secondary','bg-tertiary-container'][est];
      const h=$('h3',n);h.textContent=p.categoria;h.nextElementSibling.textContent=`${money(g)} / ${money(p.limite)}`;
      const et=n.firstElementChild.lastElementChild;et.textContent=['Vas bien','Cerca del límite','Te pasaste'][est];
      et.className=`px-3 py-1 rounded-full font-label-md text-label-md bg-${color}/15 text-${color}`;
      const b=$('[style*="width"]',n),pie=b.parentElement.nextElementSibling.children;b.style.width=Math.min(100,q*100)+'%';cambiar(b,fondo);
      pie[0].textContent=Math.round(q*100)+'%';pie[0].className='font-label-md text-label-md text-'+color;
      pie[1].textContent=q>1?`Excedido: ${money(g-p.limite)}`:`Restan ${money(p.limite-g)}`;
      n.tabIndex=0;n.style.cursor='pointer';n.onclick=()=>opciones(p);n.onkeydown=e=>{if(e.key==='Enter')opciones(p)};rejilla.append(n);});
    if(!l.length)rejilla.textContent='Crea tu primer presupuesto. Toca una tarjeta para editarla o eliminarla.';
  }
  tm.onclick=()=>{tipo='mensual';render()};ts.onclick=()=>{tipo='semanal';render()};nuevo.onclick=()=>form();
  sw.onclick=()=>{Store.get().settings.alerta=!Store.get().settings.alerta;Store.save()};
  document.addEventListener('datos',render);render();
});
