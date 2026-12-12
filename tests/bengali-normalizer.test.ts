import { describe, it, expect } from 'vitest';
import { normalizeBengaliText, isLicenseOrFooterLine } from '../scripts/bengali-normalizer.mjs';

describe('normalizeBengaliText', () => {
  it('reorders pre-base vowel signs (ি, ে, ৈ) after their consonant', () => {
    // Visual order "েদখ" -> logical order "দেখ"
    expect(normalizeBengaliText('েদখ')).toBe('দেখ');
    // Visual order "িকছু" -> logical order "কিছু"
    expect(normalizeBengaliText('িকছু')).toBe('কিছু');
    // Visual order "ৈতরি" -> logical order "তৈরি"
    expect(normalizeBengaliText('ৈতরি')).toBe('তৈরি');
  });

  it('reorders pre-base vowel signs after consonant conjuncts (C + ্ + C)', () => {
    // Visual order "েপ্রাগ্রাম" -> "প্রোগ্রাম"
    expect(normalizeBengaliText('েপ্রাগ্রাম')).toBe('প্রোগ্রাম');
    // Visual order "িভত" -> "ভিত"
    expect(normalizeBengaliText('িভত')).toBe('ভিত');
  });

  it('merges split two-part vowel signs (ে + C + া -> C + ো, ে + C + ৗ -> C + ৌ)', () => {
    expect(normalizeBengaliText('েকাড')).toBe('কোড');
    expect(normalizeBengaliText('েকৗশল')).toBe('কৌশল');
  });

  it('preserves already-valid logical Unicode Bengali and English text', () => {
    expect(normalizeBengaliText('জাদুর শহর JS কঠিন না।')).toBe('জাদুর শহর JS কঠিন না।');
    expect(normalizeBengaliText('বানিয়েছে অধ্যায়ের কয়েক দাঁড়িয়ে')).toBe('বানিয়েছে অধ্যায়ের কয়েক দাঁড়িয়ে');
  });
});

describe('isLicenseOrFooterLine', () => {
  it('detects personal license footer and standalone page numbers', () => {
    expect(isLicenseOrFooterLine('Licensed to sazidahmednassir@gmail.com · Do not redistribute')).toBe(true);
    expect(isLicenseOrFooterLine('১২৩')).toBe(true);
    expect(isLicenseOrFooterLine('42')).toBe(true);
    expect(isLicenseOrFooterLine('অধ্যায় ১: জাদুর শহরে স্বাগতম')).toBe(false);
  });
});
