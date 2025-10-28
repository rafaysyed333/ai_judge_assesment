# Test Data Files

This folder contains 20 test JSON files with various question types and topics for testing the AI Judge platform.

## File Overview

| File | Topic | Question Types | Submissions | Questions |
|------|-------|---------------|-------------|-----------|
| test_01_basic_math.json | Math | Free-form | 2 | 2 |
| test_02_single_choice.json | General Knowledge | Single-choice | 2 | 2 |
| test_03_single_choice_reasoning.json | Reasoning | Single-choice w/ reasoning | 3 | 1 |
| test_04_multiple_choice.json | Science | Multiple-choice | 2 | 1 |
| test_05_mixed_types.json | Programming | All types mixed | 1 | 3 |
| test_06_history.json | History | Free-form | 2 | 2 |
| test_07_science_detailed.json | Science | All types mixed | 2 | 3 |
| test_08_logic_puzzles.json | Logic | Free-form | 3 | 1 |
| test_09_geography.json | Geography | Multiple + Single choice | 1 | 2 |
| test_10_literature.json | Literature | Free-form + Single w/ reasoning | 2 | 2 |
| test_11_biology.json | Biology | All types mixed | 1 | 3 |
| test_12_chemistry.json | Chemistry | Free-form + Single choice | 2 | 2 |
| test_13_physics.json | Physics | Free-form + Single w/ reasoning | 1 | 2 |
| test_14_sports.json | Sports | Single + Multiple choice | 2 | 2 |
| test_15_technology.json | Technology | All types mixed | 1 | 3 |
| test_16_music.json | Music | Free-form + Multiple choice | 2 | 2 |
| test_17_economics.json | Economics | Single w/ reasoning + Free-form | 2 | 2 |
| test_18_art.json | Art | All types mixed | 1 | 3 |
| test_19_philosophy.json | Philosophy | All types mixed | 2 | 3 |
| test_20_comprehensive.json | Multi-topic | All types mixed | 3 | 5 |

## Question Types Included

### 1. **Free-form** (`free_form`)
- Open-ended text answers
- Examples: "What is 2 + 2?", "Explain photosynthesis"

### 2. **Single-choice** (`single_choice`)
- Select one option from a list
- Examples: "What is the capital of France?" with options

### 3. **Single-choice with Reasoning** (`single_choice_with_reasoning`)
- Select one option AND provide reasoning
- Examples: "Is the sky blue?" with justification

### 4. **Multiple-choice** (`multiple_choice`)
- Select multiple options from a list
- Examples: "Which are primary colors?"

## Answer Quality Distribution

Each test file includes a mix of:
- ✅ **Correct answers** - Accurate and well-reasoned
- ❌ **Incorrect answers** - Factually wrong or poorly reasoned
- ⚠️ **Partial answers** - Partially correct or ambiguous

## Topics Covered

1. **STEM**: Math, Science, Physics, Chemistry, Biology
2. **Humanities**: History, Literature, Philosophy, Art
3. **Social Sciences**: Economics, Geography
4. **Applied Knowledge**: Programming, Technology, Music, Sports
5. **Reasoning**: Logic puzzles, General knowledge

## Queue IDs

Different test files use different queue IDs:
- `math_basic` - Basic math problems
- `general_knowledge` - General facts
- `reasoning_queue` - Reasoning questions
- `science_quiz` - Science topics
- `comprehensive_test` - Mixed topics
- And more...

## Usage

### Upload a single file:
```bash
# Use the Upload page in the UI and select any test file
```

### Upload all files:
```bash
# You can upload each file individually through the UI
# Or combine them programmatically if needed
```

## Testing Strategy

1. **Start simple**: Use `test_01_basic_math.json` for initial testing
2. **Test question types**: Use specific files to test each question type
3. **Test complexity**: Progress to `test_20_comprehensive.json` for complex scenarios
4. **Test accuracy**: Use files with known correct/incorrect answers to validate judges

## Creating Custom Judges for Tests

**For Math Questions:**
```
You are a strict math grader. Accept answers in any reasonable format (numbers, words, fractions).

Verdict: [pass/fail/inconclusive]
Reasoning: [Brief explanation]

Pass if mathematically correct, fail if incorrect.
```

**For Science Questions:**
```
You evaluate scientific accuracy and completeness.

Verdict: [pass/fail/inconclusive]
Reasoning: [Brief explanation]

Pass for scientifically accurate answers, fail for inaccuracies.
```

**For Reasoning Questions:**
```
You evaluate both the choice and the quality of reasoning.

Verdict: [pass/fail/inconclusive]
Reasoning: [Brief explanation]

Pass if both choice and reasoning are sound.
```

## Notes

- All timestamps are in milliseconds since epoch
- Question IDs are consistent within each queue for testing evaluation aggregation
- Each file is self-contained and can be tested independently
- Answers intentionally vary in quality to test judge discrimination
