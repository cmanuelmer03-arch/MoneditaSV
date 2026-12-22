// Oculta la página hasta que Tailwind genere los estilos y los datos estén listos
document.documentElement.style.cssText='background:#101419;visibility:hidden';
window.mostrar=()=>{const t=Date.now();(function f(){
  if(!document.querySelector('script[src*="cdn.tailwindcss"]')||[...document.querySelectorAll('style')].some(s=>s.textContent.includes('--tw-'))||Date.now()-t>4000) document.documentElement.style.visibility='';
  else requestAnimationFrame(f);})();};
