<?php

    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');

    // Manejar preflight requests para CORS
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        exit(0);
    }

    // CONFIGURACIÓN REAL DE BASE DE DATOS
    $servername = "localhost";
    $username = "usuario_tienda";
    $password = "1979";
    $dbname = "tienda_online";

    // Función para conectar a la base de datos
    function conectarDB() {
        global $servername, $username, $password, $dbname;
        
        $conn = new mysqli($servername, $username, $password, $dbname);
        
        if ($conn->connect_error) {
            return [
                'success' => false,
                'message' => 'Error de conexión: ' . $conn->connect_error
            ];
        }
        
        return $conn;
    }

    // Función para crear la tabla si no existe
    function crearTablaSiNoExiste($conn) {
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
        
        if ($conn->query($sql) !== TRUE) {
            return [
                'success' => false,
                'message' => 'Error creando tabla: ' . $conn->error
            ];
        }
        
        return ['success' => true];
    }

    // Procesar solicitud POST (guardar datos)
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['action']) || $input['action'] !== 'guardar') {
            echo json_encode([
                'success' => false,
                'message' => 'Acción no válida'
            ]);
            exit;
        }
        
        // Validar datos requeridos
        $camposRequeridos = ['dni', 'nombre', 'apellido', 'fecha', 'cp', 'correo', 'móvil', 'tarjeta', 'iban', 'contraseña'];
        foreach ($camposRequeridos as $campo) {
            if (empty($input[$campo])) {
                echo json_encode([
                    'success' => false,
                    'message' => "Campo requerido faltante: $campo"
                ]);
                exit;
            }
        }
        
        $conn = conectarDB();
        if (!is_object($conn) || isset($conn['success'])) {
            echo json_encode($conn);
            exit;
        }
        
        // Crear tabla si no existe
        $resultado = crearTablaSiNoExiste($conn);
        if (!$resultado['success']) {
            echo json_encode($resultado);
            exit;
        }
        
        // Preparar datos para inserción
        $dni = $conn->real_escape_string($input['dni']);
        $nombre = $conn->real_escape_string($input['nombre']);
        $apellido = $conn->real_escape_string($input['apellido']);
        $fecha = $conn->real_escape_string($input['fecha']);
        $cp = $conn->real_escape_string($input['cp']);
        $email = $conn->real_escape_string($input['correo']);
        $telefono = $conn->real_escape_string($input['teléfono'] ?? '');
        $movil = $conn->real_escape_string($input['móvil']);
        $tarjeta = $conn->real_escape_string($input['tarjeta']);
        $iban = $conn->real_escape_string($input['iban']);
        $contraseña = password_hash($input['contraseña'], PASSWORD_DEFAULT);
        
        // Insertar o actualizar registro
        $sql = "INSERT INTO usuarios (dni, nombre, apellido, fecha_nacimiento, codigo_postal, email, telefono_fijo, telefono_movil, tarjeta_credito, iban, contraseña) 
                VALUES ('$dni', '$nombre', '$apellido', '$fecha', '$cp', '$email', '$telefono', '$movil', '$tarjeta', '$iban', '$contraseña')
                ON DUPLICATE KEY UPDATE 
                nombre = VALUES(nombre),
                apellido = VALUES(apellido),
                fecha_nacimiento = VALUES(fecha_nacimiento),
                codigo_postal = VALUES(codigo_postal),
                email = VALUES(email),
                telefono_fijo = VALUES(telefono_fijo),
                telefono_movil = VALUES(telefono_movil),
                tarjeta_credito = VALUES(tarjeta_credito),
                iban = VALUES(iban),
                contraseña = VALUES(contraseña)";
        
        if ($conn->query($sql) === TRUE) {
            echo json_encode([
                'success' => true,
                'message' => 'Datos guardados correctamente en la base de datos'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Error guardando datos: ' . $conn->error
            ]);
        }
        
        $conn->close();
        exit;
    }

    // Procesar solicitud GET (obtener datos por DNI)
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        if (!isset($_GET['dni']) || empty($_GET['dni'])) {
            echo json_encode([
                'success' => false,
                'message' => 'DNI no proporcionado'
            ]);
            exit;
        }
        
        $dni = $_GET['dni'];
        
        $conn = conectarDB();
        if (!is_object($conn) || isset($conn['success'])) {
            echo json_encode($conn);
            exit;
        }
        
        // Buscar usuario por DNI
        $dni = $conn->real_escape_string($dni);
        $sql = "SELECT * FROM usuarios WHERE dni = '$dni'";
        $result = $conn->query($sql);
        
        if ($result && $result->num_rows > 0) {
            $usuario = $result->fetch_assoc();
            
            // Formatear datos para respuesta
            $datos = [
                "nombre" => $usuario['nombre'],
                "apellido" => $usuario['apellido'],
                "dni" => $usuario['dni'],
                "fecha" => $usuario['fecha_nacimiento'],
                "cp" => $usuario['codigo_postal'],
                "correo" => $usuario['email'],
                "teléfono" => $usuario['telefono_fijo'],
                "móvil" => $usuario['telefono_movil'],
                "tarjeta" => $usuario['tarjeta_credito'],
                "iban" => $usuario['iban'],
                "contraseña" => "" // No devolver la contraseña por seguridad
            ];
            
            echo json_encode([
                'success' => true,
                'data' => $datos
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'No se encontró ningún usuario con ese DNI'
            ]);
        }
        
        $conn->close();
        exit;
    }

    // Método no soportado
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);

?>