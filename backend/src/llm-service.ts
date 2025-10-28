import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { Verdict } from './types.js';

interface LLMResponse {
  verdict: Verdict;
  reasoning: string;
  rawResponse: string;
}

export class LLMService {
  private anthropic: Anthropic | null = null;
  private openai: OpenAI | null = null;

  constructor() {
    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (anthropicKey) {
      this.anthropic = new Anthropic({ apiKey: anthropicKey });
    }

    if (openaiKey) {
      this.openai = new OpenAI({ apiKey: openaiKey });
    }
  }

  async evaluateWithJudge(
    provider: 'anthropic' | 'openai',
    modelName: string,
    systemPrompt: string,
    questionText: string,
    answer: any
  ): Promise<LLMResponse> {
    const answerText = typeof answer === 'string'
      ? answer
      : JSON.stringify(answer, null, 2);

    const userPrompt = `Question: ${questionText}\n\nUser's Answer: ${answerText}\n\nPlease evaluate this answer according to the rubric and respond with your verdict (pass/fail/inconclusive) and reasoning.`;

    if (provider === 'anthropic') {
      return this.evaluateWithAnthropic(modelName, systemPrompt, userPrompt);
    } else {
      return this.evaluateWithOpenAI(modelName, systemPrompt, userPrompt);
    }
  }

  private async evaluateWithAnthropic(
    modelName: string,
    systemPrompt: string,
    userPrompt: string
  ): Promise<LLMResponse> {
    if (!this.anthropic) {
      console.log(process.env.ANTHROPIC_API_KEY);
      throw new Error('Anthropic API key not configured');
    }

    const response = await this.anthropic.messages.create({
      model: modelName,
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const content = response.content[0];
    const rawResponse = content.type === 'text' ? content.text : '';

    return this.parseResponse(rawResponse);
  }

  private async evaluateWithOpenAI(
    modelName: string,
    systemPrompt: string,
    userPrompt: string
  ): Promise<LLMResponse> {
    if (!this.openai) {
      throw new Error('OpenAI API key not configured');
    }

    const response = await this.openai.chat.completions.create({
      model: modelName,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 1024,
    });

    const rawResponse = response.choices[0]?.message?.content || '';

    return this.parseResponse(rawResponse);
  }

  private parseResponse(rawResponse: string): LLMResponse {
    const lower = rawResponse.toLowerCase();

    let verdict: Verdict = 'inconclusive';

    // Try to extract verdict from the response
    if (lower.includes('verdict: pass') || lower.includes('verdict:pass')) {
      verdict = 'pass';
    } else if (lower.includes('verdict: fail') || lower.includes('verdict:fail')) {
      verdict = 'fail';
    } else if (lower.includes('verdict: inconclusive') || lower.includes('verdict:inconclusive')) {
      verdict = 'inconclusive';
    } else if (lower.match(/\bpass\b/) && !lower.match(/\bfail\b/)) {
      verdict = 'pass';
    } else if (lower.match(/\bfail\b/) && !lower.match(/\bpass\b/)) {
      verdict = 'fail';
    }

    // Extract reasoning - try to find it after "reasoning:" or use the whole response
    let reasoning = rawResponse;
    const reasoningMatch = rawResponse.match(/reasoning:?\s*(.+)/is);
    if (reasoningMatch) {
      reasoning = reasoningMatch[1].trim();
    }

    return {
      verdict,
      reasoning: reasoning.substring(0, 500), // Limit reasoning length
      rawResponse,
    };
  }
}
