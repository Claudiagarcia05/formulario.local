<?php

    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        exit(0);
    }

    $servidor = "localhost";
    $usuario = "usuario_tienda";
    $contrasena = "1979";
    $basededatos = "tienda_online";

    $conexion = new mysqli($servidor, $usuario, $contrasena, $basededatos);

    if ($conexion->connect_error) {
        http_response_code(500);
        echo json_encode([
            'exito' => false,
            'mensaje' => 'Error de conexión a la base de datos'
        ]);
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $datos_json = file_get_contents('php://input');
        $entrada = json_decode($datos_json, true);
        
        if ($entrada === null) {
            http_response_code(400);
            echo json_encode([
                'exito' => false,
                'mensaje' => 'JSON inválido recibido'
            ]);
            exit;
        }
        
        if (!isset($entrada['action']) || $entrada['action'] !== 'guardar') {
            echo json_encode([
                'exito' => false,
                'mensaje' => 'Acción no válida'
            ]);
            exit;
        }
        
        $campos_requeridos = ['nombre', 'apellido', 'dni', 'fecha', 'cp', 'correo', 'móvil', 'tarjeta', 'iban', 'contraseña'];
        foreach ($campos_requeridos as $campo) {
            if (!isset($entrada[$campo]) || empty($entrada[$campo])) {
                echo json_encode([
                    'exito' => false,
                    'mensaje' => "Falta el campo requerido: $campo"
                ]);
                exit;
            }
        }
        
        $dni = $entrada['dni'];
        $nombre = $entrada['nombre'];
        $apellido = $entrada['apellido'];
        $fecha = $entrada['fecha'];
        $cp = $entrada['cp'];
        $correo = $entrada['correo'];
        $telefono = $entrada['teléfono'] ?? '';
        $movil = $entrada['móvil'];
        $tarjeta = str_replace(' ', '', $entrada['tarjeta']);
        $iban = str_replace(' ', '', $entrada['iban']);
        $contrasena_usuario = $entrada['contraseña'];
        
        try {
            $sql_verificar = "SELECT dni FROM usuarios WHERE dni = ?";
            $sentencia_verificar = $conexion->prepare($sql_verificar);
            $sentencia_verificar->bind_param("s", $dni);
            $sentencia_verificar->execute();
            $sentencia_verificar->store_result();
            $existe = $sentencia_verificar->num_rows > 0;
            $sentencia_verificar->close();
            
            if ($existe) {
                $sql = "UPDATE usuarios SET 
                        nombre = ?, 
                        apellido = ?, 
                        fecha_nacimiento = ?, 
                        codigo_postal = ?, 
                        email = ?, 
                        telefono_fijo = ?, 
                        telefono_movil = ?, 
                        tarjeta_credito = ?, 
                        iban = ?, 
                        contraseña = ? 
                        WHERE dni = ?";
                
                $sentencia = $conexion->prepare($sql);
                $sentencia->bind_param(
                    "sssssssssss",
                    $nombre,
                    $apellido,
                    $fecha,
                    $cp,
                    $correo,
                    $telefono,
                    $movil,
                    $tarjeta,
                    $iban,
                    $contrasena_usuario,
                    $dni
                );
                $accion = "actualizado";
            } else {
                $sql = "INSERT INTO usuarios (dni, nombre, apellido, fecha_nacimiento, codigo_postal, email, telefono_fijo, telefono_movil, tarjeta_credito, iban, contraseña) 
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
                
                $sentencia = $conexion->prepare($sql);
                $sentencia->bind_param(
                    "sssssssssss",
                    $dni,
                    $nombre,
                    $apellido,
                    $fecha,
                    $cp,
                    $correo,
                    $telefono,
                    $movil,
                    $tarjeta,
                    $iban,
                    $contrasena_usuario
                );
                $accion = "guardado";
            }
            
            if ($sentencia->execute()) {
                echo json_encode([
                    'exito' => true,
                    'mensaje' => "Usuario $accion correctamente en la base de datos",
                    'dni' => $dni,
                    'accion' => $accion
                ]);
            } else {
                throw new Exception("Error en la operación de base de datos");
            }
            
            $sentencia->close();
            
        } catch (Exception $error) {
            http_response_code(500);
            echo json_encode([
                'exito' => false,
                'mensaje' => 'Error en el servidor: ' . $error->getMessage()
            ]);
        }
        
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        if (!isset($_GET['dni']) || empty($_GET['dni'])) {
            echo json_encode([
                'exito' => false,
                'mensaje' => 'Se requiere el parámetro DNI'
            ]);
            exit;
        }
        
        $dni = $_GET['dni'];
        
        $sql = "SELECT * FROM usuarios WHERE dni = ?";
        $sentencia = $conexion->prepare($sql);
        $sentencia->bind_param("s", $dni);
        
        if ($sentencia->execute()) {
            $resultado = $sentencia->get_result();
            
            if ($resultado->num_rows > 0) {
                $usuario = $resultado->fetch_assoc();
                
                $datos_formateados = [
                    "nombre" => $usuario['nombre'],
                    "apellido" => $usuario['apellido'],
                    "dni" => $usuario['dni'],
                    "fecha" => $usuario['fecha_nacimiento'],
                    "cp" => $usuario['codigo_postal'],
                    "correo" => $usuario['email'],
                    "teléfono" => $usuario['telefono_fijo'] ?? '',
                    "móvil" => $usuario['telefono_movil'],
                    "tarjeta" => $usuario['tarjeta_credito'],
                    "iban" => $usuario['iban'],
                    "contraseña" => $usuario['contraseña']
                ];
                
                echo json_encode([
                    'exito' => true,
                    'mensaje' => 'Usuario encontrado',
                    'datos' => $datos_formateados
                ]);
            } else {
                echo json_encode([
                    'exito' => false,
                    'mensaje' => 'No se encontró usuario con ese DNI'
                ]);
            }
        } else {
            echo json_encode([
                'exito' => false,
                'mensaje' => 'Error en la consulta'
            ]);
        }
        
        $sentencia->close();
        exit;
    }

    http_response_code(405);
    echo json_encode([
        'exito' => false,
        'mensaje' => 'Método no permitido'
    ]);

    $conexion->close();

?>