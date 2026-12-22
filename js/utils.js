// Formato y periodos (hora local)
const money = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
const fecha = iso => { const d=new Date(iso), h=new Date(), a=new Date(); a.setDate(h.getDate()-1);
  const t=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
  if(d.toDateString()===h.toDateString()) return `Hoy, ${t}`;
  if(d.toDateString()===a.toDateString()) return `Ayer, ${t}`;
  const m=d.toLocaleDateString('es',{month:'short'}).replace('.','');
  return `${d.getDate()} ${m[0].toUpperCase()+m.slice(1)} ${d.getFullYear()}`; };
function getPeriodRange(tipo, ref=new Date()){
  const y=ref.getFullYear(), m=ref.getMonth(), d=ref.getDate()-(ref.getDay()+6)%7;
  const [i,f]= tipo==='semana'?[new Date(y,m,d),new Date(y,m,d+7)] : tipo==='mes'?[new Date(y,m,1),new Date(y,m+1,1)] : [new Date(y,0,1),new Date(y+1,0,1)];
  return {inicio:i, fin:new Date(f-1)};
}
const esc = s => String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const local = d => new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);
