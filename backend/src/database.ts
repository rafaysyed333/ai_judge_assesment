import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new Database(join(__dirname, '..', 'ai-judge.db'));

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    queue_id TEXT NOT NULL,
    labeling_task_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    raw_data TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY,
    submission_id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    question_type TEXT NOT NULL,
    question_text TEXT NOT NULL,
    rev INTEGER NOT NULL,
    FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    submission_id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    choice TEXT,
    reasoning TEXT,
    raw_answer TEXT NOT NULL,
    FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS judges (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    system_prompt TEXT NOT NULL,
    model_name TEXT NOT NULL,
    provider TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS judge_assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    queue_id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    judge_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (judge_id) REFERENCES judges(id) ON DELETE CASCADE,
    UNIQUE(queue_id, question_id, judge_id)
  );

  CREATE TABLE IF NOT EXISTS evaluations (
    id TEXT PRIMARY KEY,
    submission_id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    judge_id TEXT NOT NULL,
    verdict TEXT NOT NULL CHECK(verdict IN ('pass', 'fail', 'inconclusive')),
    reasoning TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    raw_response TEXT,
    FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE,
    FOREIGN KEY (judge_id) REFERENCES judges(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_submissions_queue ON submissions(queue_id);
  CREATE INDEX IF NOT EXISTS idx_questions_submission ON questions(submission_id);
  CREATE INDEX IF NOT EXISTS idx_answers_submission ON answers(submission_id);
  CREATE INDEX IF NOT EXISTS idx_evaluations_submission ON evaluations(submission_id);
  CREATE INDEX IF NOT EXISTS idx_evaluations_judge ON evaluations(judge_id);
  CREATE INDEX IF NOT EXISTS idx_evaluations_verdict ON evaluations(verdict);
`);

export default db;
