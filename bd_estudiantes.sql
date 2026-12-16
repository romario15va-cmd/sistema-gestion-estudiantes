-- ============================================================
-- Script de base de datos - Sistema de Gestión de Estudiantes
-- Semana 12 + 13 (con campo DNI)
-- ============================================================

-- Crear la base de datos
CREATE DATABASE IF NOT EXISTS bd_estudiantes
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE bd_estudiantes;

-- Crear la tabla sin borrar registros existentes.
CREATE TABLE IF NOT EXISTS estudiantes (
    id       BIGINT NOT NULL AUTO_INCREMENT,
    nombres  VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    dni      VARCHAR(8)  NOT NULL,
    correo   VARCHAR(150) NOT NULL,
    carrera  VARCHAR(100) NULL,
    edad     INT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_dni (dni),
    UNIQUE KEY uk_correo (correo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Datos de prueba (opcional); no incluyen edad para ser compatibles con tablas previas.
INSERT IGNORE INTO estudiantes (nombres, apellidos, dni, correo, carrera) VALUES
('Ana María', 'Torres Quispe', '70123456', 'ana.torres@correo.edu.pe', 'Ingeniería de Sistemas'),
('Luis Alberto', 'Rojas Mamani', '70987654', 'luis.rojas@correo.edu.pe', 'Ingeniería de Software');

-- Verificar
SELECT * FROM estudiantes;
