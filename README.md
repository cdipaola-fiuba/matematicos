# MathChamp (`tp_intro_final`)

Plataforma educativa interactiva de matemática orientada a estudiantes de nivel Primario y Secundario, con gamificación, sistema de insignias, tienda de avatares, certificado descargable y panel de administración CRUD.

---

## Guía Rápida de Ejecución (Docker Compose y Servicios por Separado)

### Opción 1: Levantar el proyecto completo con Docker Compose (Recomendado)

Con **Docker Desktop** abierto, ejecuta desde la raíz del proyecto:

```bash
docker compose up -d --build
```
*(O bien usando el Makefile: `make up`)*

Esto levantará los tres contenedores conectados en red:
* **Frontend (Nginx):** `http://localhost:8000`
* **Backend API REST (Node.js/Express):** `http://localhost:3000/api`
* **Base de Datos (PostgreSQL 16):** Puerto `5432` (inicializada automáticamente con `01_schema.sql`)

**Otros comandos útiles:**
```bash
# Detener los contenedores
docker compose down          # o: make down

# Reiniciar la base de datos desde cero (borra volúmenes y vuelve a ejecutar 01_schema.sql)
docker compose down -v && docker compose up -d --build   # o: make reset-db

# Ver logs en tiempo real
docker compose logs -f       # o: make logs
```

---

### Opción 2: Levantar Frontend y Backend por separado

* **Solo el Frontend:**
  * Puedes abrir `frontend/index.html` directamente en el navegador, usar *Live Server*, o levantar solo el contenedor web:
    ```bash
    docker compose up -d --no-deps frontend
    ```
  * *Nota:* Si el backend no está encendido, el frontend utiliza automáticamente un respaldo sincronizado en `localStorage` para que el juego, los puntos y el CRUD sigan funcionando.

* **Solo el Backend y la Base de Datos:**
  ```bash
  # 1. Levantar únicamente PostgreSQL
  docker compose up -d db

  # 2. Instalar dependencias e iniciar la API en modo desarrollo
  cd backend
  npm install
  npm run dev
  ```
  *(También puedes ejecutar `make run-backend` desde la raíz).*

---

## Levantar base de datos manualmente (Referencia inicial)

Paso 1

Abrir docker destop

![Ejemplo de uso](Ejemplos_de_uso/ejemplo1.png)



Paso 2

Abro terminal y accedo a la carpeta con cd

![Ejemplo de uso](Ejemplos_de_uso/ejemplo2.png)



Paso 3

Ejecutar comandos en terminal:

docker run --name pg-tp -e POSTGRES_USER=tp_user -e POSTGRES_PASSWORD=tp_pass -e POSTGRES_DB=tp_db -p 5432:5432 -v pgdata_tp:/var/lib/postgresql/data -d postgres:16

![Ejemplo de uso](Ejemplos_de_uso/ejemplo3.png)



Paso 4

luego abre ventana interactiva para ver la base de datos

docker exec -it pg-tp psql -U tp_user -d tp_db



comando para ver la base

\dt



comando para salir

\q



Comentario

En el paso 3 en el caso de error "docker: Error response from daemon: Conflict. The container name "/pg-tp" is already in use by container"

Si se abrio anteriormente el contenedor y nunca se elimino no hace falta volver a levantarlo. Tambien se puede eliminar y volver a levantar.

![Ejemplo de uso](Ejemplos_de_uso/ejemplo4.png)



---

## ESQUEMA DE BASE DE DATOS - `01_schema.sql`

Resumen general:

Se definen 4 tablas relacionales en PostgreSQL (`badges`, `levels`, `exercises` y `exercise_metrics`). Cada tabla incluye al menos 5 campos además de su clave primaria (`id`), claves foráneas (`FOREIGN KEY`) para vincular entidades y restricciones `CHECK` para validar valores clave.

------------------------------------------------------------

### 1. Tabla: `badges` (Insignias / Recompensas)

Representa las recompensas o logros visuales asociados a guías o metas.

- `id`: SERIAL PRIMARY KEY. Identificador único de la insignia.
- `nombre`: VARCHAR(100) NOT NULL. Nombre de la insignia.
- `descripcion`: TEXT. Detalle o explicación del logro.
- `icono_url`: VARCHAR(255). Ruta o URL del ícono de la insignia.
- `niveles_obtenidos`: INTEGER NOT NULL. Cantidad de niveles obtenidos vinculada al logro.
- `criterio_desbloqueo`: VARCHAR(100). Condición o regla para obtener la insignia.

------------------------------------------------------------

### 2. Tabla: `levels` (Niveles / Guías)

Agrupa los ejercicios según el ciclo educativo ('Primaria' o 'Secundaria') y la temática.

- `id`: SERIAL PRIMARY KEY. Identificador único del nivel.
- `nombre`: VARCHAR(120) NOT NULL. Nombre del nivel o guía.
- `ciclo`: VARCHAR(20) NOT NULL. Ciclo educativo; restringido por CHECK (`chk_ciclo_valido`) a 'Primaria' o 'Secundaria'.
- `descripcion`: TEXT. Descripción del tema o guía.
- `orden`: INTEGER NOT NULL DEFAULT 1. Posición o secuencia del nivel (por defecto 1).
- `insignia_asociada_id`: INTEGER REFERENCES badges(id) ON DELETE SET NULL. Clave foránea hacia `badges(id)`; si se borra la insignia, pasa a NULL.

------------------------------------------------------------

### 3. Tabla: `exercises` (Ejercicios)

Almacena las preguntas de opción múltiple asociadas a cada nivel o guía.

- `id`: SERIAL PRIMARY KEY. Identificador único del ejercicio.
- `level_id`: INTEGER NOT NULL REFERENCES levels(id) ON DELETE CASCADE. Clave foránea hacia `levels(id)`; si se borra el nivel, se eliminan sus ejercicios.
- `consigna`: TEXT NOT NULL. Enunciado o pregunta del ejercicio.
- `opcion_a`: VARCHAR(255) NOT NULL. Primera opción de respuesta.
- `opcion_b`: VARCHAR(255) NOT NULL. Segunda opción de respuesta.
- `opcion_c`: VARCHAR(255) NOT NULL. Tercera opción de respuesta.
- `opcion_d`: VARCHAR(255) NOT NULL. Cuarta opción de respuesta.
- `opcion_correcta`: CHAR(1) NOT NULL. Respuesta correcta; restringida por CHECK (`chk_opcion_correcta`) a 'A', 'B', 'C' o 'D'.
- `dificultad`: VARCHAR(20). Nivel de dificultad del ejercicio.
- `imagen_url`: VARCHAR(255). URL o ruta de imagen de apoyo.

------------------------------------------------------------

### 4. Tabla: `exercise_metrics` (Métricas / Registros de Intentos)

Registra los intentos de resolución de forma anónima para alimentar estadísticas de la API REST.

- `id`: SERIAL PRIMARY KEY. Identificador único del registro de intento.
- `exercise_id`: INTEGER NOT NULL REFERENCES exercises(id) ON DELETE CASCADE. Clave foránea hacia `exercises(id)`; si se elimina el ejercicio, se borran sus métricas.
- `es_correcta`: BOOLEAN NOT NULL. Indica si el intento fue acertado (TRUE) o no (FALSE).
- `fecha_intento`: TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP. Fecha y hora del intento (por defecto el momento actual).
- `opcion_elegida`: CHAR(1). Opción seleccionada en el intento.
- `puntaje_obtenido`: INTEGER NOT NULL DEFAULT 0. Puntaje sumado en el intento (por defecto 0).

---

# Math Practice API - Documentación Backend

API REST desarrollada con Node.js, Express y PostgreSQL para la gestión de insignias, guías/niveles, ejercicios y métricas.

## 1. Requisitos e Instalación

1. Tener instalado **Node.js** y **PostgreSQL**.
2. Crear una base de datos llamada `tp_pg` y ejecutar el script SQL con las tablas del proyecto.
3. Configurar las credenciales de PostgreSQL (`user`, `password`, `database`, `port`).
4. Instalar dependencias y levantar el servidor:

```bash
npm install
npm run dev
```

* **URL Base:** `http://localhost:3000/api`
* **Verificar estado del servidor:** `GET http://localhost:3000/api/health`

---

## 2. Endpoints Disponibles

### Recurso: Badges (Insignias)

| Método | Endpoint | Descripción | Código Éxito |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/badges` | Obtiene la lista de todas las insignias. | `200 OK` |
| `GET` | `/api/badges/:id` | Obtiene una insignia específica por su ID. | `200 OK` |
| `POST` | `/api/badges` | Crea una nueva insignia. | `201 Created` |
| `PUT` | `/api/badges/:id` | Actualiza todos los campos de una insignia existente. | `200 OK` |
| `DELETE` | `/api/badges/:id` | Elimina una insignia por su ID. | `204 No Content` |

#### Formato de JSON esperado para `POST` y `PUT` (`/api/badges`)
* **Campos obligatorios:** `nombre` (string) y `niveles_obtenidos` (integer).
* **Nota para `PUT`:** Se debe enviar el objeto completo (todos los campos).
* **Header obligatorio:** `Content-Type: application/json`

```json
{
  "nombre": "Maestro de Sumas",
  "descripcion": "Completaste todas las guías de sumas básicas",
  "icono_url": "https://ejemplo.com",
  "niveles_obtenidos": 5,
  "criterio_desbloqueo": "completar_5_niveles"
}
```

#### Ejemplo de respuesta en `GET /api/badges`
```json
[
  {
    "id": 1,
    "nombre": "Maestro de Sumas",
    "descripcion": "Completaste todas las guías de sumas básicas",
    "icono_url": "https://ejemplo.com",
    "niveles_obtenidos": 5,
    "criterio_desbloqueo": "completar_5_niveles"
  }
]
```

---

## 3. Respuestas de Error Estándar

Cuando ocurre un error, la API siempre responde con un JSON en formato `{ "error": "mensaje descriptivo" }`:

* **`400 Bad Request`**: Faltan campos obligatorios en el `body` (ej. `nombre` o `niveles_obtenidos`).
* **`404 Not Found`**: El `id` solicitado en la URL no existe en la base de datos.
* **`500 Internal Server Error`**: Error interno del servidor o de conexión con PostgreSQL.

---

## 4. Ejemplo de consumo desde el Frontend (`fetch`)

```javascript
// Obtener todas las insignias
fetch('http://localhost:3000/api/badges')
  .then(response => response.json())
  .then(data => console.log(data));

// Crear una insignia
fetch('http://localhost:3000/api/badges', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    nombre: "Primer Logro",
    descripcion: "Primer ejercicio resuelto",
    icono_url: "logro1.png",
    niveles_obtenidos: 1,
    criterio_desbloqueo: "1_nivel"
  })
})
  .then(response => response.json())
  .then(data => console.log(data));
```

### Recurso: Levels (Guías / Niveles)

| Método | Endpoint | Descripción | Código Éxito |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/levels` | Obtiene todos los niveles/guías. | `200 OK` |
| `GET` | `/api/levels/:id` | Obtiene un nivel específico por su ID. | `200 OK` |
| `POST` | `/api/levels` | Crea un nuevo nivel. | `201 Created` |
| `PUT` | `/api/levels/:id` | Actualiza todos los campos de un nivel existente. | `200 OK` |
| `DELETE` | `/api/levels/:id` | Elimina un nivel por su ID. | `204 No Content` |

#### Formato de JSON esperado para `POST` y `PUT` (`/api/levels`)
* **Campos obligatorios:** `nombre` (string) y `ciclo` (únicamente `"Primaria"` o `"Secundaria"`).
* **Campos opcionales:** `descripcion` (string), `orden` (integer, por defecto `1`), `insignia_asociada_id` (integer con el ID de una insignia existente o `null`).

```json
{
  "nombre": "Guía para peques de 1ero",
  "ciclo": "Primaria",
  "descripcion": "Empezamos con sumas básicas",
  "orden": 1,
  "insignia_asociada_id": 1
}
```

### Recurso: Exercises (Ejercicios)

| Método | Endpoint | Descripción | Código Éxito |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/exercises` | Obtiene todos los ejercicios. | `200 OK` |
| `GET` | `/api/exercises/:id` | Obtiene un ejercicio específico por su ID. | `200 OK` |
| `GET` | `/api/levels/:id/exercises` | Obtiene todos los ejercicios de un nivel específico. | `200 OK` |
| `POST` | `/api/exercises` | Crea un nuevo ejercicio. | `201 Created` |
| `PUT` | `/api/exercises/:id` | Actualiza todos los campos de un ejercicio existente. | `200 OK` |
| `DELETE` | `/api/exercises/:id` | Elimina un ejercicio por su ID. | `204 No Content` |

#### Formato de JSON esperado para `POST` y `PUT` (`/api/exercises`)
* **Campos obligatorios:** `level_id` (integer de un nivel existente), `consigna` (string), `opcion_a`, `opcion_b`, `opcion_c`, `opcion_d` (strings) y `opcion_correcta` (únicamente `"A"`, `"B"`, `"C"` o `"D"`).
* **Campos opcionales:** `dificultad` (string) e `imagen_url` (string).

```json
{
  "level_id": 1,
  "consigna": "¿Cuánto es 3 + 9?",
  "opcion_a": "10",
  "opcion_b": "12",
  "opcion_c": "11",
  "opcion_d": "13",
  "opcion_correcta": "B",
  "dificultad": "facil",
  "imagen_url": "suma3+9.jpg"
}
```

### Recurso: Exercise Metrics (Métricas / Intentos)

| Método | Endpoint | Descripción | Código Éxito |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/exercise-metrics` | Obtiene todos los registros de intentos. | `200 OK` |
| `GET` | `/api/exercise-metrics/:id` | Obtiene un registro de intento específico por su ID. | `200 OK` |
| `GET` | `/api/exercises/:id/metrics` | Obtiene todos los intentos realizados sobre un ejercicio específico. | `200 OK` |
| `POST` | `/api/exercise-metrics` | Registra un nuevo intento del usuario. | `201 Created` |
| `PUT` | `/api/exercise-metrics/:id` | Actualiza un registro de métrica existente. | `200 OK` |
| `DELETE` | `/api/exercise-metrics/:id` | Elimina un registro de métrica por su ID. | `204 No Content` |

#### Formato de JSON esperado para `POST` y `PUT` (`/api/exercise-metrics`)
* **Campos obligatorios:** `exercise_id` (integer de un ejercicio existente) y `es_correcta` (boolean: `true` o `false`).
* **Campos opcionales:** `opcion_elegida` (`"A"`, `"B"`, `"C"` o `"D"`), `puntaje_obtenido` (integer, por defecto `0`) y `fecha_intento` (timestamp ISO; en `POST` se asigna automáticamente la fecha y hora actual de PostgreSQL, en `PUT` usa la fecha actual si no se envía una).

```json
{
  "exercise_id": 1,
  "es_correcta": true,
  "opcion_elegida": "B",
  "puntaje_obtenido": 100
}
```

#### Ejemplo de respuesta en `GET /api/exercise-metrics`
```json
[
  {
    "id": 1,
    "exercise_id": 1,
    "es_correcta": true,
    "fecha_intento": "2026-12-03T23:51:00.000Z",
    "opcion_elegida": "B",
    "puntaje_obtenido": 100
  }
]
```

#### Validar respuesta y guardar métrica (`POST /api/exercises/:id/check`)
Verifica si la opción elegida es correcta y registra automáticamente el intento en la tabla `exercise_metrics` (otorgando `10` puntos por defecto si acierta, o `0` si falla).

* **Body esperado:**
```json
{
  "opcion_elegida": "B",
  "puntaje_obtenido": 20
}
```
*(El campo `puntaje_obtenido` es opcional; si no se envía y la respuesta es correcta, asigna `10` puntos).*

* **Respuesta (`201 Created`):**
```json
{
  "exercise_id": 1,
  "es_correcta": true,
  "opcion_elegida": "B",
  "opcion_correcta": "B",
  "puntaje_obtenido": 20
}
```