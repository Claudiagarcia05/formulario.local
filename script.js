const validaciones={
    nombre:{expReg:/^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+$/,msg:'Debe comenzar con mayúscula y solo letras'},
    apellidos:{expReg:/^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?: [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?$/,msg:'Máximo dos apellidos con mayúscula'},
    dni:{expReg:/^[0-9]{8}[A-Z]$|^[XYZ][0-9]{7}[A-Z]$/i,msg:'Formato DNI',
        validar(v){if(!this.expReg.test(v))return false;const l='TRWAGMYFPDXBNJZSQVHLCKE',n=/^[0-9]/.test(v)?v.slice(0,8):'XYZ'.indexOf(v[0].toUpperCase())+v.slice(1,8);return l[n%23]===v[8].toUpperCase();}},
    fechaNacimiento:{expReg:/^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/(19|20)\d{2}$/,msg:'Formato: DD/MM/AAAA',
        validar(v){if(!this.expReg.test(v))return false;const[d,m,a]=v.split('/').map(Number),f=new Date(a,m-1,d);return f.getDate()===d&&f.getMonth()===m-1&&f<=new Date();}},
    codigoPostal:{expReg:/^(0[1-9]|[1-4][0-9]|5[0-2])\d{3}$/,msg:'CP incorrecto'},
    email:{expReg:/^[^\s@]+@[^\s@]+\.[^\s@]+$/,msg:'Email inválido'},
    telefonoFijo:{expReg:/^[98]\d{8}$/,msg:'Tel fijo inválido'},
    telefonoMovil:{expReg:/^[67]\d{8}$/,msg:'Tel móvil inválido'},
    iban:{expReg:/^ES\d{2}( \d{4}){2} \d{2} \d{10}$|^ES\d{22}$/,msg:'IBAN incorrecto',
        validar:v=>/^ES\d{22}$/.test(v.replace(/\s/g,''))},
    tarjetaCredito:{expReg:/^(\d{4}\s?){4}$/,msg:'Tarjeta inválida',
        validar:v=>v.replace(/\s/g,'').length===16},
    password:{expReg:/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{12,}$/,msg:'Password débil'}
};

const f=document.querySelector('#registrationForm'),campos=Object.keys(validaciones),
cfg={urlJson:'datos.json',urlPhp:'procesar.php',urlBD:'basedatos.php'},
q=s=>document.querySelector(s);

const msg=(m,t='info')=>{
    document.querySelectorAll('.status-message').forEach(e=>e.remove());
    const d=document.createElement('div');d.className=`status-message status-${t}`;d.textContent=m;f.after(d);
    setTimeout(()=>d.remove(),5000);
};

const limpiar=()=>{
    document.querySelectorAll('.form-input').forEach(c=>c.value='');
    document.querySelectorAll('.valid,.invalid,.error-message').forEach(e=>e.classList.remove('valid','invalid','show'));
};

const actualizar=(c,val,m)=>{const e=c.parentNode.querySelector('.error-message');c.classList.toggle('valid',val);
    c.classList.toggle('invalid',!val);e.textContent=val?'':m;e.classList.toggle('show',!val);};

const validarCampo=id=>{
    const c=q('#'+id),v=c.value.trim(),r=validaciones[id];
    if(id==='repetirPassword'){const ok=v===q('#password').value&&v!=='';return actualizar(c,ok,'No coinciden'),ok;}
    if(!r)return actualizar(c,false,'Error interno'),false;
    const ok=r.validar?r.validar(v):r.expReg.test(v);return actualizar(c,ok,r.msg),ok;
};

const validarTodo=()=>campos.every(validarCampo)&&validarCampo('repetirPassword');

const preparar=()=>({nombre:nombre.value,apellido:apellidos.value,dni:dni.value,fecha:fechaNacimiento.value,
    cp:codigoPostal.value,correo:email.value,teléfono:telefonoFijo.value,móvil:telefonoMovil.value,
    tarjeta:tarjetaCredito.value.replace(/\s/g,''),iban:iban.value.replace(/\s/g,''),contraseña:password.value});

const poblar=d=>{
    const m={nombre:'nombre',apellido:'apellidos',dni:'dni',fecha:'fechaNacimiento',cp:'codigoPostal',
        correo:'email',teléfono:'telefonoFijo',móvil:'telefonoMovil',tarjeta:'tarjetaCredito',iban:'iban',contraseña:'password'};
    for(const[k,id]of Object.entries(m))if(q('#'+id)&&d[k])q('#'+id).value=d[k],setTimeout(()=>validarCampo(id),50);
    if(d.contraseña)repetirPassword.value=d.contraseña,setTimeout(()=>validarCampo('repetirPassword'),50);
};

const enviar=async(url,body)=>{
    const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    return r.json();
};

document.addEventListener('DOMContentLoaded',()=>{
    [...campos,'repetirPassword'].forEach(id=>{
        const c=q('#'+id);c?.addEventListener('blur',()=>validarCampo(id));
        c?.addEventListener('input',()=>c.classList.remove('valid','invalid'));
    });

    q('#guardarBtn').onclick=()=>{
        if(!validarTodo())return msg('Corrige errores','error');
        const u=preparar(),us=JSON.parse(localStorage.getItem('usuariosTienda')||'[]');
        if(us.some(x=>x.correo===u.correo))return msg('Email repetido','error');
        us.push(u);localStorage.setItem('usuariosTienda',JSON.stringify(us));limpiar();msg('Guardado','success');
    };

    q('#recuperarBtn').onclick=()=>{
        const us=JSON.parse(localStorage.getItem('usuariosTienda')||'[]');if(!us.length)return msg('Sin datos');
        poblar(us.at(-1));msg('Recuperado','success');
    };

    q('#obtenerJsonBtn').onclick=async()=>{
        try{msg('Cargando JSON...');const r=await fetch(cfg.urlJson);poblar(await r.json());msg('OK');}
        catch(e){msg(e.message,'error');}
    };

    q('#publicarPhpBtn').onclick=async()=>{
        if(!validarTodo())return msg('Corrige errores','error');
        try{msg('Enviando...');await enviar(cfg.urlPhp,preparar());limpiar();msg('Enviado','success');}
        catch(e){msg(e.message,'error');}
    };

    q('#obtenerPhpBtn').onclick=async()=>{
        try{msg('Solicitando...');const r=await fetch(cfg.urlPhp);poblar(await r.json());msg('OK');}
        catch(e){msg(e.message,'error');}
    };

    q('#publicarDbBtn').onclick=async()=>{
        if(!validarTodo())return msg('Corrige errores','error');
        try{msg('Guardando BD...');const j=await enviar(cfg.urlBD,{action:'guardar',...preparar()});
            if(!j.success)return msg(j.message,'error');limpiar();msg('Guardado BD','success');}
        catch(e){msg(e.message,'error');}
    };

    q('#obtenerDbBtn').onclick=async()=>{
        const d=dni.value.trim();if(!d)return msg('Ingresa DNI','error');
        try{msg('Buscando...');const r=await fetch(`${cfg.urlBD}?dni=${d}`);const j=await r.json();
            j.data?(poblar(j.data),msg('OK')):msg('No encontrado','error');}
        catch(e){msg(e.message,'error');}
    };

    f.onsubmit=e=>e.preventDefault();
});