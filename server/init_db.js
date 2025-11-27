/**
 * MINE-LEGENDS ARENA - DATABASE INITIALIZATION SCRIPT
 * Role: Database Architect
 * * Este script es INDEPENDIENTE del servidor.
 * Se ejecuta una sola vez para:
 * 1. Crear el archivo de base de datos (database.sqlite).
 * 2. Definir el esquema (Schema) de la tabla 'heroes'.
 * 3. Limpiar datos antiguos (DROP TABLE) para un inicio limpio.
 * 4. Insertar datos semilla (Seed Data) para pruebas.
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Definimos la ubicación explícita del archivo DB
const dbPath = path.resolve(__dirname, 'database.sqlite');

console.log('--- INICIANDO CONFIGURACIÓN DE BASE DE DATOS ---');
console.log(`Ubicación: ${dbPath}`);

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('ERROR CRÍTICO: No se pudo conectar a SQLite.', err.message);
        process.exit(1);
    }
    console.log('✔ Conexión establecida.');
});

db.serialize(() => {
    // 1. LIMPIEZA (Opcional en prod, vital en dev)
    console.log('1. Eliminando tablas antiguas...');
    db.run("DROP TABLE IF EXISTS heroes");

    // 2. CREACIÓN DEL ESQUEMA (DDL)
    console.log('2. Creando tabla `heroes`...');
    db.run(`
        CREATE TABLE heroes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            skin_url TEXT NOT NULL,
            hp_max INTEGER NOT NULL,
            attack INTEGER NOT NULL,
            defense INTEGER NOT NULL,
            lore TEXT,
            wins INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) {
            console.error('❌ Error creando tabla:', err.message);
            process.exit(1);
        }
        console.log('✔ Tabla `heroes` creada exitosamente.');
    });

    // 3. SEEDING (Datos de prueba)
    console.log('3. Insertando Héroe de Prueba (Seed)...');
    const seedHero = {
        name: "Steve El Paladín",
        skin_url: "https://textures.minecraft.net/texture/31f47702f2360810757d55981504144365737119565551329188e93259838d77", // Skin oficial de Steve
        hp_max: 50,
        attack: 50,
        defense: 50,
        lore: "El héroe original. Equilibrado y valiente."
    };

    const insertSql = `INSERT INTO heroes (name, skin_url, hp_max, attack, defense, lore) VALUES (?, ?, ?, ?, ?, ?)`;

    db.run(insertSql, [seedHero.name, seedHero.skin_url, seedHero.hp_max, seedHero.attack, seedHero.defense, seedHero.lore], function (err) {
        if (err) {
            console.error('❌ Error insertando seed:', err.message);
        } else {
            console.log(`✔ Héroe insertado con ID: ${this.lastID}`);
        }

        // Cerrar conexión al terminar
        db.close(() => {
            console.log('--- BASE DE DATOS LISTA Y CERRADA ---');
        });
    });
});