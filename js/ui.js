// Modales y toasts (<dialog> nativo: foco atrapado y ESC incluidos)
const UI=(()=>{
  const box='bg-surface-container text-on-surface border border-outline-variant rounded-xl p-5 w-[92vw] max-w-md';
  const inp='w-full bg-surface-container-high border-outline-variant rounded-lg text-on-surface';
  const btn='px-4 py-2 rounded-lg font-label-lg ';
  function dialog(html){const d=document.createElement('dialog'); d.className=box; d.innerHTML=html; document.body.append(d);
    d.addEventListener('close',()=>d.remove()); d.querySelector('[data-x]').onclick=()=>d.close(); d.showModal(); return d;}
  const acciones=(ok,cls)=>`<div class="flex justify-end gap-2"><button type="button" data-x class="${btn}">Cancelar</button><button class="${btn+cls}">${ok}</button></div>`;
  function toast(t){const e=document.createElement('div'); e.setAttribute('role','status');
    e.className='fixed bottom-6 right-6 z-50 bg-surface-container-highest border border-outline-variant text-on-surface px-4 py-2 rounded-full'; e.textContent=t; document.body.append(e); setTimeout(()=>e.remove(),2400);}
  function confirmar(t,fn){const d=dialog(`<form method="dialog" class="space-y-4"><p>${esc(t)}</p>${acciones('Eliminar','bg-error-container text-on-error-container')}</form>`);
    d.querySelector('form').onsubmit=fn;}
  function movimiento(tipo,m={}){
    const d=dialog(`<form method="dialog" class="space-y-3"><h2 class="font-title-lg text-title-lg">${m.id?'Editar':'Nuevo'} ${tipo}</h2>
    <input name="monto" type="number" step="0.01" min="0.01" required placeholder="Monto" aria-label="Monto" class="${inp}" value="${m.monto??''}">
    <select name="categoria" aria-label="Categoría" class="${inp}">${Store.get().categorias.map(c=>`<option ${c===(m.categoria??(tipo==='ingreso'?'Salario':'Comida'))?'selected':''}>${esc(c)}</option>`).join('')}</select>
    <input name="nota" placeholder="Nota" aria-label="Nota" class="${inp}" value="${esc(m.nota)}">
    <select name="metodo" aria-label="Método" class="${inp}">${['Efectivo','Tarjeta','Transferencia'].map(x=>`<option ${x===m.metodo?'selected':''}>${x}</option>`).join('')}</select>
    <input name="fecha" type="datetime-local" required aria-label="Fecha" class="${inp}" value="${m.fecha?.slice(0,16)??local(new Date())}">
    <input name="etiquetas" placeholder="Etiquetas (microgasto, recurrente)" aria-label="Etiquetas" class="${inp}" value="${esc(m.etiquetas?.join(', '))}">
    ${acciones('Guardar','bg-primary-container text-on-primary-container')}</form>`);
    d.querySelector('form').onsubmit=e=>{const f=Object.fromEntries(new FormData(e.target)); const tags=f.etiquetas.split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
      const micro=tipo==='gasto'&&(tags.includes('microgasto')||+f.monto<Store.get().settings.umbral);
      Store.upsert({...m,...f,id:m.id??crypto.randomUUID(),tipo,monto:+f.monto,etiquetas:tags,esMicrogasto:micro,esRecurrente:tags.includes('recurrente'),icono:m.icono??(tipo==='ingreso'?'payments':'receipt_long')});
      toast('Movimiento guardado');};
  }
  return {toast,confirmar,movimiento,dialog};
})();
// Formulario genérico: campos = [nombre, etiqueta, tipo, valor]
UI.form=(titulo,campos,ok)=>{const c='w-full bg-surface-container-high border-outline-variant rounded-lg text-on-surface';
  const d=UI.dialog(`<form method="dialog" class="space-y-3"><h2 class="font-title-lg text-title-lg">${esc(titulo)}</h2>${campos.map(([n,l,t,v])=>`<label class="block font-label-md">${l}<input class="${c}" name="${n}" type="${t}" required ${t==='number'?'min="0.01" step="0.01"':'maxlength="60"'} value="${esc(v)}"></label>`).join('')}
  <div class="flex justify-end gap-4"><button type="button" data-x>Cancelar</button><button class="px-4 py-2 rounded-lg bg-primary-container text-on-primary-container">Guardar</button></div></form>`);
  d.querySelector('form').onsubmit=e=>ok(Object.fromEntries(new FormData(e.target)));};
