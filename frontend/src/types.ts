export interface Submission {
  id: string;
  queue_id: string;
  labeling_task_id: string;
  created_at: number;
  raw_data: string;
}

export interface Question {
  question_id: string;
  question_type: string;
  question_text: string;
}

export interface Judge {
  id: string;
  name: string;
  system_prompt: string;
  model_name: string;
  provider: 'anthropic' | 'openai';
  active: number;
  created_at: number;
  updated_at: number;
}

export interface JudgeAssignment {
  id: number;
  queue_id: string;
  question_id: string;
  judge_id: string;
  created_at: number;
}

export type Verdict = 'pass' | 'fail' | 'inconclusive';

export interface Evaluation {
  id: string;
  submission_id: string;
  question_id: string;
  judge_id: string;
  verdict: Verdict;
  reasoning: string;
  created_at: number;
  raw_response?: string;
  judge_name: string;
  question_text: string;
  question_type: string;
  submission_queue_id: string;
  answer_choice?: string;
  answer_reasoning?: string;
}

export interface EvaluationStats {
  total: number;
  pass_count: number;
  fail_count: number;
  inconclusive_count: number;
}

export interface EvaluationRunResult {
  total: number;
  completed: number;
  failed: number;
}
