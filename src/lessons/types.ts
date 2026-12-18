export type LessonExample = readonly [
  question: string,
  start: string,
  action: string,
  result: string,
  explanation: string,
];

export type LessonExamples = Record<string, LessonExample>;
