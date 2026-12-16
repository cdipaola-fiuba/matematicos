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
    res.json({ status: 'ok', message: 'API MathQuest funcionando' });
});

// ==========================================
// 1. CRUD ENTIDAD: BADGES (Insignias)
// ==========================================
app.get('/api/badges', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM badges ORDER BY id ASC');
        res.json(result.rows);
    } catch (err) {
        console.error('Error al obtener badges:', err);
        res.status(500).json({ error: 'Error interno al consultar insignias' });
    }
});

app.post('/api/badges', async (req, res) => {
    try {
        const { nombre, descripcion, icono_url, niveles_obtenidos, criterio_desbloqueo } = req.body;
        const result = await pool.query(
            `INSERT INTO badges (nombre, descripcion, icono_url, niveles_obtenidos, criterio_desbloqueo)
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [nombre, descripcion || '', icono_url || '🏅', Number(niveles_obtenidos) || 1, criterio_desbloqueo || 'custom']
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error al crear badge:', err);
        res.status(500).json({ error: 'Error interno al crear insignia' });
    }
});

app.put('/api/badges/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, descripcion, icono_url, niveles_obtenidos, criterio_desbloqueo } = req.body;
        const result = await pool.query(
            `UPDATE badges SET
                nombre = $1,
                descripcion = $2,
                icono_url = $3,
                niveles_obtenidos = $4,
                criterio_desbloqueo = $5
             WHERE id = $6 RETURNING *`,
            [nombre, descripcion || '', icono_url || '🏅', Number(niveles_obtenidos) || 1, criterio_desbloqueo || 'custom', id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Insignia no encontrada' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error al actualizar badge:', err);
        res.status(500).json({ error: 'Error interno al actualizar insignia' });
    }
});

app.delete('/api/badges/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM badges WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Insignia no encontrada' });
        res.json({ deleted: true, id: Number(id) });
    } catch (err) {
        console.error('Error al eliminar badge:', err);
        res.status(500).json({ error: 'Error interno al eliminar insignia' });
    }
});

// ==========================================
// 2. CRUD ENTIDAD: LEVELS (Niveles / Temas)
// ==========================================
app.get('/api/levels', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT l.*, b.nombre AS insignia_nombre, b.icono_url AS insignia_icono
            FROM levels l
            LEFT JOIN badges b ON l.insignia_asociada_id = b.id
            ORDER BY l.orden ASC, l.id ASC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error('Error al obtener levels:', err);
        res.status(500).json({ error: 'Error interno al consultar niveles' });
    }
});

app.post('/api/levels', async (req, res) => {
    try {
        const { nombre, ciclo, descripcion, orden, insignia_asociada_id } = req.body;
        const badgeId = insignia_asociada_id ? Number(insignia_asociada_id) : null;
        const result = await pool.query(
            `INSERT INTO levels (nombre, ciclo, descripcion, orden, insignia_asociada_id)
             VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [nombre, ciclo, descripcion || '', Number(orden) || 1, badgeId]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error al crear level:', err);
        res.status(500).json({ error: 'Error interno al crear nivel' });
    }
});

app.put('/api/levels/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, ciclo, descripcion, orden, insignia_asociada_id } = req.body;
        const badgeId = insignia_asociada_id ? Number(insignia_asociada_id) : null;
        const result = await pool.query(
            `UPDATE levels SET
                nombre = $1,
                ciclo = $2,
                descripcion = $3,
                orden = $4,
                insignia_asociada_id = $5
             WHERE id = $6 RETURNING *`,
            [nombre, ciclo, descripcion || '', Number(orden) || 1, badgeId, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Nivel no encontrado' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error al actualizar level:', err);
        res.status(500).json({ error: 'Error interno al actualizar nivel' });
    }
});

app.delete('/api/levels/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM levels WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Nivel no encontrado' });
        res.json({ deleted: true, id: Number(id) });
    } catch (err) {
        console.error('Error al eliminar level:', err);
        res.status(500).json({ error: 'Error interno al eliminar nivel' });
    }
});

// ==========================================
// 3. CRUD ENTIDAD: EXERCISES (Ejercicios)
// ==========================================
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

        const resolvedLevelId = Number(level_id) || (ciclo === 'Secundaria' ? 2 : 1);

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

        const resolvedLevelId = Number(level_id) || (ciclo === 'Secundaria' ? 2 : 1);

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

// ==========================================
// 4. CRUD ENTIDAD: EXERCISE_METRICS (Métricas)
// ==========================================
app.get('/api/metrics', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT m.*, e.consigna AS ejercicio_consigna
            FROM exercise_metrics m
            JOIN exercises e ON m.exercise_id = e.id
            ORDER BY m.id DESC
        `);
        res.json(result.rows);
    } catch (err) {
        console.error('Error al obtener métricas:', err);
        res.status(500).json({ error: 'Error interno al consultar métricas' });
    }
});

app.post('/api/metrics', async (req, res) => {
    try {
        const { exercise_id, es_correcta, opcion_elegida, puntaje_obtenido } = req.body;
        const result = await pool.query(
            `INSERT INTO exercise_metrics (exercise_id, es_correcta, opcion_elegida, puntaje_obtenido)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [Number(exercise_id), Boolean(es_correcta), opcion_elegida, Number(puntaje_obtenido) || 0]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error al registrar métrica:', err);
        res.status(500).json({ error: 'Error interno al guardar métrica' });
    }
});

app.put('/api/metrics/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { exercise_id, es_correcta, opcion_elegida, puntaje_obtenido } = req.body;
        const result = await pool.query(
            `UPDATE exercise_metrics SET
                exercise_id = $1,
                es_correcta = $2,
                opcion_elegida = $3,
                puntaje_obtenido = $4
             WHERE id = $5 RETURNING *`,
            [Number(exercise_id), Boolean(es_correcta), opcion_elegida, Number(puntaje_obtenido) || 0, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Métrica no encontrada' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error('Error al actualizar métrica:', err);
        res.status(500).json({ error: 'Error interno al actualizar métrica' });
    }
});

app.delete('/api/metrics/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM exercise_metrics WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Métrica no encontrada' });
        res.json({ deleted: true, id: Number(id) });
    } catch (err) {
        console.error('Error al eliminar métrica:', err);
        res.status(500).json({ error: 'Error interno al eliminar métrica' });
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor backend escuchando en http://localhost:${PORT}`);
});
