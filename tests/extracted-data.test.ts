import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { TocData, ChapterData, SearchEntry } from '../src/types/content';

const DATA_DIR = path.resolve(process.cwd(), 'public/data');

describe('extracted book JSON integrity', () => {
  it('generates toc.json with all 10 parts and at least 46 chapters', () => {
    const toc: TocData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'toc.json'), 'utf8'));
    expect(toc.parts.length).toBeGreaterThanOrEqual(10);
    const total = toc.parts.reduce((sum, p) => sum + p.chapters.length, 0);
    expect(total).toBeGreaterThanOrEqual(46);
    expect(toc.totalChapters).toBe(total);
  });

  it('generates valid non-empty chapter JSON files with zero license leaks and clean prev/next links', () => {
    const toc: TocData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'toc.json'), 'utf8'));
    const all = toc.parts.flatMap((p) => p.chapters);
    for (let i = 0; i < all.length; i++) {
      const ch = all[i];
      const filePath = path.join(DATA_DIR, 'chapters', `${ch.slug}.json`);
      expect(fs.existsSync(filePath), `Missing ${ch.slug}.json`).toBe(true);
      const raw = fs.readFileSync(filePath, 'utf8');
      expect(raw).not.toMatch(/Licensed to/i);
      expect(raw).not.toMatch(/Do not redistribute/i);
      const parsed: ChapterData = JSON.parse(raw);
      expect(parsed.blocks.length).toBeGreaterThan(0);
      expect(parsed.prevSlug).toBe(i > 0 ? all[i - 1].slug : null);
      expect(parsed.nextSlug).toBe(i < all.length - 1 ? all[i + 1].slug : null);
    }
  });

  it('generates search-index.json matching toc chapters', () => {
    const toc: TocData = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'toc.json'), 'utf8'));
    const index: SearchEntry[] = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'search-index.json'), 'utf8')
    );
    expect(index.length).toBeGreaterThanOrEqual(46);
    expect(index.length).toBe(toc.totalChapters);
  });
});
