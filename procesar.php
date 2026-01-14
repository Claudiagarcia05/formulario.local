<?php

    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        exit(0);
    }

    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $entrada = json_decode(file_get_contents('php://input'), true);
        
        if ($entrada === null) {
            http_response_code(400);
            echo json_encode([
                'exito' => false,
                'mensaje' => 'Datos JSON inválidos'
            ]);
            exit;
        }
        
        echo json_encode([
            'exito' => true,
            'mensaje' => 'Datos recibidos correctamente',
            'recibido' => $entrada
        ]);
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $datosEjemplo = [
            "nombre" => "Pepe",
            "apellido" => "López Pérez",
            "dni" => "12345678X",
            "fecha" => "22/09/2000",
            "cp" => "35500",
            "correo" => "pepe@gmail.com",
            "teléfono" => "928666666",
            "móvil" => "666999666",
            "tarjeta" => "4539955085883327",
            "iban" => "ES7921000813610123456789",
            "contraseña" => "Pepe1234567890"
        ];
        
        echo json_encode($datosEjemplo);
        exit;
    }

    http_response_code(405);
    echo json_encode([
        'exito' => false,
        'mensaje' => 'Método no permitido'
    ]);

?>