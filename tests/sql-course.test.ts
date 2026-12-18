// @vitest-environment node
import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import initSqlJs, { type SqlJsStatic } from 'sql.js';
import { runQuery } from '../src/sql/shop.js';
import tables from '../src/sql/tables.json';
import { getAllChapters, type ChapterData, type TocData } from '../src/types/content';

const root = 'public/data/courses/sql';
const toc: TocData = JSON.parse(fs.readFileSync(`${root}/toc.json`, 'utf8'));
let SQL: SqlJsStatic;

beforeAll(async () => {
  SQL = await initSqlJs();
});

describe('bookshop SQL course', () => {
  it('shows the same tables in the data browser and the database', () => {
    expect(toc.parts).toHaveLength(6);
    expect(getAllChapters(toc)).toHaveLength(32);
    expect(tables.map(table => table.name)).toEqual(['books', 'customers', 'orders']);
    for (const { name, columns, rows } of tables) {
      expect(runQuery(SQL, `SELECT * FROM ${name} ORDER BY id`)).toEqual([{ columns, rows }]);
    }
  });

  it.each(getAllChapters(toc))('matches the example and solution results for $slug', ({ slug }) => {
    const chapter: ChapterData = JSON.parse(fs.readFileSync(`${root}/chapters/${slug}.json`, 'utf8'));
    const example = chapter.blocks.find(b => b.type === 'sql');
    const answer = chapter.blocks.find(b => b.type === 'sql-answer');
    if (!example || !answer) throw new Error('Missing exercise or solution');
    expect(example.exampleResults.length).toBeGreaterThan(0);
    expect(answer.solutionResults.length).toBeGreaterThan(0);
    expect(runQuery(SQL, example.query, example.parameter)).toEqual(example.exampleResults);
    expect(runQuery(SQL, answer.solution, example.parameter)).toEqual(answer.solutionResults);
  });

  it('allows changes within a run and starts the next exercise with fresh data', () => {
    const count = 'SELECT COUNT(*) FROM books;';
    const result = runQuery(SQL, 'DELETE FROM books WHERE id = 6; ' + count);
    expect(result[0].rows).toEqual([[5]]);
    expect(runQuery(SQL, count)[0].rows).toEqual([[6]]);
    expect(() => runQuery(SQL, 'DELETE FROM books WHERE id = 1')).toThrow(/FOREIGN KEY/);
  });

  it('binds city names as data and returns columns even when no rows match', () => {
    const query = 'SELECT name FROM customers WHERE city = :city ORDER BY id';
    expect(runQuery(SQL, query, 'ঢাকা')[0].rows).toEqual([['মিতা'], ['নীলা']]);
    expect(runQuery(SQL, query, "O'Brien")).toEqual([{ columns: ['name'], rows: [] }]);
  });

  it('caps the number of rows returned to the browser', () => {
    expect(() => runQuery(SQL, 'SELECT * FROM books a, books b, books c')).toThrow(/LIMIT/);
  });
});
