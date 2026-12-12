import { describe, it, expect } from 'vitest';
import {
  classifyLinesToBlocks,
  detectRuntime,
  detectCodeLanguage,
  detectCalloutVariant,
} from '../scripts/pdf-block-classifier.mjs';

describe('detectRuntime', () => {
  it('detects browser, node, terminal, and universal runtime annotations', () => {
    expect(detectRuntime('// 🌐 browser\ndocument.title = "hi";')).toBe('browser');
    expect(detectRuntime('<!-- 🌐 browser -->\n<p>hi</p>')).toBe('browser');
    expect(detectRuntime('// 🟢 node\nconst fs = require("fs");')).toBe('node');
    expect(detectRuntime('git commit -m "init"')).toBe('terminal');
    expect(detectRuntime('$ npm run dev')).toBe('terminal');
    expect(detectRuntime('echo hello', 'bash')).toBe('terminal');
    expect(detectRuntime('console.log(2 + 2);')).toBe('both');
  });
});

describe('detectCodeLanguage', () => {
  it('detects HTML comments, bash/git commands, and HTML/CSS/JS snippets', () => {
    expect(detectCodeLanguage('<!-- 🌐 browser -->\n<button id="b">Click</button>')).toBe('html');
    expect(detectCodeLanguage('html <!-- Vue -->\n<p>{{ name }}</p>')).toBe('html');
    expect(detectCodeLanguage('.box { color: red; }')).toBe('css');
    expect(detectCodeLanguage('const x = 42;')).toBe('javascript');
    expect(detectCodeLanguage('git status\ngit add .')).toBe('bash');
    expect(detectCodeLanguage('$ mkdir dokan && cd dokan')).toBe('bash');
    expect(detectCodeLanguage('bash git init')).toBe('bash');
    expect(detectCodeLanguage('sh ls -la')).toBe('bash');
    expect(detectCodeLanguage('FUNCTION gono(chithi)\n  RETURN chithi')).toBe('text');
  });
});

describe('detectCalloutVariant', () => {
  it('recognizes all 4 book callout box types', () => {
    expect(detectCalloutVariant('🪄 জাদুর কৌশল: শর্টকাট')?.variant).toBe('tip');
    expect(detectCalloutVariant('⚠ ফাঁদ: সাবধান')?.variant).toBe('trap');
    expect(detectCalloutVariant('🪟 পাশের শহরের জানালা: React')?.variant).toBe('framework');
    expect(detectCalloutVariant('🔥 কঠিন ধাঁধা')?.variant).toBe('puzzle');
    expect(detectCalloutVariant('সাধারণ অনুচ্ছেদ')).toBeNull();
  });
});

describe('classifyLinesToBlocks', () => {
  it('groups heading, paragraph, code, list, and callout lines into typed ContentBlocks', () => {
    const lines = [
      { text: 'ভ্যারিয়েবল কী?', isHeading: true, fontSize: 16, isCode: false },
      { text: 'ভ্যারিয়েবল হলো একটি বাক্স।', isHeading: false, fontSize: 11, isCode: false },
      { text: 'let name = "ঢাকা";', isHeading: false, fontSize: 10, isCode: true },
      { text: 'console.log(name);', isHeading: false, fontSize: 10, isCode: true },
      { text: '• প্রথম আইটেম', isHeading: false, fontSize: 11, isCode: false },
      { text: '• দ্বিতীয় আইটেম', isHeading: false, fontSize: 11, isCode: false },
      { text: '🪄 জাদুর কৌশল: সবসময় const ব্যবহার করো।', isHeading: false, fontSize: 11, isCode: false },
    ];
    const blocks = classifyLinesToBlocks(lines);
    expect(blocks.map((b) => b.type)).toEqual(['heading', 'paragraph', 'code', 'list', 'callout']);
    expect(blocks[2]).toMatchObject({
      type: 'code',
      language: 'javascript',
      runtime: 'both',
      code: 'let name = "ঢাকা";\nconsole.log(name);',
    });
    expect(blocks[3]).toMatchObject({
      type: 'list',
      ordered: false,
      items: ['প্রথম আইটেম', 'দ্বিতীয় আইটেম'],
    });
    expect(blocks[4]).toMatchObject({ type: 'callout', variant: 'tip' });
  });

  it('collects multi-paragraph callout body even when a vertical gap follows the callout header', () => {
    const lines = [
      { text: '🪟 পাশের শহরের জানালা', isHeading: false, fontSize: 11, isCode: false, minX: 75 },
      {
        text: 'React ও Vue জাভাস্ক্রিপ্টের উপর তৈরি।',
        isHeading: false,
        fontSize: 11,
        isCode: false,
        minX: 75,
        paragraphBreakAfterPrevious: true,
      },
      {
        text: 'তাই আগে জাভাস্ক্রিপ্ট ভালো করে শেখো।',
        isHeading: false,
        fontSize: 11,
        isCode: false,
        minX: 75,
        paragraphBreakAfterPrevious: true,
      },
      {
        text: 'এটি বাইরের সাধারণ অনুচ্ছেদ।',
        isHeading: false,
        fontSize: 11,
        isCode: false,
        minX: 57,
        paragraphBreakAfterPrevious: true,
      },
    ];
    const blocks = classifyLinesToBlocks(lines);
    expect(blocks.map((b) => b.type)).toEqual(['callout', 'paragraph']);
    expect(blocks[0]).toEqual({
      type: 'callout',
      variant: 'framework',
      title: '🪟 পাশের শহরের জানালা',
      content: [
        'React ও Vue জাভাস্ক্রিপ্টের উপর তৈরি।',
        'তাই আগে জাভাস্ক্রিপ্ট ভালো করে শেখো।',
      ],
    });
  });

  it('merges wrapped list continuation lines and handles tight-spaced numbered lists without matching decimals', () => {
    const lines = [
      { text: '1.নতুন আইটেম শুরু হলো', isHeading: false, fontSize: 11, isCode: false },
      { text: 'এবং পরের লাইনে চলতে থাকল।', isHeading: false, fontSize: 11, isCode: false, paragraphBreakAfterPrevious: false },
      { text: '2."Java আর JavaScript আলাদা।"', isHeading: false, fontSize: 11, isCode: false, paragraphBreakAfterPrevious: true },
      { text: '3.14 হলো পাই এর মান।', isHeading: false, fontSize: 11, isCode: false, paragraphBreakAfterPrevious: true },
    ];
    const blocks = classifyLinesToBlocks(lines);
    expect(blocks.map((b) => b.type)).toEqual(['list', 'paragraph']);
    expect(blocks[0]).toEqual({
      type: 'list',
      ordered: true,
      items: ['নতুন আইটেম শুরু হলো এবং পরের লাইনে চলতে থাকল।', '"Java আর JavaScript আলাদা।"'],
    });
    expect(blocks[1]).toEqual({
      type: 'paragraph',
      text: '3.14 হলো পাই এর মান।',
    });
  });

  it('strips indented language badges including bash/sh/shell and preserves badge-indicated language', () => {
    const lines = [
      { text: '  html @if (isPaid) { <p>OK</p> }', rawText: '  html @if (isPaid) { <p>OK</p> }', isHeading: false, fontSize: 8.6, isCode: true },
      { text: '  jsx { color: red }', rawText: '  jsx { color: red }', isHeading: false, fontSize: 8.6, isCode: true },
      { text: '  bash git switch -c feature', rawText: '  bash git switch -c feature', isHeading: false, fontSize: 8.0, isCode: true },
    ];
    const htmlBlocks = classifyLinesToBlocks([lines[0]]);
    expect(htmlBlocks[0]).toMatchObject({
      type: 'code',
      language: 'html',
      code: '@if (isPaid) { <p>OK</p> }',
    });
    const jsxBlocks = classifyLinesToBlocks([lines[1]]);
    expect(jsxBlocks[0]).toMatchObject({
      type: 'code',
      language: 'javascript',
      code: '{ color: red }',
    });
    const bashBlocks = classifyLinesToBlocks([lines[2]]);
    expect(bashBlocks[0]).toMatchObject({
      type: 'code',
      language: 'bash',
      runtime: 'terminal',
      code: 'git switch -c feature',
    });
  });

  it('does not truncate long multi-paragraph puzzle callouts mid-sentence', () => {
    const lines = [
      { text: '🔥 কঠিন ধাঁধা', isHeading: false, fontSize: 16, isCode: false, minX: 57 },
      ...Array.from({ length: 10 }, (_, idx) => ([
        { text: `অনুচ্ছেদ ${idx + 1} প্রথম অংশ`, isHeading: false, fontSize: 11, isCode: false, minX: 57, paragraphBreakAfterPrevious: true },
        { text: `দ্বিতীয় অংশ।`, isHeading: false, fontSize: 11, isCode: false, minX: 57, paragraphBreakAfterPrevious: false },
      ])).flat(),
    ];
    const blocks = classifyLinesToBlocks(lines);
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toMatchObject({ type: 'callout', variant: 'puzzle' });
    if (blocks[0].type === 'callout' && blocks[0].content) {
      expect(blocks[0].content).toHaveLength(10);
      expect(blocks[0].content[9]).toBe('অনুচ্ছেদ 10 প্রথম অংশ দ্বিতীয় অংশ।');
    }
  });
});
