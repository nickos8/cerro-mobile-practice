import * as SQLite from 'expo-sqlite';

const COLUMNS = ['id', 'kind', 'key', 'path', 'body', 'tapped_at', 'state', 'note', 'sent_at'];

// Saves the queue in a small database on the phone, so it survives closing the app.
export function createSqliteStorage() {
  const db = SQLite.openDatabaseSync('cerro.db');
  db.execSync(`CREATE TABLE IF NOT EXISTS queue (${COLUMNS.map((c) => `"${c}" TEXT`).join(', ')})`);

  return {
    insert: (item) =>
      db.runAsync(
        `INSERT INTO queue VALUES (${COLUMNS.map(() => '?').join(', ')})`,
        COLUMNS.map((c) => (c === 'body' ? JSON.stringify(item.body) : item[c]))
      ),
    // `changes` only has names from COLUMNS: state, note and sent_at (see queue.js).
    update: (id, changes) =>
      db.runAsync(
        `UPDATE queue SET ${Object.keys(changes).map((c) => `"${c}" = ?`).join(', ')} WHERE id = ?`,
        [...Object.values(changes), id]
      ),
    all: async () => {
      const rows = await db.getAllAsync('SELECT * FROM queue ORDER BY rowid');
      return rows.map((row) => ({ ...row, body: JSON.parse(row.body) }));
    },
    clear: () => db.runAsync('DELETE FROM queue'),
  };
}
