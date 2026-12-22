// Gastos hormiga con el diseño original
App.ready(()=>{
  const main=document.querySelector('main'),$=(s,r=main)=>r.querySelector(s),$$=(s,r=main)=>[...r.querySelectorAll(s)];
  $('h1').remove();
  const secs=$$('section'),[resumen,habitos,simulador,reto]=secs;
  const fila=$('.flex-col>div:has(.material-symbols-outlined)',habitos)||$$('div',habitos).find(x=>x.querySelector('.material-symbols-outlined')&&x.children.length>=2&&x.parentElement!==habitos);
  const lista=fila.parentElement,molde=fila.cloneNode(true);
  const slider=$('#sim-slider'),res=$('#sim-result'),etq=$('#sim-pct-label'),botones=$$('[data-pct]');
  const dias=$$(':scope div.grid>div',reto),cl=[dias[0],dias[4]].map(x=>[x.className,x.lastElementChild.className]);
  const hoja=(el,t)=>{const hojas=$$('*',el).filter(e=>!e.children.length);return hojas};
  let mensual=0;
  function sim(){const p=+slider.value;etq.textContent=p+'%';res.textContent=`Ahorras ${money(mensual*12*p/100)} al año`;}
  function render(){
    const d=Store.get(),h=d.movimientos.filter(m=>m.esMicrogasto&&m.tipo==='gasto'&&m.fecha.startsWith(local(new Date()).slice(0,7)));
    mensual=h.reduce((s,m)=>s+m.monto,0);
    const mes=new Date().toLocaleDateString('es',{month:'long'});$$('span',resumen).find(s=>/^[A-ZÁ-Ú][a-zá-ú]+$/.test(s.textContent.trim())).textContent=mes[0].toUpperCase()+mes.slice(1);
    $('h2 span',resumen).textContent=money(mensual);
    $$('span',resumen).find(s=>/año$/.test(s.textContent.trim())).textContent=money(mensual*12)+'/año';
    const gr=Object.values(h.reduce((o,m)=>{const k=(m.nota||m.categoria).toLowerCase();(o[k]??={n:m.nota||m.categoria,t:0,c:0}).t+=m.monto;o[k].c++;return o},{})).sort((a,b)=>b.t-a.t).slice(0,3);
    $$('span',habitos).find(s=>/hábitos?$/.test(s.textContent.trim())).textContent=gr.length+(gr.length===1?' hábito':' hábitos');
    lista.innerHTML='';
    const sem=Math.max(1,new Date().getDate()/7);
    gr.forEach(g=>{const n=molde.cloneNode(true),f=$$('*',n).filter(e=>!e.children.length),ic=f.find(e=>e.classList.contains('material-symbols-outlined')),t=f.filter(e=>e!==ic);
      ic.textContent=/caf/i.test(g.n)?'coffee':/deliver|pedido/i.test(g.n)?'delivery_dining':'shopping_bag';
      t[0].textContent=g.n;t[1].textContent=`${Math.round(g.c/sem*10)/10}x/sem`;t[2].textContent=money(g.t)+'/mes';lista.append(n);});
    if(!gr.length)lista.textContent='Marca gastos con la etiqueta «microgasto» y aparecerán aquí.';
    // Reto semanal
    const r=d.reto,hechos=r.dias.filter(Boolean).length;
    $('h2',reto).textContent='Reto semanal activo: '+r.nombre;
    $$('span',reto).find(s=>/días completados/.test(s.textContent)).textContent=`${hechos}/7 días completados`;
    $('[style*="width"]',reto).style.width=(hechos/7*100)+'%';
    dias.forEach((c,i)=>{const [a,b]=cl[r.dias[i]?0:1];c.className=a;c.lastElementChild.className=b;c.lastElementChild.textContent=r.dias[i]?'check_circle':'radio_button_unchecked';c.style.cursor='pointer';c.setAttribute('role','button');c.tabIndex=0;
      c.onclick=()=>{r.dias[i]^=1;Store.save()};c.onkeydown=e=>{if(e.key==='Enter')c.onclick()};});
    sim();
  }
  slider.oninput=sim;botones.forEach(b=>b.onclick=()=>{slider.value=b.dataset.pct;sim()});
  $('h2',reto).style.cursor='pointer';$('h2',reto).onclick=()=>UI.form('Nuevo reto',[['n','Nombre del reto','text','']],f=>{Store.get().reto={nombre:f.n,dias:[0,0,0,0,0,0,0]};Store.save();});
  document.addEventListener('datos',render);render();
});
