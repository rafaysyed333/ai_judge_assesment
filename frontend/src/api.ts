import type {
  Submission,
  Judge,
  Question,
  JudgeAssignment,
  Evaluation,
  EvaluationStats,
  EvaluationRunResult,
} from './types';

const API_BASE = 'http://localhost:3001/api';

export const api = {
  // Submissions
  async uploadSubmissions(data: any[]): Promise<{ success: boolean; count: number }> {
    const res = await fetch(`${API_BASE}/submissions/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to upload submissions');
    return res.json();
  },

  async getSubmissions(): Promise<Submission[]> {
    const res = await fetch(`${API_BASE}/submissions`);
    if (!res.ok) throw new Error('Failed to fetch submissions');
    return res.json();
  },

  async getQueues(): Promise<string[]> {
    const res = await fetch(`${API_BASE}/queues`);
    if (!res.ok) throw new Error('Failed to fetch queues');
    return res.json();
  },

  async getQueueQuestions(queueId: string): Promise<Question[]> {
    const res = await fetch(`${API_BASE}/queues/${queueId}/questions`);
    if (!res.ok) throw new Error('Failed to fetch questions');
    return res.json();
  },

  // Judges
  async createJudge(data: Omit<Judge, 'id' | 'created_at' | 'updated_at' | 'active'>): Promise<Judge> {
    const res = await fetch(`${API_BASE}/judges`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create judge');
    return res.json();
  },

  async getJudges(): Promise<Judge[]> {
    const res = await fetch(`${API_BASE}/judges`);
    if (!res.ok) throw new Error('Failed to fetch judges');
    return res.json();
  },

  async updateJudge(id: string, data: Partial<Judge>): Promise<Judge> {
    const res = await fetch(`${API_BASE}/judges/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update judge');
    return res.json();
  },

  async deleteJudge(id: string): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/judges/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete judge');
    return res.json();
  },

  // Judge Assignments
  async assignJudges(queueId: string, questionId: string, judgeIds: string[]): Promise<{ success: boolean }> {
    const res = await fetch(`${API_BASE}/judge-assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ queueId, questionId, judgeIds }),
    });
    if (!res.ok) throw new Error('Failed to assign judges');
    return res.json();
  },

  async getQueueAssignments(queueId: string): Promise<JudgeAssignment[]> {
    const res = await fetch(`${API_BASE}/judge-assignments/queue/${queueId}`);
    if (!res.ok) throw new Error('Failed to fetch assignments');
    return res.json();
  },

  // Evaluations
  async runEvaluations(queueId: string): Promise<EvaluationRunResult> {
    const res = await fetch(`${API_BASE}/evaluations/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ queueId }),
    });
    if (!res.ok) throw new Error('Failed to run evaluations');
    return res.json();
  },

  async getEvaluations(): Promise<Evaluation[]> {
    const res = await fetch(`${API_BASE}/evaluations`);
    if (!res.ok) throw new Error('Failed to fetch evaluations');
    return res.json();
  },

  async getEvaluationStats(): Promise<EvaluationStats> {
    const res = await fetch(`${API_BASE}/evaluations/stats`);
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
  },
};
