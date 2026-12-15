const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
    host: process.env.DB_HOST || 'db',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'tp_user',
    password: process.env.DB_PASSWORD || 'tp_user',
    database: process.env.DB_NAME || 'tp_pg'
});

// Verificar estado de la API
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'API MathChamp funcionando' });
});

// READ: Obtener todos los ejercicios o filtrar por ciclo (Primaria / Secundaria)
app.get('/api/exercises', async (req, res) => {
    try {
        const { ciclo } = req.query;
        let query = `
            SELECT e.*, l.ciclo, l.nombre AS tema
            FROM exercises e
            JOIN levels l ON e.level_id = l.id
        `;
        const params = [];

        if (ciclo) {
            query += ` WHERE l.ciclo = $1`;
            params.push(ciclo);
        }
        query += ` ORDER BY e.id ASC`;

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error('Error al obtener ejercicios:', err);
        res.status(500).json({ error: 'Error interno al consultar ejercicios' });
    }
});

// CREATE: Crear un nuevo ejercicio desde el Panel Admin
app.post('/api/exercises', async (req, res) => {
    try {
        const {
            level_id,
            ciclo,
            consigna,
            opcion_a,
            opcion_b,
            opcion_c,
            opcion_d,
            opcion_correcta,
            dificultad,
            imagen_url
        } = req.body;

        const resolvedLevelId = level_id || (ciclo === 'Secundaria' ? 2 : 1);

        const result = await pool.query(
            `INSERT INTO exercises 
            (level_id, consigna, opcion_a, opcion_b, opcion_c, opcion_d, opcion_correcta, dificultad, imagen_url)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *`,
            [
                resolvedLevelId,
                consigna,
                opcion_a,
                opcion_b,
                opcion_c,
                opcion_d,
                opcion_correcta,
                dificultad || 'Media',
                imagen_url || '📐'
            ]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error al crear ejercicio:', err);
        res.status(500).json({ error: 'Error interno al crear ejercicio' });
    }
});

// UPDATE: Actualizar un ejercicio existente
app.put('/api/exercises/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const {
            level_id,
            ciclo,
            consigna,
            opcion_a,
            opcion_b,
            opcion_c,
            opcion_d,
            opcion_correcta,
            dificultad,
            imagen_url
        } = req.body;

        const resolvedLevelId = level_id || (ciclo === 'Secundaria' ? 2 : 1);

        const result = await pool.query(
            `UPDATE exercises SET
                level_id = $1,
                consigna = $2,
                opcion_a = $3,
                opcion_b = $4,
                opcion_c = $5,
                opcion_d = $6,
                opcion_correcta = $7,
                dificultad = $8,
                imagen_url = $9
            WHERE id = $10
            RETURNING *`,
            [
                resolvedLevelId,
                consigna,
                opcion_a,
                opcion_b,
                opcion_c,
                opcion_d,
                opcion_correcta,
                dificultad || 'Media',
                imagen_url || '📐',
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Ejercicio no encontrado' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error al actualizar ejercicio:', err);
        res.status(500).json({ error: 'Error interno al actualizar ejercicio' });
    }
});

// DELETE: Eliminar un ejercicio
app.delete('/api/exercises/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM exercises WHERE id = $1 RETURNING id', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Ejercicio no encontrado' });
        }

        res.json({ deleted: true, id: Number(id) });
    } catch (err) {
        console.error('Error al eliminar ejercicio:', err);
        res.status(500).json({ error: 'Error interno al eliminar ejercicio' });
    }
});

// METRICS: Registrar intentos del jugador
app.post('/api/metrics', async (req, res) => {
    try {
        const { exercise_id, es_correcta, opcion_elegida, puntaje_obtenido } = req.body;
        const result = await pool.query(
            `INSERT INTO exercise_metrics (exercise_id, es_correcta, opcion_elegida, puntaje_obtenido)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [exercise_id, es_correcta, opcion_elegida, puntaje_obtenido || 0]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error al registrar métrica:', err);
        res.status(500).json({ error: 'Error interno al guardar métrica' });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor backend escuchando en http://localhost:${PORT}`);
});
