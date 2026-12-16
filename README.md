# Sistema de Gestión de Estudiantes

Aplicación web para registrar, consultar, actualizar y eliminar estudiantes, con validación en cliente y servidor, errores API uniformes y un directorio adaptable a móviles.

## Tecnologías

- **Backend:** Java 25+, Spring Boot 4.2, Spring Data JPA y Maven.
- **Frontend:** HTML5, CSS3, Bootstrap 5 y JavaScript (ES6+).
- **Base de datos:** MySQL 8 (`bd_estudiantes`).

## Estructura

```text
sistema-gestion-estudiantes/
├── backend/                  # API REST Spring Boot
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/universidad/estudiantes/
│       │   ├── controller/
│       │   ├── entity/
│       │   ├── exception/
│       │   └── repository/
│       └── test/              # Pruebas MVC
├── frontend-estudiantes/     # Interfaz web
├── bd_estudiantes.sql        # Esquema y datos de ejemplo
└── README.md
```

## Requisitos

- JDK 25 o superior.
- Maven 3.9 o superior.
- MySQL 8 (XAMPP recomendado para Windows).
- Navegador moderno.

## Ejecución local

### Base de datos

1. Inicia MySQL desde el panel de XAMPP.
2. Crea `bd_estudiantes` e importa `bd_estudiantes.sql` únicamente para preparar la base o agregar datos de ejemplo. El script no elimina la tabla ni sus registros.
3. La aplicación puede añadir la columna nullable `edad` a una base existente mediante Hibernate. Los registros antiguos pueden conservar edad vacía; la API sí exige edad al registrar o actualizar.

### Backend

Desde PowerShell, en la carpeta `backend`, configura las variables necesarias para tu instalación de MySQL:

```powershell
$env:JAVA_HOME = "RUTA_A_TU_JDK_25_O_SUPERIOR"
$env:SPRING_DATASOURCE_URL = "jdbc:mysql://localhost:3306/bd_estudiantes?serverTimezone=America/Lima&allowPublicKeyRetrieval=true&useSSL=false"
$env:SPRING_DATASOURCE_USERNAME = "root"
$env:SPRING_DATASOURCE_PASSWORD = "tu-contraseña-local"
mvn spring-boot:run
```

Si MySQL local usa la configuración predeterminada de XAMPP (usuario `root`, contraseña vacía), puedes omitir las tres variables de conexión. No guardes contraseñas ni tokens en el repositorio. En producción, defínelos en la configuración privada del hosting.

API: `http://localhost:8080/api/estudiantes`

### Frontend

Abre `frontend-estudiantes/index.html` con Live Server en el puerto `5500`. En una red local, la interfaz detecta el host actual y llama a la API en el puerto `8080`.

Para acceder desde un celular, conecta ambos dispositivos a la misma Wi-Fi y visita `http://IP-DE-LA-COMPUTADORA:5500/`. Mantén ambos servicios en ejecución y permite conexiones entrantes a los puertos 5500 y 8080 en el Firewall de Windows.

Para desplegar en otro dominio, configura la URL pública del backend en `frontend-estudiantes/config.js` y limita CORS a los dominios realmente utilizados.

## Endpoints

| Método | Ruta | Resultado |
|---|---|---|
| GET | `/api/estudiantes` | Lista estudiantes |
| GET | `/api/estudiantes/{id}` | Busca por ID (404 si no existe) |
| POST | `/api/estudiantes` | Registra (201) |
| PUT | `/api/estudiantes/{id}` | Actualiza (404 si no existe) |
| DELETE | `/api/estudiantes/{id}` | Elimina (204 o 404) |

## Validaciones y errores

- Nombres y apellidos: obligatorios, entre 2 y 60 caracteres.
- DNI: exactamente 8 dígitos y único.
- Correo: formato válido, máximo 150 caracteres y único.
- Edad: obligatoria, de 15 a 100 años.
- Carrera: opcional, máximo 100 caracteres.
- Los errores devuelven un JSON uniforme con `fecha`, `estado`, `error`, `mensaje` y `detalles`.
- Códigos: `400` datos inválidos, `404` estudiante inexistente, `409` DNI/correo duplicado y `500` error interno sin detalles técnicos.
- El frontend valida antes de enviar, presenta los mensajes de la API, permite buscar, editar y eliminar, y muestra como texto seguro los datos ingresados.

## Pruebas

Desde `backend`:

```powershell
mvn test
```

Las pruebas MVC cubren registro válido, DNI y edad inválidos, DNI duplicado y búsqueda de ID inexistente. Completa además pruebas manuales para correo inválido, eliminación inexistente, fallo de conexión y texto HTML mostrado sin ejecutarse.
