import { useState, useEffect } from 'react';
import { api } from '../api';
import type { Judge, Question, JudgeAssignment } from '../types';

export default function QueuesPage() {
  const [queues, setQueues] = useState<string[]>([]);
  const [selectedQueue, setSelectedQueue] = useState<string>('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [judges, setJudges] = useState<Judge[]>([]);
  const [assignments, setAssignments] = useState<JudgeAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [globalJudgeId, setGlobalJudgeId] = useState<string>('');
  const [applyingGlobal, setApplyingGlobal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (selectedQueue) {
      loadQueueData();
    }
  }, [selectedQueue]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [queuesData, judgesData] = await Promise.all([
        api.getQueues(),
        api.getJudges(),
      ]);
      setQueues(queuesData);
      setJudges(judgesData.filter((j) => j.active));

      if (queuesData.length > 0 && !selectedQueue) {
        setSelectedQueue(queuesData[0]);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadQueueData = async () => {
    try {
      const [questionsData, assignmentsData] = await Promise.all([
        api.getQueueQuestions(selectedQueue),
        api.getQueueAssignments(selectedQueue),
      ]);
      setQuestions(questionsData);
      setAssignments(assignmentsData);
    } catch (error) {
      console.error('Failed to load queue data:', error);
    }
  };

  const getAssignedJudges = (questionId: string): string[] => {
    return assignments
      .filter((a) => a.question_id === questionId)
      .map((a) => a.judge_id);
  };

  const handleAssignment = async (questionId: string, judgeIds: string[]) => {
    try {
      await api.assignJudges(selectedQueue, questionId, judgeIds);
      loadQueueData();
    } catch (error) {
      console.error('Failed to assign judges:', error);
    }
  };

  const handleApplyGlobally = async () => {
    if (!globalJudgeId || !selectedQueue || questions.length === 0) return;

    setApplyingGlobal(true);
    try {
      // Apply the selected judge to all questions
      for (const question of questions) {
        await api.assignJudges(selectedQueue, question.question_id, [globalJudgeId]);
      }
      await loadQueueData();
      setGlobalJudgeId(''); // Reset selection
    } catch (error) {
      console.error('Failed to apply judge globally:', error);
      setError('Failed to apply judge to all questions');
    } finally {
      setApplyingGlobal(false);
    }
  };

  const handleRunEvaluations = async () => {
    if (!selectedQueue) return;

    setRunning(true);
    setError('');
    setResult(null);

    try {
      const result = await api.runEvaluations(selectedQueue);
      setResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to run evaluations');
    } finally {
      setRunning(false);
    }
  };

  if (loading) {
    return <div className="page">Loading...</div>;
  }

  if (queues.length === 0) {
    return (
      <div className="page">
        <div className="empty-state">
          No queues found. Please upload submissions first.
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h2>Queues & Judge Assignment</h2>
        <button
          onClick={handleRunEvaluations}
          disabled={running || questions.length === 0}
          className="btn btn-primary"
        >
          {running ? 'Running...' : 'Run AI Judges'}
        </button>
      </div>

      <div className="queue-selector">
        <label>Select Queue:</label>
        <select
          value={selectedQueue}
          onChange={(e) => setSelectedQueue(e.target.value)}
        >
          {queues.map((queue) => (
            <option key={queue} value={queue}>
              {queue}
            </option>
          ))}
        </select>
      </div>

      {questions.length > 0 && judges.length > 0 && (
        <div className="global-assign-section">
          <div className="global-assign-content">
            <div className="global-assign-label">
              <strong>Quick Assign:</strong>
              <span className="hint-text">Apply one judge to all questions</span>
            </div>
            <div className="global-assign-controls">
              <select
                value={globalJudgeId}
                onChange={(e) => setGlobalJudgeId(e.target.value)}
                className="global-judge-select"
                disabled={applyingGlobal}
              >
                <option value="">Select a judge...</option>
                {judges.map((judge) => (
                  <option key={judge.id} value={judge.id}>
                    {judge.name}
                  </option>
                ))}
              </select>
              <button
                onClick={handleApplyGlobally}
                disabled={!globalJudgeId || applyingGlobal}
                className="btn btn-secondary"
              >
                {applyingGlobal ? 'Applying...' : 'Apply to All Questions'}
              </button>
            </div>
          </div>
        </div>
      )}

      {result && (
        <div className="result-card">
          <h3>Evaluation Complete</h3>
          <div className="result-stats">
            <div className="stat">
              <div className="stat-value">{result.total}</div>
              <div className="stat-label">Total</div>
            </div>
            <div className="stat">
              <div className="stat-value success">{result.completed}</div>
              <div className="stat-label">Completed</div>
            </div>
            <div className="stat">
              <div className="stat-value error">{result.failed}</div>
              <div className="stat-label">Failed</div>
            </div>
          </div>
        </div>
      )}

      {error && <div className="message error">{error}</div>}

      <div className="questions-list">
        {questions.length === 0 ? (
          <div className="empty-state">No questions found in this queue.</div>
        ) : (
          questions.map((question) => (
            <QuestionCard
              key={question.question_id}
              question={question}
              judges={judges}
              assignedJudgeIds={getAssignedJudges(question.question_id)}
              onAssign={handleAssignment}
            />
          ))
        )}
      </div>
    </div>
  );
}

interface QuestionCardProps {
  question: Question;
  judges: Judge[];
  assignedJudgeIds: string[];
  onAssign: (questionId: string, judgeIds: string[]) => void;
}

function QuestionCard({ question, judges, assignedJudgeIds, onAssign }: QuestionCardProps) {
  const [selectedJudges, setSelectedJudges] = useState<string[]>(assignedJudgeIds);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setSelectedJudges(assignedJudgeIds);
  }, [assignedJudgeIds]);

  const handleSave = () => {
    onAssign(question.question_id, selectedJudges);
    setIsEditing(false);
  };

  const toggleJudge = (judgeId: string) => {
    setSelectedJudges((prev) =>
      prev.includes(judgeId)
        ? prev.filter((id) => id !== judgeId)
        : [...prev, judgeId]
    );
  };

  const assignedJudgeNames = judges
    .filter((j) => assignedJudgeIds.includes(j.id))
    .map((j) => j.name);

  return (
    <div className="question-card">
      <div className="question-header">
        <div>
          <h4>{question.question_text}</h4>
          <span className="badge">{question.question_type}</span>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="btn btn-small btn-secondary"
          >
            Edit Judges
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="judge-selection">
          <div className="judge-checkboxes">
            {judges.map((judge) => (
              <label key={judge.id} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedJudges.includes(judge.id)}
                  onChange={() => toggleJudge(judge.id)}
                />
                <span>{judge.name}</span>
                <span className="badge">{judge.provider}</span>
              </label>
            ))}
          </div>
          <div className="form-actions">
            <button onClick={handleSave} className="btn btn-small btn-primary">
              Save
            </button>
            <button
              onClick={() => {
                setSelectedJudges(assignedJudgeIds);
                setIsEditing(false);
              }}
              className="btn btn-small btn-secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="assigned-judges">
          <strong>Assigned Judges: </strong>
          {assignedJudgeNames.length > 0 ? (
            assignedJudgeNames.join(', ')
          ) : (
            <span className="text-muted">None assigned</span>
          )}
        </div>
      )}
    </div>
  );
}
