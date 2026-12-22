// Inicio con el diseño original
App.ready(()=>{
  const main=document.querySelector('main'),$$=(s,r=main)=>[...r.querySelectorAll(s)];
  const alerta=main.firstElementChild,[arriba,abajo]=$$(':scope>section');
  const lista=abajo.querySelector('.divide-y'),fila=lista.firstElementChild.cloneNode(true);
  const titulo=t=>$$('h2,span',abajo).find(e=>e.textContent.trim()===t);
  const metas=titulo('Metas de ahorro').parentElement.nextElementSibling,meta=metas.firstElementChild.cloneNode(true);
  const hormiga=titulo('Gastos hormiga del mes').closest('.flex.items-center.gap-3\\.5').parentElement;
  $$('a').forEach(a=>a.href=/metas/i.test(a.textContent)?'ahorro.html':/presupuesto/i.test(a.textContent)?'presupuestos.html':'movimientos.html');
  let per='mes';
  main.insertAdjacentHTML('afterbegin',`<div class="flex gap-2" role="group" aria-label="Periodo">${[['semana','Semana'],['mes','Mes'],['anio','Año']].map(([k,t])=>`<button type="button" data-per="${k}">${t}</button>`).join('')}</div>`);
  const de=(a,t)=>a.filter(m=>m.tipo===t).reduce((s,m)=>s+m.monto,0);
  const rango=(p,ref)=>{const r=getPeriodRange(p,ref);return Store.get().movimientos.filter(m=>new Date(m.fecha)>=r.inicio&&new Date(m.fecha)<=r.fin)};
  function render(){
    const d=Store.get(),a=rango(per),i=de(a,'ingreso'),g=de(a,'gasto'),ref=getPeriodRange(per).inicio;ref.setDate(ref.getDate()-1);
    const prev=rango(per,ref),nombre={semana:'semana',mes:'mes',anio:'año'}[per];
    $$('[data-per]').forEach(b=>b.className='px-4 py-2 rounded-lg font-label-lg '+(b.dataset.per===per?'bg-primary-container text-on-primary-container':'bg-surface-container text-on-surface-variant'));
    const bal=arriba.querySelector('.text-headline-lg');bal.textContent=money(i-g);bal.previousElementSibling.textContent='Balance del periodo';
    const pct=i?(i-g)/i*100:0,insignia=bal.parentElement.nextElementSibling;
    insignia.lastChild.textContent=` ${Math.round(pct)}% ahorro`;
    arriba.querySelector('.text-primary.font-bold.tabular-nums').textContent=pct.toFixed(1)+'% libre';
    $$('.text-headline-md',arriba).forEach((el,k)=>{const t=k?'gasto':'ingreso',v=k?g:i,p=de(prev,t),pie=el.parentElement.nextElementSibling;
      el.textContent=money(v);pie.firstElementChild.textContent=p?`${v>=p?'+':''}${((v-p)/p*100).toFixed(1)}%`:'—';pie.lastElementChild.textContent=`vs ${nombre} anterior`;});
    // Alerta de presupuesto
    const mes=rango('mes'),peor=d.presupuestos.filter(p=>p.periodo==='mensual').map(p=>({c:p.categoria,r:de(mes.filter(m=>m.categoria===p.categoria),'gasto')/p.limite})).sort((x,y)=>y.r-x.r)[0];
    alerta.style.display=d.settings.alerta&&peor?.r>.8?'':'none';
    if(peor)alerta.querySelector('p').textContent=`Atención: llevas el ${Math.round(peor.r*100)}% de tu presupuesto en ${peor.c} este mes.`;
    lista.innerHTML='';
    [...d.movimientos].sort((x,y)=>y.fecha.localeCompare(x.fecha)).slice(0,5).forEach(m=>{const n=fila.cloneNode(true),s=$$('span',n),monto=n.lastElementChild;
      s[0].textContent=m.icono;s[1].textContent=m.nota||m.categoria;s[2].textContent=`${m.categoria} • ${fecha(m.fecha)}`;
      monto.textContent=(m.tipo==='gasto'?'-':'+')+money(m.monto);monto.classList.remove('text-tertiary','text-primary');monto.classList.add(m.tipo==='gasto'?'text-tertiary':'text-primary');lista.append(n);});
    if(!d.movimientos.length)lista.textContent='Aún no hay movimientos.';
    metas.innerHTML='';
    d.metas.slice(0,2).forEach(x=>{const n=meta.cloneNode(true),s=$$('span',n);s[0].textContent=x.nombre;s[1].textContent=`${money(x.actual)} / ${money(x.objetivo)}`;
      n.querySelector('[style]').style.width=Math.min(100,x.actual/x.objetivo*100)+'%';metas.append(n);});
    if(!d.metas.length)metas.textContent='Sin metas todavía.';
    const h=mes.filter(m=>m.esMicrogasto),v=hormiga.lastElementChild.children;v[0].textContent=money(de(h,'gasto'));v[1].textContent=h.length+' compras';
  }
  main.addEventListener('click',e=>{const b=e.target.closest('[data-per]');if(b){per=b.dataset.per;render();}});
  document.addEventListener('datos',render);render();
});
