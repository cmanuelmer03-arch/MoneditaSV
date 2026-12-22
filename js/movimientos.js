// Tabla, filtros, búsqueda, paginación y CSV
App.ready(()=>{
  const $=s=>document.querySelector(s), body=$('#transactionsBody'), q=$('#searchInput'), sel=$('select[aria-label="Seleccionar mes"]');
  const pills=[...document.querySelectorAll('[data-filter]')], on=pills[0].className, off=pills[1].className;
  const buscar=t=>[...document.querySelectorAll('main section span')].find(s=>s.textContent.trim()===t);
  const tIn=buscar('+$850.00'), tOut=buscar('-$148.64');
  let filtro='todos', limite=20;
  const mes=m=>m.fecha.slice(0,7), actual=local(new Date()).slice(0,7);
  const delMes=()=>Store.get().movimientos.filter(m=>mes(m)===sel.value).sort((a,b)=>b.fecha.localeCompare(a.fecha));
  function meses(){const v=sel.value||actual;
    sel.innerHTML=[...new Set([actual,...Store.get().movimientos.map(mes)])].sort().reverse().map(k=>`<option value="${k}">${new Date(k+'-01T00:00').toLocaleDateString('es',{month:'long',year:'numeric'})}</option>`).join('');
    sel.value=[...sel.options].some(o=>o.value===v)?v:actual;}
  const td='py-4 px-5 text-body-md font-body-md text-on-surface-variant';
  function render(){
    meses(); const todos=delMes(), suma=t=>todos.filter(m=>m.tipo===t).reduce((s,m)=>s+m.monto,0);
    if(tIn)tIn.textContent='+'+money(suma('ingreso')); if(tOut)tOut.textContent='-'+money(suma('gasto'));
    const s=q.value.trim().toLowerCase();
    const l=todos.filter(m=>(filtro==='todos'||m.tipo===filtro||(filtro==='microgasto'&&m.esMicrogasto)||(filtro==='recurrente'&&m.esRecurrente))&&[m.nota,m.categoria,...m.etiquetas].join(' ').toLowerCase().includes(s));
    body.innerHTML=l.slice(0,limite).map(m=>`<tr class="transaction-row hover:bg-surface-container-high/50 transition-colors cursor-pointer" tabindex="0" data-id="${esc(m.id)}" aria-label="Opciones del movimiento">
<td class="${td} whitespace-nowrap">${fecha(m.fecha)}</td><td class="py-4 px-5"><div class="flex items-center gap-3"><div class="w-9 h-9 rounded-lg bg-surface-container-high border border-outline-variant flex items-center justify-center text-secondary shrink-0"><span class="material-symbols-outlined text-[18px]">${esc(m.icono)}</span></div><span class="text-title-md font-title-md text-on-surface">${esc(m.nota||m.categoria)}</span></div></td>
<td class="${td}">${esc(m.categoria)}</td><td class="${td}">${esc(m.metodo)}</td><td class="py-4 px-5">${m.esMicrogasto?'<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm bg-secondary/15 text-secondary border border-secondary/30">Microgasto</span>':''}</td>
<td class="py-4 px-5 text-right text-title-md font-title-md tabular-nums whitespace-nowrap ${m.tipo==='gasto'?'text-tertiary':'text-primary'}">${m.tipo==='gasto'?'-':'+'}${money(m.monto)}</td></tr>`).join('')
      ||`<tr><td colspan="6" class="${td} text-center">No hay movimientos con estos filtros.</td></tr>`;
    if(l.length>limite)body.insertAdjacentHTML('beforeend',`<tr><td colspan="6" class="${td} text-center"><button type="button" data-mas>Ver más</button></td></tr>`);
  }
  function menu(tr){const m=Store.get().movimientos.find(x=>x.id===tr.dataset.id);
    const d=UI.dialog('<div class="flex justify-end gap-4"><button data-e>Editar</button><button data-d class="text-error">Eliminar</button><button data-x>Cerrar</button></div>');
    d.querySelector('[data-e]').onclick=()=>{d.close();UI.movimiento(m.tipo,m)};
    d.querySelector('[data-d]').onclick=()=>{d.close();UI.confirmar('¿Eliminar este movimiento?',()=>Store.remove(m.id))};}
  body.onclick=e=>{if(e.target.closest('[data-mas]')){limite+=20;return render();} const tr=e.target.closest('tr[data-id]'); if(tr)menu(tr);};
  body.onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.id)menu(e.target)};
  pills.forEach(p=>p.onclick=()=>{filtro=p.dataset.filter;pills.forEach(x=>x.className=x===p?on:off);render();});
  q.oninput=sel.onchange=render;
  function csv(){const c=v=>`"${String(v).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')}"`;
    const txt=[['fecha','tipo','nota','categoria','metodo','monto'],...delMes().map(m=>[m.fecha,m.tipo,m.nota,m.categoria,m.metodo,m.monto])].map(r=>r.map(c).join(',')).join('\n');
    const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['\ufeff'+txt],{type:'text/csv'})); a.download=`movimientos-${sel.value}.csv`; a.click(); URL.revokeObjectURL(a.href);}
  const exp=[...document.querySelectorAll('button')].find(b=>/exportar|csv/i.test(b.textContent));
  if(exp)exp.onclick=csv; else {sel.insertAdjacentHTML('afterend','<button type="button" id="csv" class="px-3 py-2 text-primary font-label-md">Exportar CSV</button>');$('#csv').onclick=csv;}
  document.addEventListener('datos',render); render();
});
