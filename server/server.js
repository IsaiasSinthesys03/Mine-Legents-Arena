/**
 * MINE-LEGENDS ARENA - BACKEND API (CORREGIDO)
 * Role: Senior Backend Engineer
 * Tech: Express, SQLite3
 * * FIX 1.0: Agregado endpoint PUT para sumar victorias.
 */

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// --- MIDDLEWARES ---
app.use(cors());
app.use(express.json());

// --- CONEXIÓN A BASE DE DATOS ---
const dbPath = path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('CRITICAL: No se pudo conectar a la BD', err.message);
    } else {
        console.log('✔ Conectado a la base de datos SQLite.');
    }
});

// --- RUTAS DE LA API (ENDPOINTS) ---

/**
 * GET /api/heroes
 * Traer todos los héroes.
 */
app.get('/api/heroes', (req, res) => {
    const sql = `SELECT * FROM heroes ORDER BY wins DESC, id DESC`; // Ordenamos por victorias (Ranking)
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ data: rows });
    });
});

/**
 * POST /api/heroes
 * Crear un nuevo héroe.
 */
app.post('/api/heroes', (req, res) => {
    const { name, skin_url, hp_max, attack, defense, lore } = req.body;

    if (!name || !skin_url) {
        return res.status(400).json({ error: "Faltan datos requeridos." });
    }

    const totalStats = parseInt(hp_max) + parseInt(attack) + parseInt(defense);
    if (totalStats > 150) {
        return res.status(400).json({ error: `¡Trampa! Stats: ${totalStats} > 150.` });
    }

    const sql = `INSERT INTO heroes (name, skin_url, hp_max, attack, defense, lore) VALUES (?, ?, ?, ?, ?, ?)`;
    const params = [name, skin_url, hp_max, attack, defense, lore || ''];

    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({
            message: "Héroe invocado exitosamente",
            data: { id: this.lastID, ...req.body }
        });
    });
});

/**
 * PUT /api/heroes/:id/win  <--- ESTA ES LA PARTE QUE FALTABA
 * Sumar una victoria al héroe.
 */
app.put('/api/heroes/:id/win', (req, res) => {
    const id = req.params.id;
    // Query SQL atómica: Busca el ID y súmale 1 a 'wins'
    const sql = `UPDATE heroes SET wins = wins + 1 WHERE id = ?`;

    db.run(sql, id, function (err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: "Héroe no encontrado" });
        }
        res.json({ message: "¡Victoria registrada!", wins_added: 1 });
    });
});

/**
 * DELETE /api/heroes/:id
 * Misión: Borrar un héroe de la existencia.
 */
app.delete('/api/heroes/:id', (req, res) => {
    const id = req.params.id;
    const sql = `DELETE FROM heroes WHERE id = ?`;

    db.run(sql, id, function (err) {
        if (err) {
            res.status(400).json({ error: err.message });
            return;
        }
        res.json({ message: "Héroe eliminado", changes: this.changes });
    });
});

// --- INICIAR SERVIDOR ---
app.listen(PORT, () => {
    console.log(`--- SERVIDOR ONLINE (FIXED) ---`);
    console.log(`API Lista en: http://localhost:${PORT}`);
});