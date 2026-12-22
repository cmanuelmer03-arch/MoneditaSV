pagina('',c=>{const a=enPeriodo(c.per),i=de(a,'ingreso'),g=de(a,'gasto'),cats=porCat(a).slice(0,6);
  const m=enPeriodo('mes'),p=enPeriodo('mes',anterior('mes')),f=(t,x,y)=>`<p>${t}: ${money(x)} (mes anterior ${money(y)})</p>`;
  const sem=de(enPeriodo('semana'),'gasto'),ps=suma(Store.get().presupuestos.filter(x=>x.periodo==='semanal').map(x=>({monto:x.limite})));
  return c.periodos([['semana','Semana'],['mes','Mes'],['anio','Año']])+grid([kpi('Ingresos',money(i)),kpi('Gastos',money(g)),kpi('Tasa de ahorro',(i?Math.round((i-g)/i*100):0)+' %')])+
  card('<h2 class="font-title-lg">Top categorías</h2>'+(cats.map(([k,v])=>`<p>${esc(k)}: ${money(v)}</p>${bar(v,cats[0][1])}`).join('')||'Sin gastos en este periodo.'))+
  card('<h2 class="font-title-lg">Este mes</h2>'+f('Ingresos',de(m,'ingreso'),de(p,'ingreso'))+f('Gastos',de(m,'gasto'),de(p,'gasto'))+f('Ahorro',de(m,'ingreso')-de(m,'gasto'),de(p,'ingreso')-de(p,'gasto')))+
  kpi('Gastado esta semana',money(sem)+(ps?' / '+money(ps):''))+c.btn('Exportar JSON',()=>{const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(Store.get(),null,2)],{type:'application/json'}));l.download='reporte.json';l.click();});});
