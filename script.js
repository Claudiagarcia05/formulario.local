// Objeto con validaciones usando expresiones regulares
const validaciones = {
    nombre: {
        regex: /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+$/,
        mensaje: 'Debe comenzar con mayúscula y contener solo letras'
    },
    apellidos: {
        regex: /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?: [A-ZÁÉÍÓÚÑ][a-záéíóúñ]+)?$/,
        mensaje: 'Máximo dos apellidos separados por espacio, cada uno comenzando con mayúscula'
    },
    dni: {
        regex: /^[0-9]{8}[A-Z]$|^[XYZ][0-9]{7}[A-Z]$/i,
        mensaje: 'Formato válido: 12345678A o X1234567A',
        validar(v) {
            if (!this.regex.test(v)) return false;
            const letras = 'TRWAGMYFPDXBNJZSQVHLCKE';
            let num = /^[0-9]/.test(v) ? v.slice(0,8) : 'XYZ'.indexOf(v[0].toUpperCase()) + v.slice(1,8);
            return letras[num % 23] === v[8].toUpperCase();
        }
    },
    fechaNacimiento: {
        regex: /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/(19|20)\d{2}$/,
        mensaje: 'Formato: DD/MM/AAAA',
        validar(v) {
            if (!this.regex.test(v)) return false;
            const [d,m,a] = v.split('/').map(Number);
            const fecha = new Date(a, m - 1, d);
            return fecha.getDate() === d && fecha.getMonth() === m - 1 && fecha <= new Date();
        }
    },
    codigoPostal: { 
        regex: /^(0[1-9]|[1-4][0-9]|5[0-2])\d{3}$/, 
        mensaje: '5 dígitos numéricos' 
    },
    email: { 
        regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, 
        mensaje: 'Formato de email válido' 
    },
    telefonoFijo: { 
        regex: /^[98]\d{8}$/, 
        mensaje: '9 dígitos comenzando por 9 o 8' 
    },
    telefonoMovil: { 
        regex: /^[67]\d{8}$/, 
        mensaje: '9 dígitos comenzando por 6 o 7' 
    },
    iban: {
        regex: /^ES\d{2}( \d{4}){2} \d{2} \d{10}$|^ES\d{22}$/,
        mensaje: 'Formato: ESXX XXXX XXXX XX XXXXXXXXXX',
        validar(v) { return /^ES\d{22}$/.test(v.replace(/\s/g,'')); }
    },
    tarjetaCredito: {
        regex: /^(\d{4}\s?){4}$/,
        mensaje: '16 dígitos, puede tener espacios',
        validar(v) { return v.replace(/\s/g,'').length === 16; }
    },
    password: {
        regex: /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-{}\[\]|<>,.?/]).{12,}$/,
        mensaje: 'Mínimo 12 caracteres, con letras, números y especial'
    }
};

// Configuración inicial
const formulario = document.querySelector('#registrationForm');
const campos = Object.keys(validaciones);
const botones = {
    guardar: document.querySelector('#guardarBtn'),
    recuperar: document.querySelector('#recuperarBtn')
};

// Configuración de URLs del servidor (ajustar según la configuración del servidor)
const serverConfig = {
    jsonUrl: 'datos.json',
    phpUrl: 'procesar.php',
    dbUrl: 'basedatos.php'
};

// Función para mostrar mensajes de estado
const mostrarMensaje = (mensaje, tipo = 'info') => {
    // Eliminar mensajes anteriores
    const mensajesAnteriores = document.querySelectorAll('.status-message');
    mensajesAnteriores.forEach(msg => msg.remove());
    
    // Crear nuevo mensaje
    const mensajeElemento = document.createElement('div');
    mensajeElemento.className = `status-message status-${tipo}`;
    mensajeElemento.textContent = mensaje;
    
    // Insertar después del formulario
    formulario.parentNode.insertBefore(mensajeElemento, formulario.nextSibling);
    
    // Auto-eliminar después de 5 segundos
    setTimeout(() => {
        if (mensajeElemento.parentNode) {
            mensajeElemento.parentNode.removeChild(mensajeElemento);
        }
    }, 5000);
};

// Función para limpiar el formulario
const limpiarFormulario = () => {
    document.querySelectorAll('.form-input').forEach(campo => {
        campo.value = '';
        campo.classList.remove('valid', 'invalid');
    });
    document.querySelectorAll('.error-message').forEach(error => {
        error.classList.remove('show');
    });
};

// Función para actualizar estado visual del campo
const actualizarEstadoCampo = (campo, esValido, mensaje) => {
    const error = campo.parentNode.querySelector('.error-message');
    campo.classList.toggle('valid', esValido);
    campo.classList.toggle('invalid', !esValido);
    error.textContent = esValido ? '' : mensaje;
    error.classList.toggle('show', !esValido);
};

// Validar campo individual
const validarCampo = (id) => {
    const campo = document.querySelector(`#${id}`);
    const valor = campo.value.trim();
    
    if (id === 'repetirPassword') {
        const esValido = valor === document.querySelector('#password').value && valor !== '';
        actualizarEstadoCampo(campo, esValido, 'Las contraseñas deben coincidir');
        return esValido;
    }
    
    const regla = validaciones[id];
    const esValido = regla.validar ? regla.validar(valor) : regla.regex.test(valor);
    actualizarEstadoCampo(campo, esValido, regla.mensaje);
    return esValido;
};

// Validar formulario completo
const validarFormularioCompleto = () => {
    const todosValidos = campos.every(validarCampo) && validarCampo('repetirPassword');
    
    if (todosValidos) {
        document.querySelectorAll('.form-input').forEach(campo => {
            campo.classList.add('valid');
            campo.classList.remove('invalid');
        });
    }
    
    return todosValidos;
};

// Crear objeto JSON con datos del formulario
const obtenerDatosFormulario = () => {
    const datos = {};
    campos.forEach(id => datos[id] = document.querySelector(`#${id}`).value.trim());
    datos.repetirPassword = document.querySelector('#repetirPassword').value.trim();
    return datos;
};

// Función para preparar datos según el formato requerido
const prepararDatosParaServidor = () => {
    return {
        "nombre": document.querySelector('#nombre').value.trim(),
        "apellido": document.querySelector('#apellidos').value.trim(),
        "dni": document.querySelector('#dni').value.trim(),
        "fecha": document.querySelector('#fechaNacimiento').value.trim(),
        "cp": document.querySelector('#codigoPostal').value.trim(),
        "correo": document.querySelector('#email').value.trim(),
        "teléfono": document.querySelector('#telefonoFijo').value.trim(),
        "móvil": document.querySelector('#telefonoMovil').value.trim(),
        "tarjeta": document.querySelector('#tarjetaCredito').value.replace(/\s/g, ''),
        "iban": document.querySelector('#iban').value.replace(/\s/g, ''),
        "contraseña": document.querySelector('#password').value.trim()
    };
};

// Función para poblar el formulario con datos recibidos
const poblarFormularioConDatos = (datos) => {
    // Mapeo de campos del servidor a campos del formulario
    const mapeoCampos = {
        "nombre": "nombre",
        "apellido": "apellidos",
        "dni": "dni",
        "fecha": "fechaNacimiento",
        "cp": "codigoPostal",
        "correo": "email",
        "teléfono": "telefonoFijo",
        "móvil": "telefonoMovil",
        "tarjeta": "tarjetaCredito",
        "iban": "iban",
        "contraseña": "password"
    };
    
    Object.entries(mapeoCampos).forEach(([claveServidor, idCampo]) => {
        const campo = document.querySelector(`#${idCampo}`);
        if (campo && datos[claveServidor]) {
            campo.value = datos[claveServidor];
            // Validar campo después de asignar valor
            setTimeout(() => validarCampo(idCampo), 100);
        }
    });
    
    // También poblar repetir contraseña
    const repetirPassword = document.querySelector('#repetirPassword');
    if (repetirPassword && datos.contraseña) {
        repetirPassword.value = datos.contraseña;
        setTimeout(() => validarCampo('repetirPassword'), 100);
    }
};

// Guardar en localStorage
const guardarDatos = () => {
    if (!validarFormularioCompleto()) {
        alert('Corrige los errores antes de guardar.');
        return;
    }

    const usuario = obtenerDatosFormulario();
    const usuarios = JSON.parse(localStorage.getItem('usuariosTienda') || '[]');
    
    if (usuarios.some(u => u.email === usuario.email)) {
        alert('Email ya registrado.');
        return;
    }
    
    usuarios.push(usuario);
    localStorage.setItem('usuariosTienda', JSON.stringify(usuarios));
    
    formulario.reset();
    document.querySelectorAll('.form-input').forEach(campo => campo.classList.remove('valid', 'invalid'));
    document.querySelectorAll('.error-message').forEach(error => error.classList.remove('show'));
    
    alert('Datos guardados correctamente en localStorage.');
    console.log('Usuario guardado:', usuario);
    console.log('Total usuarios:', usuarios.length);
};

// Recuperar de localStorage
const recuperarDatos = () => {
    try {
        const usuarios = JSON.parse(localStorage.getItem('usuariosTienda') || '[]');
        
        if (usuarios.length === 0) {
            alert('No hay usuarios guardados.');
            return;
        }
        
        const ultimoUsuario = usuarios[usuarios.length - 1];
        
        Object.entries(ultimoUsuario).forEach(([clave, valor]) => {
            const campo = document.querySelector(`#${clave}`);
            if (campo) {
                campo.value = valor;
                setTimeout(() => validarCampo(clave), 100);
            }
        });
        
        alert('Datos recuperados correctamente de localStorage.');
        console.log('Último usuario recuperado:', ultimoUsuario);
    } catch (error) {
        console.error('Error al recuperar datos:', error);
        alert('Error al recuperar los datos.');
    }
};

// 1. Obtener desde .json (GET .json)
const obtenerDesdeJson = async () => {
    try {
        mostrarMensaje('Cargando datos desde JSON...', 'info');
        
        const respuesta = await fetch(serverConfig.jsonUrl);
        
        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }
        
        const datos = await respuesta.json();
        
        // Poblar formulario con datos recibidos
        poblarFormularioConDatos(datos);
        
        mostrarMensaje('Datos cargados correctamente desde JSON', 'success');
        
    } catch (error) {
        console.error('Error al obtener datos JSON:', error);
        mostrarMensaje(`Error al cargar datos: ${error.message}`, 'error');
    }
};

// 2. Publicar en .php (POST)
const publicarEnPhp = async () => {
    try {
        // Validar formulario antes de enviar
        if (!validarFormularioCompleto()) {
            mostrarMensaje('Corrige los errores antes de enviar', 'error');
            return;
        }
        
        mostrarMensaje('Enviando datos al servidor PHP...', 'info');
        
        const datos = prepararDatosParaServidor();
        
        const respuesta = await fetch(serverConfig.phpUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(datos)
        });
        
        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }
        
        const resultado = await respuesta.json();
        
        // Limpiar formulario después del envío exitoso
        limpiarFormulario();
        
        mostrarMensaje('Datos enviados correctamente al servidor PHP', 'success');
        console.log('Respuesta del servidor:', resultado);
        
    } catch (error) {
        console.error('Error al enviar datos a PHP:', error);
        mostrarMensaje(`Error al enviar datos: ${error.message}`, 'error');
    }
};

// 3. Obtener desde .php (GET .php)
const obtenerDesdePhp = async () => {
    try {
        mostrarMensaje('Solicitando datos desde PHP...', 'info');
        
        const respuesta = await fetch(serverConfig.phpUrl);
        
        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }
        
        const datos = await respuesta.json();
        
        // Poblar formulario con datos recibidos
        poblarFormularioConDatos(datos);
        
        mostrarMensaje('Datos recibidos correctamente desde PHP', 'success');
        
    } catch (error) {
        console.error('Error al obtener datos de PHP:', error);
        mostrarMensaje(`Error al obtener datos: ${error.message}`, 'error');
    }
};

// 4. Publicar base de datos (POST + SQL)
const publicarEnBaseDatos = async () => {
    try {
        // Validar formulario antes de enviar
        if (!validarFormularioCompleto()) {
            mostrarMensaje('Corrige los errores antes de enviar', 'error');
            return;
        }
        
        mostrarMensaje('Guardando datos en base de datos...', 'info');
        
        const datos = prepararDatosParaServidor();
        
        const respuesta = await fetch(serverConfig.dbUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                action: 'guardar',
                ...datos
            })
        });
        
        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }
        
        const resultado = await respuesta.json();
        
        if (resultado.success) {
            // Limpiar formulario después del envío exitoso
            limpiarFormulario();
            mostrarMensaje('Datos guardados correctamente en la base de datos', 'success');
        } else {
            throw new Error(resultado.message || 'Error desconocido del servidor');
        }
        
        console.log('Respuesta del servidor:', resultado);
        
    } catch (error) {
        console.error('Error al guardar en base de datos:', error);
        mostrarMensaje(`Error al guardar datos: ${error.message}`, 'error');
    }
};

// 5. Obtener base de datos (GET + SQL)
const obtenerDesdeBaseDatos = async () => {
    try {
        const dni = document.querySelector('#dni').value.trim();
        
        if (!dni) {
            mostrarMensaje('Ingresa un DNI para buscar en la base de datos', 'error');
            return;
        }
        
        mostrarMensaje(`Buscando datos para DNI: ${dni}...`, 'info');
        
        const respuesta = await fetch(`${serverConfig.dbUrl}?dni=${encodeURIComponent(dni)}`);
        
        if (!respuesta.ok) {
            throw new Error(`Error HTTP: ${respuesta.status}`);
        }
        
        const resultado = await respuesta.json();
        
        if (resultado.success && resultado.data) {
            // Poblar formulario con datos recibidos
            poblarFormularioConDatos(resultado.data);
            mostrarMensaje('Datos recuperados correctamente de la base de datos', 'success');
        } else {
            mostrarMensaje(resultado.message || 'No se encontraron datos para ese DNI', 'error');
        }
        
    } catch (error) {
        console.error('Error al obtener datos de la base de datos:', error);
        mostrarMensaje(`Error al obtener datos: ${error.message}`, 'error');
    }
};

// Configurar eventos
const configurarEventos = () => {
    // Eventos para campos
    [...campos, 'repetirPassword'].forEach(id => {
        const campo = document.querySelector(`#${id}`);
        campo.addEventListener('blur', () => validarCampo(id));
        campo.addEventListener('input', () => campo.classList.remove('valid', 'invalid'));
    });
    
    // Eventos para botones originales
    botones.guardar.addEventListener('click', guardarDatos);
    botones.recuperar.addEventListener('click', recuperarDatos);
    
    // Eventos para nuevos botones
    document.querySelector('#obtenerJsonBtn').addEventListener('click', obtenerDesdeJson);
    document.querySelector('#publicarPhpBtn').addEventListener('click', publicarEnPhp);
    document.querySelector('#obtenerPhpBtn').addEventListener('click', obtenerDesdePhp);
    document.querySelector('#publicarDbBtn').addEventListener('click', publicarEnBaseDatos);
    document.querySelector('#obtenerDbBtn').addEventListener('click', obtenerDesdeBaseDatos);
    
    // Prevenir comportamiento por defecto del formulario
    formulario.addEventListener('submit', (e) => e.preventDefault());
};

// Inicializar aplicación
document.addEventListener('DOMContentLoaded', () => {
    configurarEventos();
    const usuarios = JSON.parse(localStorage.getItem('usuariosTienda') || '[]');
    console.log(`Sistema inicializado. Usuarios cargados: ${usuarios.length}`);
    console.log('Usuarios guardados:', usuarios);
});