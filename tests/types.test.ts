import { describe, it, expect } from 'vitest';
import { getAllChapters, type TocData } from '../src/types/content';

describe('content types helper', () => {
  it('flattens all chapters across parts in order', () => {
    const toc: TocData = {
      bookTitle: 'সহজ JavaScript',
      subtitle: 'JS কঠিন না',
      author: 'Ifte Samul Ohy',
      totalChapters: 2,
      parts: [
        {
          id: 'part-1',
          number: 'পর্ব ১',
          title: 'প্রথম প্রোগ্রাম',
          summary: 'শুরু',
          chapters: [
            { id: 'ch-01', slug: 'ch-01', partId: 'part-1', label: 'অধ্যায় ১', title: 'স্বাগতম', pageStart: 6, pageEnd: 11, codeCount: 3 },
          ],
        },
        {
          id: 'part-2',
          number: 'পর্ব ২',
          title: 'দাম, সংখ্যা ও লেখা',
          summary: 'ভ্যারিয়েবল',
          chapters: [
            { id: 'ch-04', slug: 'ch-04', partId: 'part-2', label: 'অধ্যায় ৪', title: 'বাক্স', pageStart: 30, pageEnd: 40, codeCount: 5 },
          ],
        },
      ],
    };
    expect(getAllChapters(toc).map((c) => c.slug)).toEqual(['ch-01', 'ch-04']);
  });
});
