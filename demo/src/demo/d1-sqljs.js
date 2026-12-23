// The part of D1 that the admin and public routes use, over a sql.js database. src/worker/d1-shim.js is the same thing for Node.
export function d1(db) {
  const rows = (sql, args) => {
    const s = db.prepare(sql), out = [];
    try { s.bind(args); while (s.step()) out.push(s.getAsObject()); return out; } finally { s.free(); }
  };
  const run = (sql, args) => { db.run(sql, args); return { success: true, meta: { changes: db.getRowsModified(), last_row_id: db.exec('SELECT last_insert_rowid()')[0].values[0][0] } }; };
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    run: async () => run(sql, args),
    exec: () => run(sql, args), // for batch() only
    first: async () => rows(sql, args)[0] ?? null,
    all: async () => ({ results: rows(sql, args) }),
  });
  return { prepare: (sql) => stmt(sql),
    // Writes only, as one transaction like D1: all of them or none.
    async batch(stmts) {
      db.run('BEGIN');
      try { const out = stmts.map((s) => s.exec()); db.run('COMMIT'); return out; } catch (err) { db.run('ROLLBACK'); throw err; }
    } };
}
