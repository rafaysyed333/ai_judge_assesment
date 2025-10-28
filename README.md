# AI Judge Platform

A full-stack web application that automatically reviews and evaluates human answers using AI judges powered by LLM providers (Anthropic Claude and OpenAI GPT).

## Features

- **JSON Data Ingestion**: Upload submission data in JSON format and persist to SQLite database
- **AI Judge Management**: Full CRUD interface for creating and managing AI judges with custom rubrics
- **Judge Assignment**: Flexible UI to assign multiple judges to specific questions within queues
  - Individual assignment per question
  - Quick Assign: Apply one judge to all questions at once
- **Model Selection**: Smart dropdown with predefined models + custom model input option
- **Evaluation Runner**: Execute evaluations by calling real LLM APIs (Anthropic/OpenAI)
- **Results Dashboard**: View evaluations with comprehensive filters and pass/fail statistics
  - Multi-select dropdown for questions filter
  - Real-time statistics and pass rate calculation
- **Persistent Storage**: All data stored in SQLite database (not localStorage)
- **Database Management**: Built-in cleanup script to reset database

## Tech Stack

**Frontend:**
- React 18 with TypeScript
- Vite for build tooling
- React Router for navigation

**Backend:**
- Node.js with Express
- SQLite with better-sqlite3
- TypeScript throughout
- Anthropic SDK and OpenAI SDK

## Project Structure

```
ai-judge/
├── backend/
│   ├── src/
│   │   ├── index.ts          # Express server & API routes
│   │   ├── database.ts       # SQLite schema & initialization
│   │   ├── llm-service.ts    # LLM integration (Anthropic/OpenAI)
│   │   ├── cleanup-db.ts     # Database cleanup script
│   │   └── types.ts          # TypeScript definitions
│   ├── package.json
│   ├── .env.example
│   └── ai-judge.db           # SQLite database (created on first run)
├── ai-judge-frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── UploadPage.tsx    # JSON upload & ingestion
│   │   │   ├── JudgesPage.tsx    # Judge CRUD interface
│   │   │   ├── QueuesPage.tsx    # Judge assignment & evaluation runner
│   │   │   └── ResultsPage.tsx   # Results with filters & statistics
│   │   ├── App.tsx
│   │   ├── App.css          # Global styles
│   │   ├── api.ts           # API client
│   │   └── types.ts         # TypeScript definitions
│   └── package.json
├── tests/                   # Test data files (20 files)
│   ├── test_01_basic_math.json
│   ├── test_02_single_choice.json
│   ├── ...
│   ├── test_20_comprehensive.json
│   └── README.md            # Test files documentation
├── sample-prompts/          # Ready-to-use system prompts
│   ├── 1_strict_accuracy_judge.txt
│   ├── 2_lenient_reasonableness_judge.txt
│   ├── 3_mathematical_correctness_judge.txt
│   ├── 4_completeness_detail_judge.txt
│   ├── 5_logical_consistency_judge.txt
│   └── README.md            # Prompt usage guide
├── test_input.json          # Basic sample data
└── README.md                # This file
```

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- At least one API key: Anthropic or OpenAI

### 1. Backend Setup

```bash
cd backend

# Install dependencies
`npm install

# Create .env file from example
cp .env.example .env

# Add your API key(s) to .env
# ANTHROPIC_API_KEY=your_key_here
# OPENAI_API_KEY=your_key_here

# Start the backend server (runs on port 3001)
npm run dev
```

The backend will:
- Start on http://localhost:3001
- Create SQLite database (ai-judge.db)
- Initialize all tables automatically

### 2. Frontend Setup

```bash
cd ai-judge-frontend

# Install dependencies
npm install

# Start the dev server (runs on port 5173)
npm run dev
```

The frontend will open at http://localhost:5173

### 3. Database Management

To reset the database and clear all data:

```bash
cd backend

# Run the cleanup script
npm run cleanup
```

This will delete all records from the database while preserving the schema. Useful for testing or starting fresh.

## Usage Guide

### 1. Upload Submissions

- Navigate to the **Upload** page
- Click "Choose JSON file" and select `test_input.json`
- Click "Upload" to ingest the data

### 2. Create AI Judges

- Go to the **Judges** page
- Click "+ Create Judge"
- Fill in:
  - **Name**: e.g., "Strict Accuracy Judge"
  - **Provider**: Choose Anthropic or OpenAI
  - **Model Name**: e.g., `claude-3-5-sonnet-20241022` or `gpt-4o`
  - **System Prompt**: Define evaluation criteria, e.g.:

```
You are an expert judge evaluating answers for correctness.

Respond in this format:
Verdict: [pass/fail/inconclusive]
Reasoning: [Brief explanation of your decision]

Guidelines:
- "pass" if the answer is correct and well-reasoned
- "fail" if the answer is incorrect or poorly reasoned
- "inconclusive" if you cannot make a determination
```

- Click "Create"
- Repeat to create multiple judges with different rubrics

### 3. Assign Judges to Questions

- Go to the **Queues** page
- Select a queue from the dropdown

**Option A: Quick Assign (Apply one judge to all questions)**
- Use the "Quick Assign" section at the top
- Select a judge from the dropdown
- Click "Apply to All Questions"

**Option B: Individual Assignment (Per question)**
- For each question, click "Edit Judges"
- Check the judges you want to run on that question
- Click "Save"

### 4. Run Evaluations

- On the **Queues** page (after assigning judges)
- Click "Run AI Judges"
- Wait for completion (shows total/completed/failed counts)

### 5. View Results

- Navigate to the **Results** page
- See overall statistics (total evaluations, pass rate)
- Use filters to narrow results:
  - Filter by Judge (multi-select)
  - Filter by Question (multi-select)
  - Filter by Verdict (pass/fail/inconclusive)
- Review the table with submission details, verdicts, and reasoning

## Test Data & Sample Prompts

### Test Data Files

The `tests/` folder contains 20 diverse test files covering various question types:
- **Basic Math** (test_01) - Simple arithmetic
- **Single Choice** (test_02) - General knowledge
- **Multiple Choice** (test_04) - Multi-select questions
- **Domain-specific** (test_06-20) - History, Science, Logic, Geography, Literature, Biology, Chemistry, Physics, Sports, Technology, Music, Economics, Art, Philosophy
- **Comprehensive** (test_20) - All types combined

Each file contains properly formatted JSON with `queue_id`, `submission_id`, `question_id`, and answers.

### Sample System Prompts

The `sample-prompts/` folder contains 5 ready-to-use judge prompts:

1. **Strict Accuracy Judge** - For factual questions requiring exact answers
2. **Lenient Reasonableness Judge** - For subjective or opinion-based questions
3. **Mathematical Correctness Judge** - For numerical and calculation problems
4. **Completeness & Detail Judge** - For essay-style and explanatory questions
5. **Logical Consistency Judge** - For reasoning and argumentation questions

See `sample-prompts/README.md` for detailed usage instructions and best practices.

## API Endpoints

### Submissions
- `POST /api/submissions/upload` - Upload JSON submissions
- `GET /api/submissions` - Get all submissions
- `GET /api/queues` - Get all queue IDs
- `GET /api/queues/:queueId/questions` - Get questions for a queue

### Judges
- `POST /api/judges` - Create a judge
- `GET /api/judges` - Get all judges
- `PUT /api/judges/:id` - Update a judge
- `DELETE /api/judges/:id` - Delete a judge

### Judge Assignments
- `POST /api/judge-assignments` - Assign judges to a question
- `GET /api/judge-assignments/queue/:queueId` - Get assignments for a queue

### Evaluations
- `POST /api/evaluations/run` - Run evaluations for a queue
- `GET /api/evaluations` - Get all evaluations with details
- `GET /api/evaluations/stats` - Get aggregate statistics

## Database Schema

**Tables:**
- `submissions` - Raw submission data
- `questions` - Parsed questions from submissions
- `answers` - User answers to questions
- `judges` - AI judge configurations
- `judge_assignments` - Question → Judge mappings
- `evaluations` - Evaluation results (verdict, reasoning, etc.)

## Enhancements Beyond Requirements

- **Quick Assign for Judge Configuration**  
  Added a one-click “Apply Judge to All Questions” action on the Queue page.  
  This improves workflow speed significantly when working with multi-question queues, reducing repetitive per-question configuration.

- **Multi-Provider Model Support (OpenAI + Anthropic)**  
  Judges can target different LLM providers and specific model names.  
  This allows flexible evaluation strategies and makes the system adaptable to cost, performance, or availability considerations.

- **Structured Verdict Contract with Safe Fallback**  
  The system expects models to return JSON (verdict + reasoning).  
  If the LLM responds unpredictably or parsing fails, the evaluation is safely recorded as inconclusive rather than crashing or blocking the pipeline.  
  This increases robustness and reliability of batch evaluation runs.

- **Expanded Results Summary (Beyond Required Pass Rate)**  
  The spec requires only displaying the pass-rate percentage.  
  This implementation adds:
  - Total evaluations
  - Number passed
  - Number failed  
  These metrics give a clearer, immediate performance snapshot for reviewers and QA leads.

- **Advanced Filtering UX**  
  The Results view supports multi-select filters for Judge, Question, and Verdict with dynamic, responsive updates.  
  This enables fast inspection of evaluation patterns and makes debugging mislabeled or inconsistent answers more efficient.

## Design Decisions & Trade-offs

### Architecture
- **SQLite**: Chosen for simplicity and ease of setup. For production, would migrate to PostgreSQL for better concurrency.
- **Monorepo Structure**: Kept backend and frontend together for easier development and submission.

### LLM Integration
- **Verdict Parsing**: Used simple regex/text matching to extract verdicts from LLM responses. More robust parsing (JSON mode) could be added for production.
- **Error Handling**: Basic error handling implemented. Could add retry logic and rate limiting for production.

### UI/UX
- **Dark Theme**: Modern, professional look that's easy on the eyes
- **Progressive Disclosure**: Forms appear inline rather than in modals to reduce complexity
- **Real-time Filters**: Client-side filtering for fast, responsive UI
- **Smart Model Selection**: Dropdown with predefined models + custom input option
- **Quick Assign**: Bulk operation to assign one judge to all questions at once
- **Multi-select Dropdowns**: Compact filtering with support for multiple selections

### Scope Cuts
- **File Attachments**: Not implemented (bonus feature)
- **Streaming Progress**: Run all evaluations at once rather than streaming progress in real-time
- **Authentication**: Not implemented (out of scope for this challenge)
- **Charts/Visualizations**: Focused on table-based results with statistics (bonus feature not prioritized)

Approximately 6–7 hours total:

- Backend data model + REST endpoints: ~2 hours  
- Judge management UI + queue assignment UI: ~2 hours  
- Evaluation runner with OpenAI/Anthropic integration + error fallback: ~1.5 hours  
- Results view with filters and summary cards: ~1 hour  
- Documentation and final cleanup: ~0.5 hour  

## Future Enhancements

1. **Progress Streaming**: WebSocket/SSE for real-time evaluation progress
2. **Batch Export**: Export results to CSV/Excel
3. **Judge Analytics**: Track judge performance over time
4. **Advanced Filters**: Date ranges, submission metadata, verdict confidence scores
5. **Visualization**: Charts showing pass rates by judge, question, etc.
6. **File Attachments**: Support for images/PDFs in evaluations
7. **Prompt Versioning**: Track and compare different versions of judge prompts
8. **Evaluation History**: View historical evaluations and track changes over time

## Troubleshooting

**Backend won't start:**
- Check that Node.js 18+ is installed
- Ensure no other service is using port 3001
- Verify .env file has at least one API key

**Frontend can't connect to backend:**
- Ensure backend is running on port 3001
- Check browser console for CORS errors
- Verify API_BASE in `src/api.ts` points to correct backend URL

**Evaluations failing:**
- Verify API keys are valid in backend .env
- Check backend console for error messages
- Ensure judge has valid model name for the selected provider

## License

MIT
