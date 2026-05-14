// src/db.js
import SQLite from 'react-native-sqlite-storage';

SQLite.DEBUG(false);
SQLite.enablePromise(true);

const DB_NAME = 'LocationDB.db';
let dbInstance = null;

export async function openDB() {
  if (dbInstance) return dbInstance;
  dbInstance = await SQLite.openDatabase({ name: DB_NAME, location: 'default' });
  // create table if not exists
  await dbInstance.executeSql(`
    CREATE TABLE IF NOT EXISTS locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      accuracy REAL,
      altitude REAL,
      speed REAL,
      provider TEXT,
      timestamp INTEGER NOT NULL,
      atten_id TEXT,
      distance INTEGER NOT NULL
    );
  `);
  return dbInstance;
}

export async function insertLocation({ latitude, longitude, accuracy, altitude = null, speed, provider = null, timestamp = Date.now(),distance,atten_id }) {
    //  console.log("🟡 INSERT START:", latitude, longitude, accuracy = null, altitude = null, speed = null, provider = null, timestamp = Date.now(),distance,atten_id );
  const db = await openDB();
  const sql = `INSERT INTO locations (latitude, longitude, accuracy, altitude, speed, provider, timestamp,distance,atten_id) VALUES (?, ?, ?, ?, ?, ?, ?,?,?);`;
  const params = [latitude, longitude, accuracy, altitude, speed, provider, timestamp,distance,atten_id];
  // console.log("📌 SQL PARAMS:", params);

  const [result] = await db.executeSql(sql, params);
      // console.log("🟢 INSERT SUCCESS → ID:", result.insertId);
  return result.insertId;
}

export async function fetchAllLocations(limit = 1000) {
  const db = await openDB();
  const [result] = await db.executeSql(`SELECT * FROM locations ORDER BY id DESC LIMIT ?;`, [limit]);
  const rows = [];
  for (let i = 0; i < result.rows.length; i++) rows.push(result.rows.item(i));
  return rows;
}

export async function clearAllLocations() {
  const db = await openDB();
  await db.executeSql(`DELETE FROM locations;`);
}