import SQLite from 'react-native-sqlite-storage';

SQLite.enablePromise(false);

const db = SQLite.openDatabase(
  { name: 'gps.db', location: 'default' },
  () => console.log('SQLite DB opened'),
  err => console.log('SQLite error', err)
);

export const initDB = () => {
  db.transaction(tx => {
    // पुराना table drop करें
    // tx.executeSql('DROP TABLE IF EXISTS locations');
    
    // नया table बनाएं with timestamp column
    tx.executeSql(`
      CREATE TABLE IF NOT EXISTS locations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lat REAL,
        lng REAL,
        accuracy REAL,
        distance REAL,
        totalDistance REAL,
        speed REAL,
        timestamp REAL,
        time TEXT
      )
    `);
  });
};

export const insertLocation = (data) => {
  console.log('Inserting location data:', data);
  db.transaction(tx => {
    tx.executeSql(
      `INSERT INTO locations
       (lat, lng, accuracy, distance, totalDistance, time, speed, timestamp)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.latitude,
        data.longitude,
        data.accuracy,
        data.distance,
        data.totalDistance,
        data.time,
        data.speed,
        data.timestamp,
      ]
    );
  });
};

export const getAllLocations = (callback) => {
  db.transaction(tx => {
    tx.executeSql(
      `SELECT * FROM locations ORDER BY id ASC`,
      [],
      (_, res) => callback(res.rows.raw())
    );
  });
};

export const clearLocations = () => {
  db.transaction(tx => {
    tx.executeSql(`DELETE FROM locations`);
  });
};

export default db;