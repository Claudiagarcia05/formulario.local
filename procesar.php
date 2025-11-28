<?php

    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');

    // Manejar preflight requests para CORS
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        exit(0);
    }

    // Para solicitudes POST: recibir datos y devolverlos
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        
        // Verificar que se recibieron datos
        if ($input === null) {
            http_response_code(400);
            echo json_encode([
                'success' => false,
                'message' => 'Datos JSON inválidos'
            ]);
            exit;
        }
        
        // Devolver los mismos datos recibidos
        echo json_encode([
            'success' => true,
            'message' => 'Datos recibidos correctamente',
            'received' => $input
        ]);
        exit;
    }

    // Para solicitudes GET: devolver datos de ejemplo
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $datosEjemplo = [
            "nombre" => "Ana",
            "apellido" => "García Martínez",
            "dni" => "87654321B",
            "fecha" => "15/05/1995",
            "cp" => "28001",
            "correo" => "ana.garcia@example.com",
            "teléfono" => "913456789",
            "móvil" => "612345678",
            "tarjeta" => "5555666677778888",
            "iban" => "ES9100750000000000001234",
            "contraseña" => "Ana1234567890!"
        ];
        
        echo json_encode($datosEjemplo);
        exit;
    }

    // Si no es GET ni POST
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);

?>