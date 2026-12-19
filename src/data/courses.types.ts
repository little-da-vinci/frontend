export type CourseTrack = 'game' | 'code' | 'stem';
export type TermNumber = 1 | 2 | 3 | 4;
export type SuitcaseVariant = 'violet' | 'lime' | 'navy' | 'soft';

export interface Course {
  slug: string;
  term: TermNumber;
  track: CourseTrack;
  tool: string;
  title: string;
  outcome: string;
  project: string;
  life: string;
  skills: string[];
}

export interface ToolSummary {
  name: string;
  description: string;
}

export interface TermSummary {
  term: TermNumber;
  numeral: string;
  label: string;
  title: string;
  suitcaseVariant: SuitcaseVariant;
  suitcaseOutcomes: string[];
  toolSummaries: ToolSummary[];
  overviewDescription: string;
  tools: string[];
}

export interface SyllabusStep {
  label: string;
  description: string;
}

export interface StartingPoint {
  icon: 'plane' | 'gamepad' | 'code';
  title: string;
  prefix: string;
  highlight: string;
  suffix: string;
}
