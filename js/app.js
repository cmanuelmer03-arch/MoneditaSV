// Sesión y botones globales
const App={ready(fn){Store.cargar().then(okS=>{if(!okS)return location.replace('login.html');
  document.querySelector('[data-user]').textContent=Store.get().user.name;
  document.querySelectorAll('[data-nuevo]').forEach(b=>b.onclick=()=>UI.movimiento(b.dataset.nuevo));
  document.getElementById('salir').onclick=Store.salir;
  document.getElementById('pdf').onclick=PDF.elegir;
  const t=document.querySelector('table'); if(t)t.parentElement.style.overflowX='auto';
  fn(); mostrar();});}};
document.addEventListener('click',e=>{const a=e.target.closest('nav a'); if(a){e.preventDefault();Store.flush().then(()=>location.href=a.href);}});
