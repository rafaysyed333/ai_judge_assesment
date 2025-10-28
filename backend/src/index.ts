import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { randomUUID } from 'crypto';
import db from './database.js';
import { LLMService } from './llm-service.js';
import type {
  Submission,
  Judge,
  Evaluation,
  EvaluationRequest,
  EvaluationWithDetails,
  JudgeAssignment,
} from './types.js';

const app = express();
const llmService = new LLMService();

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// ===== SUBMISSIONS API =====

// Upload and ingest submissions
app.post('/api/submissions/upload', (req, res) => {
  try {
    const submissions: Submission[] = req.body;

    if (!Array.isArray(submissions)) {
      return res.status(400).json({ error: 'Expected an array of submissions' });
    }

    const insertSubmission = db.prepare(`
      INSERT OR REPLACE INTO submissions (id, queue_id, labeling_task_id, created_at, raw_data)
      VALUES (?, ?, ?, ?, ?)
    `);

    const insertQuestion = db.prepare(`
      INSERT OR REPLACE INTO questions (id, submission_id, question_id, question_type, question_text, rev)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const insertAnswer = db.prepare(`
      INSERT OR REPLACE INTO answers (submission_id, question_id, choice, reasoning, raw_answer)
      VALUES (?, ?, ?, ?, ?)
    `);

    const transaction = db.transaction(() => {
      for (const submission of submissions) {
        insertSubmission.run(
          submission.id,
          submission.queueId,
          submission.labelingTaskId,
          submission.createdAt,
          JSON.stringify(submission)
        );

        // Insert questions
        for (const question of submission.questions) {
          const qId = `${submission.id}_${question.data.id}`;
          insertQuestion.run(
            qId,
            submission.id,
            question.data.id,
            question.data.questionType,
            question.data.questionText,
            question.rev
          );
        }

        // Insert answers
        for (const [questionId, answer] of Object.entries(submission.answers)) {
          // For multiple_choice, store choices array as JSON string in choice field
          const choiceValue = answer.choices
            ? JSON.stringify(answer.choices)
            : (answer.choice || null);

          insertAnswer.run(
            submission.id,
            questionId,
            choiceValue,
            answer.reasoning || answer.text || null,
            JSON.stringify(answer)
          );
        }
      }
    });

    transaction();

    res.json({ success: true, count: submissions.length });
  } catch (error) {
    console.error('Error uploading submissions:', error);
    res.status(500).json({ error: 'Failed to upload submissions' });
  }
});

// Get all submissions
app.get('/api/submissions', (req, res) => {
  try {
    const submissions = db
      .prepare('SELECT * FROM submissions ORDER BY created_at DESC')
      .all();

    res.json(submissions);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

// Get submissions by queue
app.get('/api/submissions/queue/:queueId', (req, res) => {
  try {
    const { queueId } = req.params;
    const submissions = db
      .prepare('SELECT * FROM submissions WHERE queue_id = ? ORDER BY created_at DESC')
      .all(queueId);

    res.json(submissions);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

// Get all queues
app.get('/api/queues', (req, res) => {
  try {
    const queues = db
      .prepare('SELECT DISTINCT queue_id FROM submissions ORDER BY queue_id')
      .all() as { queue_id: string }[];

    res.json(queues.map((q) => q.queue_id));
  } catch (error) {
    console.error('Error fetching queues:', error);
    res.status(500).json({ error: 'Failed to fetch queues' });
  }
});

// Get questions for a queue
app.get('/api/queues/:queueId/questions', (req, res) => {
  try {
    const { queueId } = req.params;
    const questions = db
      .prepare(`
        SELECT DISTINCT q.question_id, q.question_type, q.question_text
        FROM questions q
        JOIN submissions s ON q.submission_id = s.id
        WHERE s.queue_id = ?
      `)
      .all(queueId);

    res.json(questions);
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ error: 'Failed to fetch questions' });
  }
});

// ===== JUDGES API =====

// Create judge
app.post('/api/judges', (req, res) => {
  try {
    const { name, systemPrompt, modelName, provider } = req.body;

    if (!name || !systemPrompt || !modelName || !provider) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const id = randomUUID();
    const now = Date.now();

    db.prepare(`
      INSERT INTO judges (id, name, system_prompt, model_name, provider, active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?)
    `).run(id, name, systemPrompt, modelName, provider, now, now);

    const judge = db.prepare('SELECT * FROM judges WHERE id = ?').get(id);
    res.json(judge);
  } catch (error) {
    console.error('Error creating judge:', error);
    res.status(500).json({ error: 'Failed to create judge' });
  }
});

// Get all judges
app.get('/api/judges', (req, res) => {
  try {
    const judges = db.prepare('SELECT * FROM judges ORDER BY created_at DESC').all();
    res.json(judges);
  } catch (error) {
    console.error('Error fetching judges:', error);
    res.status(500).json({ error: 'Failed to fetch judges' });
  }
});

// Update judge
app.put('/api/judges/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, systemPrompt, modelName, provider, active } = req.body;

    db.prepare(`
      UPDATE judges
      SET name = ?, system_prompt = ?, model_name = ?, provider = ?, active = ?, updated_at = ?
      WHERE id = ?
    `).run(name, systemPrompt, modelName, provider, active ? 1 : 0, Date.now(), id);

    const judge = db.prepare('SELECT * FROM judges WHERE id = ?').get(id);
    res.json(judge);
  } catch (error) {
    console.error('Error updating judge:', error);
    res.status(500).json({ error: 'Failed to update judge' });
  }
});

// Delete judge
app.delete('/api/judges/:id', (req, res) => {
  try {
    const { id } = req.params;
    db.prepare('DELETE FROM judges WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (error) {
    console.error('Error deleting judge:', error);
    res.status(500).json({ error: 'Failed to delete judge' });
  }
});

// ===== JUDGE ASSIGNMENTS API =====

// Assign judges to a question in a queue
app.post('/api/judge-assignments', (req, res) => {
  try {
    const { queueId, questionId, judgeIds } = req.body;

    if (!queueId || !questionId || !Array.isArray(judgeIds)) {
      return res.status(400).json({ error: 'Invalid request' });
    }

    // Delete existing assignments for this question in this queue
    db.prepare('DELETE FROM judge_assignments WHERE queue_id = ? AND question_id = ?').run(
      queueId,
      questionId
    );

    // Insert new assignments
    const insert = db.prepare(`
      INSERT INTO judge_assignments (queue_id, question_id, judge_id, created_at)
      VALUES (?, ?, ?, ?)
    `);

    const now = Date.now();
    for (const judgeId of judgeIds) {
      insert.run(queueId, questionId, judgeId, now);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Error assigning judges:', error);
    res.status(500).json({ error: 'Failed to assign judges' });
  }
});

// Get judge assignments for a queue
app.get('/api/judge-assignments/queue/:queueId', (req, res) => {
  try {
    const { queueId } = req.params;
    const assignments = db
      .prepare('SELECT * FROM judge_assignments WHERE queue_id = ?')
      .all(queueId);

    res.json(assignments);
  } catch (error) {
    console.error('Error fetching assignments:', error);
    res.status(500).json({ error: 'Failed to fetch assignments' });
  }
});

// ===== EVALUATIONS API =====

// Run evaluations for a queue
app.post('/api/evaluations/run', async (req, res) => {
  try {
    const { queueId }: EvaluationRequest = req.body;

    if (!queueId) {
      return res.status(400).json({ error: 'Missing queueId' });
    }

    // Get all submissions for this queue
    const submissions = db
      .prepare('SELECT * FROM submissions WHERE queue_id = ?')
      .all(queueId) as any[];

    // Get all judge assignments for this queue
    const assignments = db
      .prepare(`
        SELECT ja.*, j.name, j.system_prompt, j.model_name, j.provider
        FROM judge_assignments ja
        JOIN judges j ON ja.judge_id = j.id
        WHERE ja.queue_id = ? AND j.active = 1
      `)
      .all(queueId) as any[];

    if (assignments.length === 0) {
      return res.status(400).json({ error: 'No active judges assigned to this queue' });
    }

    const results = {
      total: 0,
      completed: 0,
      failed: 0,
    };

    // Process each submission
    for (const submissionRow of submissions) {
      const submission: Submission = JSON.parse(submissionRow.raw_data);

      // For each question, run assigned judges
      for (const [questionId, answer] of Object.entries(submission.answers)) {
        const questionAssignments = assignments.filter((a) => a.question_id === questionId);

        for (const assignment of questionAssignments) {
          results.total++;

          try {
            // Find the question text
            const question = submission.questions.find((q) => q.data.id === questionId);
            if (!question) continue;

            // Call LLM
            const llmResponse = await llmService.evaluateWithJudge(
              assignment.provider,
              assignment.model_name,
              assignment.system_prompt,
              question.data.questionText,
              answer
            );

            // Store evaluation
            const evalId = randomUUID();
            db.prepare(`
              INSERT INTO evaluations (id, submission_id, question_id, judge_id, verdict, reasoning, created_at, raw_response)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
              evalId,
              submission.id,
              questionId,
              assignment.judge_id,
              llmResponse.verdict,
              llmResponse.reasoning,
              Date.now(),
              llmResponse.rawResponse
            );

            results.completed++;
          } catch (error) {
            console.error('Evaluation failed:', error);
            results.failed++;
          }
        }
      }
    }

    res.json(results);
  } catch (error) {
    console.error('Error running evaluations:', error);
    res.status(500).json({ error: 'Failed to run evaluations' });
  }
});

// Get all evaluations with details
app.get('/api/evaluations', (req, res) => {
  try {
    const evaluations = db
      .prepare(`
        SELECT
          e.*,
          j.name as judge_name,
          q.question_text,
          q.question_type,
          s.queue_id as submission_queue_id,
          a.choice as answer_choice,
          a.reasoning as answer_reasoning
        FROM evaluations e
        JOIN judges j ON e.judge_id = j.id
        JOIN questions q ON e.question_id = q.question_id AND q.submission_id = e.submission_id
        JOIN submissions s ON e.submission_id = s.id
        LEFT JOIN answers a ON a.submission_id = e.submission_id AND a.question_id = e.question_id
        ORDER BY e.created_at DESC
      `)
      .all();

    res.json(evaluations);
  } catch (error) {
    console.error('Error fetching evaluations:', error);
    res.status(500).json({ error: 'Failed to fetch evaluations' });
  }
});

// Get evaluation statistics
app.get('/api/evaluations/stats', (req, res) => {
  try {
    const stats = db
      .prepare(`
        SELECT
          COUNT(*) as total,
          SUM(CASE WHEN verdict = 'pass' THEN 1 ELSE 0 END) as pass_count,
          SUM(CASE WHEN verdict = 'fail' THEN 1 ELSE 0 END) as fail_count,
          SUM(CASE WHEN verdict = 'inconclusive' THEN 1 ELSE 0 END) as inconclusive_count
        FROM evaluations
      `)
      .get();

    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
