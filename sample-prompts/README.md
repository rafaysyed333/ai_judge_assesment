# Sample System Prompts / Rubrics

This folder contains ready-to-use system prompts for creating AI judges in the platform. Each prompt is designed for a specific evaluation purpose.

## Available Prompts

### 1. Strict Accuracy Judge
**File:** `1_strict_accuracy_judge.txt`

**Use for:** Factual questions where accuracy is paramount
- General knowledge questions
- Historical facts
- Scientific facts
- True/false questions

**Example questions:**
- "What is the capital of France?"
- "In what year did World War II end?"
- "What is the chemical formula for water?"

---

### 2. Lenient Reasonableness Judge
**File:** `2_lenient_reasonableness_judge.txt`

**Use for:** Subjective questions or when partial credit is acceptable
- Opinion-based questions
- Open-ended questions
- Questions with multiple valid approaches
- Discussion questions

**Example questions:**
- "Is democracy the best form of government?"
- "What are the pros and cons of remote work?"
- "Describe your favorite book"

---

### 3. Mathematical Correctness Judge
**File:** `3_mathematical_correctness_judge.txt`

**Use for:** Math problems requiring exact numerical answers
- Arithmetic calculations
- Algebra problems
- Physics calculations
- Any question with a numerical answer

**Example questions:**
- "What is 15 + 27?"
- "Calculate 8 × 9"
- "If a train travels 120 km in 2 hours, what is its average speed?"

---

### 4. Completeness & Detail Judge
**File:** `4_completeness_detail_judge.txt`

**Use for:** Questions requiring comprehensive, detailed answers
- Essay questions
- Explanation questions
- "Describe" or "Explain" questions
- Multi-part questions

**Example questions:**
- "Explain the process of photosynthesis"
- "Describe the causes of the American Revolution"
- "What is machine learning and how does it work?"

---

### 5. Logical Consistency Judge
**File:** `5_logical_consistency_judge.txt`

**Use for:** Questions requiring sound reasoning and argumentation
- Logic puzzles
- Reasoning questions
- Questions asking for justification
- Critical thinking questions

**Example questions:**
- "Is global warming caused by human activities? Explain."
- "What comes next in the sequence: 2, 4, 8, 16, ?"
- "Should AI be regulated? Why or why not?"

---

## How to Use

### In the Web Interface:

1. Go to the **Judges** page
2. Click **"+ Create Judge"**
3. Open one of these text files
4. Copy the entire content
5. Paste it into the **"System Prompt / Rubric"** field
6. Fill in the other fields:
   - **Name**: Give it a descriptive name (e.g., "Strict Math Judge")
   - **Provider**: Choose Anthropic or OpenAI
   - **Model Name**: Select from dropdown or enter custom
7. Click **Create**

### Tips:

- **Mix and match**: Use different judges for different question types in the same queue
- **Customize**: Feel free to modify these prompts to fit your specific needs
- **Test first**: Try with a small dataset before running on large batches
- **Compare**: Run the same questions through multiple judges to see different perspectives

---

## Response Format

All these prompts require the AI to respond in this format:

```
Verdict: [pass/fail/inconclusive]
Reasoning: [Brief explanation of the decision]
```

This format is parsed by the system to extract the verdict and reasoning.

---

## Best Practices

1. **Choose the right judge for the question type**: Don't use the Math judge for subjective questions
2. **Be consistent**: Use the same judge for the same type of questions
3. **Review results**: Check a sample of evaluations to ensure the judge is working as expected
4. **Adjust as needed**: If a judge is too strict or too lenient, modify the prompt
5. **Document changes**: Keep notes about which prompts work best for which types of questions

---

## Creating Your Own Prompts

When creating custom prompts, make sure to:

1. ✅ Specify the exact response format (Verdict: ... / Reasoning: ...)
2. ✅ Define clear criteria for pass/fail/inconclusive
3. ✅ Keep it concise (LLMs work better with clear, direct instructions)
4. ✅ Focus on "what" to evaluate, not "how" to think
5. ✅ Test with sample questions before using at scale

---

## Example Workflow

For the test file `test_20_comprehensive.json`:

1. **Math question** → Use `3_mathematical_correctness_judge.txt`
2. **Science fact** → Use `1_strict_accuracy_judge.txt`
3. **Multiple choice** → Use `1_strict_accuracy_judge.txt`
4. **Climate change reasoning** → Use `5_logical_consistency_judge.txt`
5. **Democracy definition** → Use `4_completeness_detail_judge.txt`

This ensures each question is evaluated with appropriate criteria!
