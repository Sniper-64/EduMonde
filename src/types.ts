export interface QuestionOption {
  id: string;
  label: string;
  description?: string;
  icon?: string;
}

export interface Question {
  id: string;
  step: number;
  title: string;
  subtitle: string;
  whyWeAsk: string;
  type: 'single' | 'multi' | 'text' | 'slider';
  options?: QuestionOption[];
  maxSelections?: number;
  placeholder?: string;
  sliderMin?: number;
  sliderMax?: number;
  sliderLabels?: string[];
  required?: boolean;
}

export interface Answers {
  [key: string]: string | string[] | number;
}

export interface StudentProfile {
  currentSituation?: string;
  educationLevel?: string;
  fieldsOfInterest?: string[];
  primaryGoal?: string;
  timeline?: string;
  weeklyAvailability?: string;
  schedulePreference?: string[];
  budget?: string;
  learningStyle?: string[];
  additionalInfo?: string;
  [key: string]: string | string[] | number | undefined;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

export interface ResearchResult {
  question: string;
  analysis: string;
  sources?: string[];
}

export interface AISettings {
  apiKey: string;
  modelId: string;
  enableSearch: boolean;
}

export interface Program {
  id: string;
  name: string;
  category: string;
  level: string;
  duration: string;
  schedule: string;
  fee: string;
  format: string;
  matchScore: number;
  highlights: string[];
  curriculum: string[];
  startDates: string[];
}

export interface AIRecommendation {
  summary: string;
  programs: Program[];
  guidance: string;
  nextSteps: string[];
}
