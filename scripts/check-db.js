const sqlite3 = require('sqlite3').verbose();
const path = './db/vki-web.db';

console.log('Checking DB at', path);
const db = new sqlite3.Database(path, (err) => {
  if (err) {
    console.error('OPEN ERROR', err);
    process.exit(1);
  }
  db.all("SELECT name, type FROM sqlite_master WHERE type IN ('table','index')", [], (err, rows) => {
    if (err) {
      console.error('QUERY ERROR', err);
      process.exit(1);
    }
    console.log('OK. SQLite objects:');
    console.table(rows);
    db.close();
  });
});
