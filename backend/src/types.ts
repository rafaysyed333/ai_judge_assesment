export interface Submission {
  id: string;
  queueId: string;
  labelingTaskId: string;
  createdAt: number;
  questions: Question[];
  answers: Record<string, Answer>;
}

export interface Question {
  rev: number;
  data: {
    id: string;
    questionType: string;
    questionText: string;
  };
}

export interface Answer {
  choice?: string;
  reasoning?: string;
  [key: string]: any;
}

export interface Judge {
  id: string;
  name: string;
  systemPrompt: string;
  modelName: string;
  provider: 'anthropic' | 'openai';
  active: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface JudgeAssignment {
  id: number;
  queueId: string;
  questionId: string;
  judgeId: string;
  createdAt: number;
}

export type Verdict = 'pass' | 'fail' | 'inconclusive';

export interface Evaluation {
  id: string;
  submissionId: string;
  questionId: string;
  judgeId: string;
  verdict: Verdict;
  reasoning: string;
  createdAt: number;
  rawResponse?: string;
}

export interface EvaluationWithDetails extends Evaluation {
  judgeName: string;
  questionText: string;
  submissionQueueId: string;
}

export interface EvaluationRequest {
  queueId: string;
}

export interface EvaluationProgress {
  total: number;
  completed: number;
  failed: number;
  inProgress: number;
}
