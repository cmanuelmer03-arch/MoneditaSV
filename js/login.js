const f=document.getElementById('f'),err=document.getElementById('err');
f.onsubmit=async e=>{e.preventDefault();err.textContent='';const crear=e.submitter.value==='crear',btns=f.querySelectorAll('button');btns.forEach(b=>b.disabled=true);
  try{if(await Store[crear?'registrar':'entrar'](f.u.value.trim(),f.p.value))return location.replace('index.html');
    err.textContent='Revisa tu correo para confirmar la cuenta y luego entra.';}
  catch(x){err.textContent=x.message;}
  btns.forEach(b=>b.disabled=false);};
mostrar();
