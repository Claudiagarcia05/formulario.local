<?php

    $servername = "localhost";
    $username = "usuario_tienda";
    $password = "1979";
    $dbname = "tienda_online";

    // Crear conexión
    $conn = new mysqli($servername, $username, $password, $dbname);

    // Verificar conexión
    if ($conn->connect_error) {
        die("Conexión fallida: " . $conn->connect_error);
    }
    echo "Conexión exitosa a la base de datos 'tienda_online'";

    // Verificar tabla
    $sql = "CREATE TABLE IF NOT EXISTS usuarios (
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

    if ($conn->query($sql) === TRUE) {
        echo "<br>Tabla 'usuarios' creada/verificada correctamente";
    } else {
        echo "<br>Error creando tabla: " . $conn->error;
    }

    $conn->close();

?>