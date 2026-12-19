import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { transform } from 'sucrase';
import type {
  CoursesManifest,
  CourseId,
  TocData,
  ChapterData,
  SearchEntry,
} from '../src/types/content';

const DATA_DIR = path.resolve(process.cwd(), 'public/data');
const EXPECTED_COURSES: CourseId[] = [
  'js',
  'typescript',
  'sql',
  'linux',
  'networking',
  'docker',
  'mobile-automation',
  'manual-testing',
  'algorithm',
  'git-github',
  'git-cheat-sheet',
];

describe('extracted multi-course JSON integrity', () => {
  it('generates courses.json with all 11 courses and removes legacy root toc/chapters', () => {
    expect(fs.existsSync(path.join(DATA_DIR, 'toc.json'))).toBe(false);
    expect(fs.existsSync(path.join(DATA_DIR, 'chapters'))).toBe(false);

    const manifest: CoursesManifest = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses.json'), 'utf8')
    );
    expect(manifest.courses.map((c) => c.id)).toEqual(EXPECTED_COURSES);

    for (const course of manifest.courses) {
      const tocPath = path.join(DATA_DIR, 'courses', course.id, 'toc.json');
      expect(fs.existsSync(tocPath), `Missing ${tocPath}`).toBe(true);
      const toc: TocData = JSON.parse(fs.readFileSync(tocPath, 'utf8'));
      const total = toc.parts.reduce((sum, p) => sum + p.chapters.length, 0);
      expect(total).toBeGreaterThan(0);
      expect(toc.totalChapters).toBe(total);
      expect(course.totalChapters).toBe(total);
      expect(course.totalParts).toBe(toc.parts.length);
    }

    const jsToc: TocData = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses', 'js', 'toc.json'), 'utf8')
    );
    expect(jsToc.parts.length).toBeGreaterThanOrEqual(10);
    expect(jsToc.totalChapters).toBeGreaterThanOrEqual(46);
  });

  it('generates valid non-empty chapter JSON files with zero license leaks and clean prev/next links across all courses', () => {
    const manifest: CoursesManifest = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses.json'), 'utf8')
    );

    for (const course of manifest.courses) {
      const toc: TocData = JSON.parse(
        fs.readFileSync(path.join(DATA_DIR, 'courses', course.id, 'toc.json'), 'utf8')
      );
      const all = toc.parts.flatMap((p) => p.chapters);
      for (let i = 0; i < all.length; i++) {
        const ch = all[i];
        const filePath = path.join(DATA_DIR, 'courses', course.id, 'chapters', `${ch.slug}.json`);
        expect(fs.existsSync(filePath), `Missing ${course.id}/${ch.slug}.json`).toBe(true);
        const raw = fs.readFileSync(filePath, 'utf8');
        expect(raw, `License leak in ${course.id}/${ch.slug}`).not.toMatch(/Licensed to/i);
        expect(raw, `Redistribute leak in ${course.id}/${ch.slug}`).not.toMatch(/Do not redistribute/i);
        const parsed: ChapterData = JSON.parse(raw);
        expect(parsed.blocks.length, `Empty blocks in ${course.id}/${ch.slug}`).toBeGreaterThan(0);
        expect(parsed.prevSlug).toBe(i > 0 ? all[i - 1].slug : null);
        expect(parsed.nextSlug).toBe(i < all.length - 1 ? all[i + 1].slug : null);
      }
    }
  });

  it('has zero title-only callouts, zero pre-base-before-bullet artifacts, zero undecoded glyphs, and zero leftover code badges across all courses', () => {
    const manifest: CoursesManifest = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses.json'), 'utf8')
    );

    let titleOnlyCallouts = 0;
    let preBulletArtifacts = 0;
    let undecodedGlyphs = 0;
    let puaLeaks = 0;
    let uKarSplits = 0;
    let htmlCommentMisclassified = 0;
    let leftoverCodeBadges = 0;
    let duplicateHeadingIds = 0;
    let doubledIiArtifacts = 0;
    let candrabinduBeforeAa = 0;
    let mergedGitBanners = 0;
    let misclassifiedAlgoPseudo = 0;

    for (const course of manifest.courses) {
      const toc: TocData = JSON.parse(
        fs.readFileSync(path.join(DATA_DIR, 'courses', course.id, 'toc.json'), 'utf8')
      );
      const all = toc.parts.flatMap((p) => p.chapters);

      for (const ch of all) {
        const raw = fs.readFileSync(
          path.join(DATA_DIR, 'courses', course.id, 'chapters', `${ch.slug}.json`),
          'utf8'
        );
        const parsed: ChapterData = JSON.parse(raw);

        if (/[েিৈ][•▪▸]/.test(raw)) preBulletArtifacts++;
        if (/[\u2800-\u29FF\u2C00-\u2DFF]/.test(raw)) undecodedGlyphs++;
        if (/[\uE000-\uF0FF]/.test(raw)) puaLeaks++;
        if (/(?:গু\s+লো|গু\s+রুত্ব|দ্রু\s+ত|শু\s+ধু)/.test(raw)) uKarSplits++;
        if (/\u09C0\u09C0/.test(raw)) doubledIiArtifacts++;
        if (/\u0981\u09BE/.test(raw)) candrabinduBeforeAa++;

        if (
          course.id === 'git-github' &&
          parsed.blocks[0]?.type === 'paragraph' &&
          /^অধ্যায়\s+[০-৯]+\s*[—–:-]/.test(parsed.blocks[0].text)
        ) {
          mergedGitBanners++;
        }

        const seenHeadingIds = new Set<string>();
        for (const b of parsed.blocks) {
          if (b.type === 'heading') {
            if (seenHeadingIds.has(b.id)) duplicateHeadingIds++;
            seenHeadingIds.add(b.id);
          }
          if (b.type === 'callout' && b.content.length === 1 && b.content[0].trim() === b.title.trim()) {
            titleOnlyCallouts++;
          }
          if (b.type === 'code' && b.code.trim().startsWith('<!--') && b.language !== 'html') {
            htmlCommentMisclassified++;
          }
          if (b.type === 'code' && /^\s*(?:js|ts|jsx|html|bash|sh|shell)\s+/i.test(b.code)) {
            leftoverCodeBadges++;
          }
          if (
            course.id === 'algorithm' &&
            b.type === 'code' &&
            b.language === 'javascript' &&
            (/←|\b(?:FUNCTION|RETURN)\b|^\s*(?:def\s+|#include|[০-৯]+\.)/m.test(b.code))
          ) {
            misclassifiedAlgoPseudo++;
          }
        }
      }
    }

    expect(titleOnlyCallouts).toBe(0);
    expect(preBulletArtifacts).toBe(0);
    expect(undecodedGlyphs).toBe(0);
    expect(puaLeaks).toBe(0);
    expect(uKarSplits).toBe(0);
    expect(htmlCommentMisclassified).toBe(0);
    expect(leftoverCodeBadges).toBe(0);
    expect(duplicateHeadingIds).toBe(0);
    expect(doubledIiArtifacts).toBe(0);
    expect(candrabinduBeforeAa).toBe(0);
    expect(mergedGitBanners).toBe(0);
    expect(misclassifiedAlgoPseudo).toBe(0);
  });

  it('generates unified search-index.json covering all 11 courses (272 entries) with courseId and courseShortLabel', () => {
    const manifest: CoursesManifest = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses.json'), 'utf8')
    );
    const index: SearchEntry[] = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'search-index.json'), 'utf8')
    );

    const expectedTotal = manifest.courses.reduce((sum, c) => sum + c.totalChapters, 0);
    expect(expectedTotal).toBe(272);
    expect(index.length).toBe(expectedTotal);

    for (const course of manifest.courses) {
      const courseEntries = index.filter((e) => e.courseId === course.id);
      expect(courseEntries.length).toBe(course.totalChapters);
      expect(courseEntries.every((e) => e.courseShortLabel === course.shortLabel)).toBe(true);
    }
  });

  it('validates typescript course structure (4 parts, 20 chapters, hasRunnableJs) and transpiles all TS blocks cleanly with sucrase', () => {
    const manifest: CoursesManifest = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses.json'), 'utf8')
    );
    const tsCourse = manifest.courses.find((c) => c.id === 'typescript');
    expect(tsCourse).toBeDefined();
    expect(tsCourse?.hasRunnableJs).toBe(true);
    expect(tsCourse?.totalParts).toBe(4);
    expect(tsCourse?.totalChapters).toBe(20);

    const tsToc: TocData = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses', 'typescript', 'toc.json'), 'utf8')
    );
    expect(tsToc.parts.length).toBe(4);
    expect(tsToc.totalChapters).toBe(20);

    const allChapters = tsToc.parts.flatMap((p) => p.chapters);
    expect(allChapters.length).toBe(20);

    let tsBlockCount = 0;
    const transpileErrors: string[] = [];

    for (const ch of allChapters) {
      const parsed: ChapterData = JSON.parse(
        fs.readFileSync(path.join(DATA_DIR, 'courses', 'typescript', 'chapters', `${ch.slug}.json`), 'utf8')
      );
      const headingIds = new Set<string>();
      for (const block of parsed.blocks) {
        if (block.type === 'heading') {
          expect(headingIds.has(block.id), `Duplicate heading id ${block.id} in ${ch.slug}`).toBe(false);
          headingIds.add(block.id);
        }
        if (block.type === 'code' && block.language === 'typescript') {
          tsBlockCount++;
          try {
            const out = transform(block.code, { transforms: ['typescript'] });
            expect(out.code.length).toBeGreaterThan(0);
          } catch (err) {
            transpileErrors.push(`${ch.slug}: ${err instanceof Error ? err.message : String(err)}`);
          }
        }
      }
    }

    expect(tsBlockCount).toBeGreaterThanOrEqual(40);
    expect(transpileErrors).toEqual([]);
  });

  it('validates linux course structure (4 parts, 20 chapters, hasRunnableJs: false) and checks all bash blocks with bash -n', () => {
    const manifest: CoursesManifest = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses.json'), 'utf8')
    );
    const linuxCourse = manifest.courses.find((c) => c.id === 'linux');
    expect(linuxCourse).toBeDefined();
    expect(linuxCourse?.hasRunnableJs).toBe(false);
    expect(linuxCourse?.totalParts).toBe(4);
    expect(linuxCourse?.totalChapters).toBe(20);

    const linuxToc: TocData = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses', 'linux', 'toc.json'), 'utf8')
    );
    expect(linuxToc.parts.length).toBe(4);
    expect(linuxToc.totalChapters).toBe(20);

    const allChapters = linuxToc.parts.flatMap((p) => p.chapters);
    expect(allChapters.length).toBe(20);

    let bashBlockCount = 0;
    const bashSyntaxErrors: string[] = [];

    for (const ch of allChapters) {
      const parsed: ChapterData = JSON.parse(
        fs.readFileSync(path.join(DATA_DIR, 'courses', 'linux', 'chapters', `${ch.slug}.json`), 'utf8')
      );
      const headingIds = new Set<string>();
      for (const block of parsed.blocks) {
        if (block.type === 'heading') {
          expect(headingIds.has(block.id), `Duplicate heading id ${block.id} in ${ch.slug}`).toBe(false);
          expect(block.id.endsWith('-'), `Trailing hyphen in heading id ${block.id} in ${ch.slug}`).toBe(false);
          headingIds.add(block.id);
        }
        if (block.type === 'code' && block.language === 'bash') {
          bashBlockCount++;
          const res = spawnSync('bash', ['-n'], {
            input: block.code,
            encoding: 'utf8',
          });
          if (res.status !== 0) {
            bashSyntaxErrors.push(`${ch.slug}: ${res.stderr || res.stdout || 'unknown error'}`);
          }
        }
      }
    }

    expect(bashBlockCount).toBeGreaterThanOrEqual(40);
    expect(bashSyntaxErrors).toEqual([]);
  });

  it('validates networking course structure (6 parts, 20 chapters, hasRunnableJs: true), JS syntax, and bash -n', () => {
    const manifest: CoursesManifest = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses.json'), 'utf8')
    );
    const netCourse = manifest.courses.find((c) => c.id === 'networking');
    expect(netCourse).toBeDefined();
    expect(netCourse?.hasRunnableJs).toBe(true);
    expect(netCourse?.totalParts).toBe(6);
    expect(netCourse?.totalChapters).toBe(20);

    const netToc: TocData = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses', 'networking', 'toc.json'), 'utf8')
    );
    expect(netToc.parts.length).toBe(6);
    expect(netToc.totalChapters).toBe(20);

    const allChapters = netToc.parts.flatMap((p) => p.chapters);
    expect(allChapters.length).toBe(20);

    let jsBlockCount = 0;
    let bashBlockCount = 0;
    const jsErrors: string[] = [];
    const bashSyntaxErrors: string[] = [];

    for (const ch of allChapters) {
      const parsed: ChapterData = JSON.parse(
        fs.readFileSync(path.join(DATA_DIR, 'courses', 'networking', 'chapters', `${ch.slug}.json`), 'utf8')
      );
      const headingIds = new Set<string>();
      for (const block of parsed.blocks) {
        if (block.type === 'heading') {
          expect(headingIds.has(block.id), `Duplicate heading id ${block.id} in ${ch.slug}`).toBe(false);
          expect(block.id.endsWith('-'), `Trailing hyphen in heading id ${block.id} in ${ch.slug}`).toBe(false);
          headingIds.add(block.id);
        }
        if (block.type === 'code' && block.language === 'javascript') {
          jsBlockCount++;
          try {
            new Function(block.code);
          } catch (err) {
            jsErrors.push(`${ch.slug}: ${err instanceof Error ? err.message : String(err)}`);
          }
        }
        if (block.type === 'code' && block.language === 'bash') {
          bashBlockCount++;
          const res = spawnSync('bash', ['-n'], {
            input: block.code,
            encoding: 'utf8',
          });
          if (res.status !== 0) {
            bashSyntaxErrors.push(`${ch.slug}: ${res.stderr || res.stdout || 'unknown error'}`);
          }
        }
      }
    }

    expect(jsBlockCount).toBeGreaterThanOrEqual(8);
    expect(bashBlockCount).toBeGreaterThanOrEqual(3);
    expect(jsErrors).toEqual([]);
    expect(bashSyntaxErrors).toEqual([]);
  });

  it('validates docker course structure (5 parts, 18 chapters, hasRunnableJs: false) and checks all bash blocks with bash -n', () => {
    const manifest: CoursesManifest = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses.json'), 'utf8')
    );
    const dockerCourse = manifest.courses.find((c) => c.id === 'docker');
    expect(dockerCourse).toBeDefined();
    expect(dockerCourse?.hasRunnableJs).toBe(false);
    expect(dockerCourse?.totalParts).toBe(5);
    expect(dockerCourse?.totalChapters).toBe(18);

    const dockerToc: TocData = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses', 'docker', 'toc.json'), 'utf8')
    );
    expect(dockerToc.parts.length).toBe(5);
    expect(dockerToc.totalChapters).toBe(18);

    const allChapters = dockerToc.parts.flatMap((p) => p.chapters);
    expect(allChapters.length).toBe(18);

    let bashBlockCount = 0;
    const bashSyntaxErrors: string[] = [];

    for (const ch of allChapters) {
      const parsed: ChapterData = JSON.parse(
        fs.readFileSync(path.join(DATA_DIR, 'courses', 'docker', 'chapters', `${ch.slug}.json`), 'utf8')
      );
      const headingIds = new Set<string>();
      for (const block of parsed.blocks) {
        if (block.type === 'heading') {
          expect(headingIds.has(block.id), `Duplicate heading id ${block.id} in ${ch.slug}`).toBe(false);
          expect(block.id.endsWith('-'), `Trailing hyphen in heading id ${block.id} in ${ch.slug}`).toBe(false);
          headingIds.add(block.id);
        }
        if (block.type === 'code' && block.language === 'bash') {
          bashBlockCount++;
          const res = spawnSync('bash', ['-n'], {
            input: block.code,
            encoding: 'utf8',
          });
          if (res.status !== 0) {
            bashSyntaxErrors.push(`${ch.slug}: ${res.stderr || res.stdout || 'unknown error'}`);
          }
        }
      }
    }

    expect(bashBlockCount).toBeGreaterThanOrEqual(25);
    expect(bashSyntaxErrors).toEqual([]);
  });

  it('validates mobile-automation course structure (6 parts, 40 chapters, hasRunnableJs: false), unique heading IDs, and clean Bengali', () => {
    const manifest: CoursesManifest = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses.json'), 'utf8')
    );
    const mobileCourse = manifest.courses.find((c) => c.id === 'mobile-automation');
    expect(mobileCourse).toBeDefined();
    expect(mobileCourse?.hasRunnableJs).toBe(false);
    expect(mobileCourse?.totalParts).toBe(6);
    expect(mobileCourse?.totalChapters).toBe(40);

    const mobileToc: TocData = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses', 'mobile-automation', 'toc.json'), 'utf8')
    );
    expect(mobileToc.parts.length).toBe(6);
    expect(mobileToc.totalChapters).toBe(40);

    const allChapters = mobileToc.parts.flatMap((p) => p.chapters);
    expect(allChapters.length).toBe(40);

    let codeBlockCount = 0;
    let tableCount = 0;
    let calloutCount = 0;

    for (const ch of allChapters) {
      const raw = fs.readFileSync(
        path.join(DATA_DIR, 'courses', 'mobile-automation', 'chapters', `${ch.slug}.json`),
        'utf8'
      );
      expect(raw, `PUA leak in mobile-automation/${ch.slug}`).not.toMatch(/[\uE000-\uF0FF]/);
      expect(raw, `Undecoded glyph in mobile-automation/${ch.slug}`).not.toMatch(/[\u2800-\u29FF\u2C00-\u2DFF\uFFFD]/);

      const parsed: ChapterData = JSON.parse(raw);
      expect(parsed.blocks.length).toBeGreaterThan(0);

      const headingIds = new Set<string>();
      let chCodeCount = 0;
      for (const block of parsed.blocks) {
        if (block.type === 'heading') {
          expect(headingIds.has(block.id), `Duplicate heading id ${block.id} in ${ch.slug}`).toBe(false);
          expect(block.id.endsWith('-'), `Trailing hyphen in heading id ${block.id} in ${ch.slug}`).toBe(false);
          headingIds.add(block.id);
        }
        if (block.type === 'code') {
          codeBlockCount++;
          chCodeCount++;
          expect(block.runtime).toBe('terminal');
        }
        if (block.type === 'table') {
          tableCount++;
          expect(block.headers.length).toBeGreaterThanOrEqual(2);
          for (const h of block.headers) {
            expect(h.trim().length, `Empty table header in mobile-automation/${ch.slug}`).toBeGreaterThan(0);
          }
          expect(block.rows.length).toBeGreaterThan(0);
        }
        if (block.type === 'callout') {
          calloutCount++;
        }
      }
      expect(parsed.codeCount).toBe(chCodeCount);
      expect(ch.codeCount).toBe(chCodeCount);
    }

    expect(codeBlockCount).toBeGreaterThanOrEqual(100);
    expect(tableCount).toBeGreaterThanOrEqual(40);
    expect(calloutCount).toBeGreaterThanOrEqual(40);
  });

  it('validates manual-testing course structure (5 parts, 25 chapters, bilingual Bengali+English callouts, clean tables)', () => {
    const manifest: CoursesManifest = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses.json'), 'utf8')
    );
    const mtCourse = manifest.courses.find((c) => c.id === 'manual-testing');
    expect(mtCourse).toBeDefined();
    expect(mtCourse?.hasRunnableJs).toBe(false);
    expect(mtCourse?.totalParts).toBe(5);
    expect(mtCourse?.totalChapters).toBe(25);

    const mtToc: TocData = JSON.parse(
      fs.readFileSync(path.join(DATA_DIR, 'courses', 'manual-testing', 'toc.json'), 'utf8')
    );
    expect(mtToc.parts.length).toBe(5);
    expect(mtToc.totalChapters).toBe(25);

    const allChapters = mtToc.parts.flatMap((p) => p.chapters);
    expect(allChapters.length).toBe(25);

    let tableCount = 0;
    let calloutCount = 0;

    for (const ch of allChapters) {
      const raw = fs.readFileSync(
        path.join(DATA_DIR, 'courses', 'manual-testing', 'chapters', `${ch.slug}.json`),
        'utf8'
      );
      expect(raw, `PUA leak in manual-testing/${ch.slug}`).not.toMatch(/[\uE000-\uF0FF]/);
      expect(raw, `Undecoded glyph in manual-testing/${ch.slug}`).not.toMatch(/[\u2800-\u29FF\u2C00-\u2DFF\uFFFD]/);
      expect(raw, `Missing Bengali in manual-testing/${ch.slug}`).toMatch(/[\u0980-\u09FF]/);

      const parsed: ChapterData = JSON.parse(raw);
      expect(parsed.blocks.length).toBeGreaterThan(0);

      const headingIds = new Set<string>();
      for (const block of parsed.blocks) {
        if (block.type === 'heading') {
          expect(headingIds.has(block.id), `Duplicate heading id ${block.id} in ${ch.slug}`).toBe(false);
          expect(block.id.endsWith('-'), `Trailing hyphen in heading id ${block.id} in ${ch.slug}`).toBe(false);
          headingIds.add(block.id);
        }
        if (block.type === 'table') {
          tableCount++;
          expect(block.headers.length).toBeGreaterThanOrEqual(2);
          for (const h of block.headers) {
            expect(h.trim().length, `Empty table header in manual-testing/${ch.slug}`).toBeGreaterThan(0);
          }
          expect(block.rows.length).toBeGreaterThan(0);
        }
        if (block.type === 'callout') {
          calloutCount++;
        }
      }

      if (ch.slug.startsWith('ch-')) {
        const callouts = parsed.blocks.filter((b) => b.type === 'callout');
        const variants = new Set(callouts.map((c) => c.variant));
        expect(variants.has('puzzle'), `Missing Bengali puzzle callout in ${ch.slug}`).toBe(true);
        expect(variants.has('trap'), `Missing SCENARIO trap callout in ${ch.slug}`).toBe(true);
        expect(variants.has('tip'), `Missing SAY THIS tip callout in ${ch.slug}`).toBe(true);
        expect(variants.has('framework'), `Missing WHY framework callout in ${ch.slug}`).toBe(true);
        const titles = callouts.map((c) => c.title).join(' | ');
        expect(titles).toContain('SCENARIO');
        expect(titles).toContain('SAY THIS');
        expect(titles).toContain('WHY');
      }
    }

    expect(tableCount).toBeGreaterThanOrEqual(2);
    expect(calloutCount).toBeGreaterThanOrEqual(90);
  });
});
