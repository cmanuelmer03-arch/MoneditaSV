// Cuentas y datos en Supabase (cada usuario solo accede a su fila gracias a RLS)
const CATS=['Comida','Transporte','Casa','Ocio','Salud','Suscripciones','Salario','Otros'];
const Store=(()=>{
  const URL_SB='https://fmtgremdekjpkoiguqdt.supabase.co';
  const KEY='sb_publishable_ommgTnXpOAsbmJ4H6ivpgQ_RsVywXW_'; // clave pública: nunca poner aquí la secreta
  const SES='moneditasv_sb';
  let data,version,cola=Promise.resolve();
  const ses=()=>JSON.parse(localStorage.getItem(SES)||'null');
  async function api(ruta,{method='GET',body,token,prefer}={}){
    const r=await fetch(URL_SB+ruta,{method,cache:'no-store',headers:{apikey:KEY,'Content-Type':'application/json',...(token&&{Authorization:'Bearer '+token}),...(prefer&&{Prefer:prefer})},body:body&&JSON.stringify(body)});
    const j=await r.json().catch(()=>null);
    if(!r.ok)throw Object.assign(new Error(j?.msg||j?.error_description||j?.message||'Error '+r.status),{status:r.status});
    return j;}
  const guardarSesion=j=>localStorage.setItem(SES,JSON.stringify({token:j.access_token,refresh:j.refresh_token,expira:Date.now()+j.expires_in*1000,
    nombre:j.user.user_metadata?.nombre||j.user.email.split('@')[0]}));
  async function token(){let s=ses(); if(!s)throw new Error('Sin sesión');
    if(Date.now()>s.expira-60000){guardarSesion(await api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:s.refresh}}));s=ses();}
    return s.token;}
  const vacio=name=>({version:1,user:{name,currency:'USD'},settings:{alertaPresupuestoPct:80,alerta:true,umbral:5},categorias:CATS,
    movimientos:[],presupuestos:[],metas:[],aportes:[],reto:{nombre:'Semana sin delivery',dias:[0,0,0,0,0,0,0]}});
  async function leer(){const t=await token();
    let f=await api('/rest/v1/finanzas?select=datos,actualizado',{token:t});
    if(!f.length)f=await api('/rest/v1/finanzas',{method:'POST',token:t,prefer:'return=representation',body:{datos:vacio(ses().nombre)}});
    data=f[0].datos;version=f[0].actualizado;}
  // Solo sobrescribe si nadie guardó desde otro dispositivo
  function save(){cola=cola.then(async()=>{
      const f=await api('/rest/v1/finanzas?actualizado=eq.'+encodeURIComponent(version),{method:'PATCH',token:await token(),prefer:'return=representation',body:{datos:data,actualizado:new Date().toISOString()}});
      if(f.length){version=f[0].actualizado;return;}
      await leer();document.dispatchEvent(new Event('datos'));alert('Había cambios hechos en otro dispositivo. Se cargaron; repite tu último cambio.');
    }).catch(e=>{console.error(e);alert('No se pudo guardar: revisa tu conexión y recarga la página.')});
    document.dispatchEvent(new Event('datos'));}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&data)cola=cola.then(leer).then(()=>document.dispatchEvent(new Event('datos'))).catch(console.error);});
  return {
    async registrar(email,pass){const j=await api('/auth/v1/signup',{method:'POST',body:{email,password:pass}});
      if(!j.access_token)return false; guardarSesion(j);return true;},
    async entrar(email,pass){guardarSesion(await api('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password:pass}}));return true;},
    async cargar(){if(!ses())return false;
      try{await leer();return true}catch(e){console.error(e);
        if(e.status===400||e.status===401){localStorage.removeItem(SES);return false;}
        document.documentElement.style.visibility='';alert('No se pudieron cargar tus datos: '+e.message);return new Promise(()=>{});}},
    async salir(){await cola;try{await api('/auth/v1/logout?scope=local',{method:'POST',token:await token()})}catch(e){console.error(e)}localStorage.removeItem(SES);location.replace('login.html')},
    get:()=>data, save, flush:()=>cola,
    upsert(m){const i=data.movimientos.findIndex(x=>x.id===m.id); i<0?data.movimientos.push(m):data.movimientos[i]=m; save();},
    remove(id){data.movimientos=data.movimientos.filter(x=>x.id!==id);save();}};
})();
