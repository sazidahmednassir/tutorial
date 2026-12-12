import { describe, it, expect } from 'vitest';
import {
  classifyLinesToBlocks,
  detectRuntime,
  detectCalloutVariant,
} from '../scripts/pdf-block-classifier.mjs';

describe('detectRuntime', () => {
  it('detects browser, node, and universal runtime annotations', () => {
    expect(detectRuntime('// 🌐 browser\ndocument.title = "hi";')).toBe('browser');
    expect(detectRuntime('// 🟢 node\nconst fs = require("fs");')).toBe('node');
    expect(detectRuntime('console.log(2 + 2);')).toBe('both');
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
});
