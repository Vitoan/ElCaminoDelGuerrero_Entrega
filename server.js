import express from 'express';
import cors from 'cors';
import sqlite3Pkg from 'sqlite3';

const sqlite3 = sqlite3Pkg.verbose();
const app = express();
app.use(express.json());
app.use(cors());

const db = new sqlite3.Database('./shorynfighter.db', (err) => {
    if (err) console.error("Error al abrir BD:", err.message);
    else console.log("Conectado a la base de datos SQLite con éxito.");
});

// Helpers para Promesas asíncronas
const runAsync = (sql, params = []) => new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve(this);
    });
});

const getAsync = (sql, params = []) => new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
    });
});

const allAsync = (sql, params = []) => new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
    });
});

const initDb = async () => {
    try {
        await runAsync(`CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE
        )`);
        await runAsync(`CREATE TABLE IF NOT EXISTS partidas (
            slot INTEGER,
            username TEXT,
            level INTEGER,
            vidas INTEGER,
            score INTEGER,
            PRIMARY KEY (slot, username)
        )`);
    } catch (e) {
        console.error("Error inicializando tablas:", e);
    }
};
initDb();

app.post('/api/login', async (req, res) => {
    try {
        const { username } = req.body;
        await runAsync(`INSERT OR IGNORE INTO usuarios (username) VALUES (?)`, [username]);
        res.json({ message: "Usuario registrado/logueado con éxito", username });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/save', async (req, res) => {
    try {
        const { slot, username, level, vidas, score } = req.body;
        const query = `INSERT OR REPLACE INTO partidas (slot, username, level, vidas, score) VALUES (?, ?, ?, ?, ?)`;
        await runAsync(query, [slot, username, level, vidas, score]);
        res.json({ status: "success", message: "Partida guardada en SQLite con éxito" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/load/:username/:slot', async (req, res) => {
    try {
        const { username, slot } = req.params;
        const row = await getAsync(`SELECT * FROM partidas WHERE username = ? AND slot = ?`, [username, slot]);
        res.json(row || { message: "Slot vacío" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/highscores', async (req, res) => {
    try {
        const rows = await allAsync(`SELECT username, score, level FROM partidas ORDER BY score DESC LIMIT 5`);
        res.json(rows || []);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(3000, () => console.log("Servidor backend levantado en http://localhost:3000"));