export type CourseId = 'js' | 'typescript' | 'sql' | 'linux' | 'networking' | 'docker' | 'mobile-automation' | 'manual-testing' | 'algorithm' | 'git-github' | 'git-cheat-sheet';
export type RuntimeKind = 'browser' | 'node' | 'both' | 'terminal';
export type CalloutVariant = 'tip' | 'trap' | 'framework' | 'puzzle';
export type CodeLanguage = 'javascript' | 'typescript' | 'html' | 'css' | 'bash' | 'text';

export const VALID_COURSE_IDS: readonly CourseId[] = [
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

export function isValidCourseId(value: string | undefined): value is CourseId {
  return value !== undefined && (VALID_COURSE_IDS as readonly string[]).includes(value);
}

export interface CourseMeta {
  id: CourseId;
  shortLabel: string;
  title: string;
  subtitle: string;
  author: string;
  icon: string;
  hasRunnableJs: boolean;
  totalChapters: number;
  totalParts: number;
}

export interface CoursesManifest {
  courses: CourseMeta[];
}

export interface TocChapter {
  id: string;
  slug: string;
  partId: string;
  label: string;
  title: string;
  pageStart: number;
  pageEnd: number;
  codeCount: number;
}

export interface TocPart {
  id: string;
  number: string;
  title: string;
  summary: string;
  chapters: TocChapter[];
}

export interface TocData {
  bookTitle: string;
  subtitle: string;
  author: string;
  totalChapters: number;
  parts: TocPart[];
}

export interface SqlResult {
  columns: string[];
  rows: (string | number | null)[][];
}

export interface SqlQuestion {
  question: string;
  choices: string[];
  correct: number;
  why: string;
}

export type SqlBlock =
  | { type: 'sql-quiz'; questions: SqlQuestion[] }
  | { type: 'sql'; query: string; parameter?: string; exampleResults: SqlResult[] }
  | { type: 'sql-answer'; solution: string; solutionResults: SqlResult[] };

export type ContentBlock =
  | SqlBlock
  | { type: 'heading'; id: string; level: 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'code'; code: string; language: CodeLanguage; runtime: RuntimeKind }
  | { type: 'callout'; variant: CalloutVariant; title: string; content: string[] }
  | { type: 'list'; ordered: boolean; items: string[] }
  | { type: 'table'; headers: string[]; rows: string[][] };

export interface ExampleGuide {
  introduction: string;
  title: string;
  exampleIndex: number;
  result: string;
  steps: string[];
  question: string;
  answer: string;
  setup?: string;
}

export interface ChapterData extends TocChapter {
  guide?: ExampleGuide;
  partTitle: string;
  prevSlug: string | null;
  nextSlug: string | null;
  blocks: ContentBlock[];
}

export interface SearchEntry {
  courseId: CourseId;
  courseShortLabel: string;
  slug: string;
  partTitle: string;
  label: string;
  title: string;
  headings: string[];
  excerpt: string;
}

export function getAllChapters(toc: TocData): TocChapter[] {
  return toc.parts.flatMap((part) => part.chapters);
}
