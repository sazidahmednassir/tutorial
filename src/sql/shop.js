// Both the lesson builder and the browser exercises use this disposable bookshop.
export const schema = `
  PRAGMA foreign_keys = ON;
  CREATE TABLE books (
    id INTEGER PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL,
    price INTEGER NOT NULL CHECK(price >= 0), stock INTEGER NOT NULL DEFAULT 0 CHECK(stock >= 0)
  );
  CREATE TABLE customers (
    id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL, phone TEXT
  );
  CREATE TABLE orders (
    id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id),
    book_id INTEGER NOT NULL REFERENCES books(id),
    quantity INTEGER NOT NULL CHECK(quantity > 0), ordered_on TEXT NOT NULL
  );
  INSERT INTO books VALUES
    (1, 'নদীর ডাক', 'গল্প', 200, 5),
    (2, 'রাতের তারা', 'বিজ্ঞান', 350, 0),
    (3, 'মেঘের ভেলা', 'গল্প', 150, 8),
    (4, 'সহজ গণিত', 'শিক্ষা', 300, 4),
    (5, 'নদীর পাড়', 'কবিতা', 200, 2),
    (6, 'বনের খবর', 'বিজ্ঞান', 300, 0);
  INSERT INTO customers VALUES
    (1, 'মিতা', 'ঢাকা', NULL),
    (2, 'রাফি', 'খুলনা', '01700'),
    (3, 'নীলা', 'ঢাকা', '01900'),
    (4, 'রবি', 'সিলেট', NULL);
  INSERT INTO orders VALUES
    (101, 1, 1, 2, '2025-03-01'),
    (102, 2, 3, 1, '2025-03-03'),
    (103, 1, 4, 1, '2025-03-07'),
    (104, 3, 1, 1, '2025-04-01'),
    (105, NULL, 2, 2, '2025-04-02');
`;

/**
 * @param {import('sql.js').SqlJsStatic} SQL
 * @param {string} query
 * @param {string} [parameter]
 */
export function runQuery(SQL, query, parameter) {
  const db = new SQL.Database();
  const results = [];
  let rowCount = 0;
  let statementCount = 0;
  try {
    db.run(schema);
    for (const stmt of db.iterateStatements(query)) {
      if (++statementCount > 20) throw new Error('একবারে সর্বোচ্চ ২০টি নির্দেশ চালাও।');
      if (parameter !== undefined) stmt.bind({ ':city': parameter });
      const columns = stmt.getColumnNames();
      const rows = [];
      while (stmt.step()) {
        if (++rowCount > 200) throw new Error('ফল অনেক বড়। LIMIT দিয়ে ২০০টির মধ্যে রাখো।');
        rows.push(stmt.get().map(value => {
          if (value instanceof Uint8Array) return `[${value.length} bytes]`;
          if (typeof value === 'string' && value.length > 2000) return value.slice(0, 2000) + '…';
          return value;
        }));
      }
      if (columns.length) results.push({ columns, rows });
    }
    if (!statementCount) throw new Error('আগে একটি SQL নির্দেশ লেখো।');
    return results;
  } finally {
    db.close();
  }
}
