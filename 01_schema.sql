CREATE TABLE IF NOT EXISTS badges (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    icono_url VARCHAR(255),
    niveles_obtenidos INTEGER NOT NULL,
    criterio_desbloqueo VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS levels (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    ciclo VARCHAR(20) NOT NULL,
    descripcion TEXT,
    orden INTEGER NOT NULL DEFAULT 1,
    insignia_asociada_id INTEGER REFERENCES badges(id) ON DELETE SET NULL,
    CONSTRAINT chk_ciclo_valido CHECK (ciclo IN ('Primaria', 'Secundaria'))
);

CREATE TABLE IF NOT EXISTS exercises (
    id SERIAL PRIMARY KEY,
    level_id INTEGER NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
    consigna TEXT NOT NULL,
    opcion_a VARCHAR(255) NOT NULL,
    opcion_b VARCHAR(255) NOT NULL,
    opcion_c VARCHAR(255) NOT NULL,
    opcion_d VARCHAR(255) NOT NULL,
    opcion_correcta CHAR(1) NOT NULL,
    dificultad VARCHAR(20),
    imagen_url VARCHAR(255),
    CONSTRAINT chk_opcion_correcta CHECK (opcion_correcta IN ('A', 'B', 'C', 'D'))
);

CREATE TABLE IF NOT EXISTS exercise_metrics (
    id SERIAL PRIMARY KEY,
    exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    es_correcta BOOLEAN NOT NULL,
    fecha_intento TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    opcion_elegida CHAR(1),
    puntaje_obtenido INTEGER NOT NULL DEFAULT 0
);

-- Datos iniciales (Seed)
INSERT INTO badges (id, nombre, descripcion, icono_url, niveles_obtenidos, criterio_desbloqueo) VALUES
(1, 'Maestro de Sumas', 'Acertaste ejercicios de operaciones básicas en Primaria.', '➕', 1, 'primaria_basico'),
(2, 'Campeón de Primaria', 'Completaste el 100% del ciclo Primario.', '🏅', 4, 'primaria_100'),
(3, 'Genio del Álgebra', 'Dominaste ecuaciones y funciones en Secundaria.', '📐', 1, 'secundaria_basico'),
(4, 'Leyenda de Secundaria', 'Completaste el 100% del ciclo Secundario.', '🏆', 4, 'secundaria_100')
ON CONFLICT (id) DO NOTHING;

INSERT INTO levels (id, nombre, ciclo, descripcion, orden, insignia_asociada_id) VALUES
(1, 'Operaciones Básicas', 'Primaria', 'Suma, Resta, Multiplicación y División', 1, 1),
(2, 'Álgebra y Trigonometría', 'Secundaria', 'Ecuaciones, Funciones, Seno/Coseno y Pitágoras', 2, 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO exercises (id, level_id, consigna, opcion_a, opcion_b, opcion_c, opcion_d, opcion_correcta, dificultad, imagen_url) VALUES
(1, 1, 'Si tienes 15 figuritas del mundial y te regalan 12 más, ¿cuántas tienes en total?', '25 figuritas', '27 figuritas', '30 figuritas', '22 figuritas', 'B', 'Facil', '🍎🍎🍎 + 🍎🍎🍎🍎!'),
(2, 1, 'En un torneo había 40 pelotas y se prestaron 16 para entrenar. ¿Cuántas quedaron?', '24 pelotas', '26 pelotas', '14 pelotas', '34 pelotas', 'A', 'Facil', '⚽⚽⚽⚽⚽ - ⚽⚽'),
(3, 1, 'Cada caja trae 8 alfajores. Si compras 6 cajas, ¿cuántos alfajores tienes?', '42 alfajores', '54 alfajores', '48 alfajores', '36 alfajores', 'C', 'Media', '📦 x 6 = ⭐'),
(4, 1, 'Queremos repartir 36 caramelos en partes iguales entre 4 amigos. ¿Cuántos recibe cada uno?', '8 caramelos', '7 caramelos', '10 caramelos', '9 caramelos', 'D', 'Media', '🍕🍕🍕🍕 ÷ 4'),
(5, 2, 'Halla la raíz (intersección con el eje X) de la función lineal f(x) = 3x - 6:', 'x = -2', 'x = 2', 'x = 3', 'x = 6', 'B', 'Media', 'f(x) = 3x - 6 = 0'),
(6, 2, '¿Cuáles son las raíces reales del polinomio cuadrático P(x) = x² - 5x + 6?', 'x₁ = 2, x₂ = 3', 'x₁ = -2, x₂ = -3', 'x₁ = 1, x₂ = 6', 'x₁ = -1, x₂ = 5', 'A', 'Media', 'P(x) = x² - 5x + 6'),
(7, 2, 'En la circunferencia trigonométrica, ¿cuál es el valor exacto de sen(30°) + cos(60°)?', '0', '0.5', '1', '√3 / 2', 'C', 'Dificil', 'sen²(α) + cos²(α) = 1'),
(8, 2, 'Calcula la hipotenusa de un triángulo rectángulo cuyos catetos miden 6 cm y 8 cm:', '12 cm', '14 cm', '9 cm', '10 cm', 'D', 'Media', 'h² = a² + b²  (a=6, b=8)')
ON CONFLICT (id) DO NOTHING;

SELECT setval('badges_id_seq', (SELECT MAX(id) FROM badges));
SELECT setval('levels_id_seq', (SELECT MAX(id) FROM levels));
SELECT setval('exercises_id_seq', (SELECT MAX(id) FROM exercises));
