<?php

    $servidor = "localhost";
    $usuario = "usuario_tienda";
    $contrasena = "1979";
    $basededatos = "tienda_online";

    $conexion = new mysqli($servidor, $usuario, $contrasena, $basededatos);

    if ($conexion->connect_error) {
        die("Conexión fallida: " . $conexion->connect_error);
    }
    echo "Conexión exitosa a la base de datos 'tienda_online'<br>";

    $sql_crear_tabla = "CREATE TABLE IF NOT EXISTS usuarios (
        dni VARCHAR(9) PRIMARY KEY,
        nombre VARCHAR(50) NOT NULL,
        apellido VARCHAR(100) NOT NULL,
        fecha_nacimiento VARCHAR(10) NOT NULL,
        codigo_postal VARCHAR(5) NOT NULL,
        email VARCHAR(100) NOT NULL,
        telefono_fijo VARCHAR(9),
        telefono_movil VARCHAR(9) NOT NULL,
        tarjeta_credito VARCHAR(16) NOT NULL,
        iban VARCHAR(24) NOT NULL,
        contraseña VARCHAR(255) NOT NULL,
        fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )";

    if ($conexion->query($sql_crear_tabla) === TRUE) {
        echo "Tabla 'usuarios' creada/verificada correctamente<br>";
        
        $sql_verificar = "SELECT COUNT(*) as total FROM usuarios";
        $resultado = $conexion->query($sql_verificar);
        $fila = $resultado->fetch_assoc();
        
        if ($fila['total'] == 0) {
            $sql_insertar = "INSERT INTO usuarios (dni, nombre, apellido, fecha_nacimiento, codigo_postal, email, telefono_fijo, telefono_movil, tarjeta_credito, iban, contraseña) 
                           VALUES ('12345678X', 'Pepe', 'López Pérez', '22/09/2000', '35500', 'pepe@gmail.com', '928666666', '666999666', '4539955085883327', 'ES7921000813610123456789', 'Pepe1234567890')";
            
            if ($conexion->query($sql_insertar) === TRUE) {
                echo "Datos de ejemplo insertados correctamente<br>";
            } else {
                echo "Error insertando datos: " . $conexion->error . "<br>";
            }
        }
    } else {
        echo "Error creando tabla: " . $conexion->error . "<br>";
    }

    $conexion->close();

?>