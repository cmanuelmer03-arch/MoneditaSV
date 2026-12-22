// Generador de PDF sin librerías (Helvetica, A4)
const PDF=(()=>{
  const limpio=s=>String(s).replace(/\s/g,' ').replace(/[^\x20-\x7e\xa0-\xff]/g,'?').replace(/[\\()]/g,'\\$&');
  // filas: arreglos de [x, texto]
  function crear(filas){
    const pags=[];for(let i=0;i<filas.length;i+=48)pags.push(filas.slice(i,i+48));
    const obj=['<</Type/Catalog/Pages 2 0 R>>',`<</Type/Pages/Count ${pags.length}/Kids[${pags.map((_,i)=>`${4+i*2} 0 R`).join(' ')}]>>`,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'];
    pags.forEach((p,i)=>{const c=p.map((f,y)=>f.map(([x,t])=>`BT /F 10 Tf ${x} ${800-y*16} Td (${limpio(t)}) Tj ET`).join('\n')).join('\n');
      obj.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F 3 0 R>>>>/Contents ${5+i*2} 0 R>>`,`<</Length ${c.length}>>\nstream\n${c}\nendstream`);});
    let s='%PDF-1.4\n';const pos=obj.map((o,i)=>{const p=s.length;s+=`${i+1} 0 obj\n${o}\nendobj\n`;return p});
    const x=s.length;s+=`xref\n0 ${obj.length+1}\n0000000000 65535 f \n${pos.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${obj.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
    return Uint8Array.from(s,c=>c.charCodeAt(0));}
  function descargar(tipo){
    const {inicio,fin}=getPeriodRange(tipo),d=Store.get(),dia=x=>new Date(x).toLocaleDateString('es-SV');
    const l=d.movimientos.filter(m=>new Date(m.fecha)>=inicio&&new Date(m.fecha)<=fin).sort((a,b)=>a.fecha.localeCompare(b.fecha));
    const sum=t=>l.filter(m=>m.tipo===t).reduce((s,m)=>s+m.monto,0),i=sum('ingreso'),g=sum('gasto'),t=x=>[[40,x]];
    const filas=[t(`MoneditaSV - Reporte de ${d.user.name}`),t(`Periodo: ${dia(inicio)} al ${dia(fin)}`),[],t(`Ingresos: ${money(i)}`),t(`Gastos: ${money(g)}`),t(`Balance: ${money(i-g)}`),[],
      [[40,'Fecha'],[110,'Detalle'],[310,'Categoría'],[420,'Tipo'],[490,'Monto']],
      ...l.map(m=>[[40,dia(m.fecha)],[110,(m.nota||m.categoria).slice(0,34)],[310,m.categoria.slice(0,18)],[420,m.tipo],[490,money(m.monto)]])];
    if(!l.length)filas.push(t('Sin movimientos en este periodo.'));
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([crear(filas)],{type:'application/pdf'}));a.download=`moneditasv-${tipo}-${local(new Date()).slice(0,10)}.pdf`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);}
  function elegir(){const d=UI.dialog(`<p class="mb-3">Descargar PDF del periodo actual</p><div class="flex flex-wrap gap-3">${[['semana','Semana'],['mes','Mes'],['anio','Año']].map(([k,n])=>`<button type="button" data-p="${k}" class="px-4 py-2 rounded-lg bg-primary-container text-on-primary-container">${n}</button>`).join('')}<button type="button" data-x>Cancelar</button></div>`);
    d.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{descargar(b.dataset.p);d.close();});}
  return {crear,elegir};
})();
