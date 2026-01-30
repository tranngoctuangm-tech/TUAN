
export type Grade = 1 | 2 | 3 | 4 | 5;

export type ClassName = 
  | '1A1' | '1A2' | '1A3'
  | '2A1' | '2A2' | '2A3'
  | '3A1' | '3A2' | '3A3'
  | '4A1' | '4A2' | '4A3'
  | '5A1' | '5A2';

export type Subject = 'Toán' | 'Tiếng Việt';

export type Period = 
  | 'Giữa học kì I'
  | 'Cuối học kì I'
  | 'Giữa học kì II'
  | 'Cuối học kì II';

export interface Question {
  id: number;
  content: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface UserAnswer {
  questionId: number;
  selectedOption: number;
  isCorrect: boolean;
}

export interface TestResult {
  id: string;
  studentName: string;
  grade: Grade;
  className: ClassName;
  subject: Subject;
  period: Period;
  score: number;
  date: string;
  answers: UserAnswer[];
  aiAnalysis?: string;
}

export interface RankingEntry {
  studentName: string;
  className: ClassName;
  grade: Grade;
  totalScore: number;
  avgScore: number;
  testCount: number;
}
