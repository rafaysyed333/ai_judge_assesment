import { useState, useEffect } from 'react';
import { api } from '../api';
import type { Evaluation, EvaluationStats, Verdict } from '../types';

export default function ResultsPage() {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [filteredEvaluations, setFilteredEvaluations] = useState<Evaluation[]>([]);
  const [stats, setStats] = useState<EvaluationStats | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedJudges, setSelectedJudges] = useState<string[]>([]);
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
  const [selectedVerdicts, setSelectedVerdicts] = useState<Verdict[]>([]);

  // Available filter options
  const [availableJudges, setAvailableJudges] = useState<string[]>([]);
  const [availableQuestions, setAvailableQuestions] = useState<string[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [evaluations, selectedJudges, selectedQuestions, selectedVerdicts]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [evaluationsData, statsData] = await Promise.all([
        api.getEvaluations(),
        api.getEvaluationStats(),
      ]);

      setEvaluations(evaluationsData);
      setStats(statsData);

      // Extract unique judges and questions
      const judges = Array.from(new Set(evaluationsData.map((e) => e.judge_name)));
      const questions = Array.from(new Set(evaluationsData.map((e) => e.question_text)));
      setAvailableJudges(judges);
      setAvailableQuestions(questions);
    } catch (error) {
      console.error('Failed to load evaluations:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...evaluations];

    if (selectedJudges.length > 0) {
      filtered = filtered.filter((e) => selectedJudges.includes(e.judge_name));
    }

    if (selectedQuestions.length > 0) {
      filtered = filtered.filter((e) => selectedQuestions.includes(e.question_text));
    }

    if (selectedVerdicts.length > 0) {
      filtered = filtered.filter((e) => selectedVerdicts.includes(e.verdict));
    }

    setFilteredEvaluations(filtered);
  };

  const toggleFilter = <T,>(value: T, selected: T[], setter: (values: T[]) => void) => {
    if (selected.includes(value)) {
      setter(selected.filter((v) => v !== value));
    } else {
      setter([...selected, value]);
    }
  };

  const clearFilters = () => {
    setSelectedJudges([]);
    setSelectedQuestions([]);
    setSelectedVerdicts([]);
  };

  const calculatePassRate = () => {
    if (!stats || stats.total === 0) return 0;
    return Math.round((stats.pass_count / stats.total) * 100);
  };

  const calculateFilteredStats = () => {
    const total = filteredEvaluations.length;
    const pass = filteredEvaluations.filter((e) => e.verdict === 'pass').length;
    const fail = filteredEvaluations.filter((e) => e.verdict === 'fail').length;
    const inconclusive = filteredEvaluations.filter((e) => e.verdict === 'inconclusive').length;
    const passRate = total > 0 ? Math.round((pass / total) * 100) : 0;

    return { total, pass, fail, inconclusive, passRate };
  };

  const formatAnswer = (evaluation: Evaluation) => {
    const { question_type, answer_choice, answer_reasoning } = evaluation;

    if (question_type === 'free_form') {
      return answer_reasoning;
    }

    if (question_type === 'multiple_choice' && answer_choice) {
      try {
        const parsed = JSON.parse(answer_choice);
        if (Array.isArray(parsed)) {
          return parsed.join(', ');
        }
        return answer_choice;
      } catch {
        return answer_choice;
      }
    }

    if (question_type === 'single_choice' && answer_choice) {
      return answer_choice;
    }
    
    if (question_type === 'single_choice_with_reasoning') {
      return answer_choice;
    }

    return '';
  };

  if (loading) {
    return <div className="page">Loading...</div>;
  }

  if (evaluations.length === 0) {
    return (
      <div className="page">
        <div className="empty-state">
          No evaluations yet. Run AI judges on a queue to see results here.
        </div>
      </div>
    );
  }

  const filteredStats = calculateFilteredStats();

  return (
    <div className="page">
      <h2>Evaluation Results</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{filteredStats.total}</div>
          <div className="stat-label">Total Evaluations</div>
        </div>
        <div className="stat-card success">
          <div className="stat-value">{filteredStats.passRate}%</div>
          <div className="stat-label">Pass Rate</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{filteredStats.pass}</div>
          <div className="stat-label">Passed</div>
        </div>
        <div className="stat-card error">
          <div className="stat-value">{filteredStats.fail}</div>
          <div className="stat-label">Failed</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{filteredStats.inconclusive}</div>
          <div className="stat-label">Inconclusive</div>
        </div>
      </div>

      <div className="filters-section">
        <div className="filters-header">
          <h3>Filters</h3>
          {(selectedJudges.length > 0 ||
            selectedQuestions.length > 0 ||
            selectedVerdicts.length > 0) && (
            <button onClick={clearFilters} className="btn btn-small btn-secondary">
              Clear All
            </button>
          )}
        </div>

        <div className="filters-grid">
          <div className="filter-group">
            <label className="filter-label">Judges</label>
            <div className="filter-options">
              {availableJudges.map((judge) => (
                <label key={judge} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={selectedJudges.includes(judge)}
                    onChange={() =>
                      toggleFilter(judge, selectedJudges, setSelectedJudges)
                    }
                  />
                  <span>{judge}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label">Questions</label>
            <select
              multiple
              className="multiselect-dropdown"
              value={selectedQuestions}
              onChange={(e) => {
                const options = Array.from(e.target.selectedOptions, (option) => option.value);
                setSelectedQuestions(options);
              }}
              size={Math.min(availableQuestions.length, 6)}
            >
              {availableQuestions.map((question) => (
                <option key={question} value={question}>
                  {question}
                </option>
              ))}
            </select>
            <div className="filter-hint">Hold Ctrl/Cmd to select multiple</div>
          </div>

          <div className="filter-group">
            <label className="filter-label">Verdicts</label>
            <div className="filter-options">
              {(['pass', 'fail', 'inconclusive'] as Verdict[]).map((verdict) => (
                <label key={verdict} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={selectedVerdicts.includes(verdict)}
                    onChange={() =>
                      toggleFilter(verdict, selectedVerdicts, setSelectedVerdicts)
                    }
                  />
                  <span className={`verdict-badge ${verdict}`}>{verdict}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="evaluations-table">
        <table>
          <thead>
            <tr>
              <th>Submission</th>
              <th>Question</th>
              <th>Answer</th>
              <th>Judge</th>
              <th>Verdict</th>
              <th>Reasoning</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {filteredEvaluations.map((evaluation) => (
              <tr key={evaluation.id}>
                <td className="cell-mono">{evaluation.submission_id.substring(0, 12)}...</td>
                <td>{evaluation.question_text}</td>
                <td className="reasoning-cell">
                  {formatAnswer(evaluation)}
                </td>
                <td>{evaluation.judge_name}</td>
                <td>
                  <span className={`verdict-badge ${evaluation.verdict}`}>
                    {evaluation.verdict}
                  </span>
                </td>
                <td className="reasoning-cell">{evaluation.reasoning}</td>
                <td>{new Date(evaluation.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredEvaluations.length === 0 && (
          <div className="empty-state">No evaluations match the selected filters.</div>
        )}
      </div>
    </div>
  );
}
