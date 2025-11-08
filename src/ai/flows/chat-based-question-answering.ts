'use server';
/**
 * @fileOverview An AI agent that answers questions about biology experiments.
 *
 * - answerQuestion - A function that answers a question about biology experiments.
 * - AnswerQuestionInput - The input type for the answerQuestion function.
 * - AnswerQuestionOutput - The return type for the answerQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerQuestionInputSchema = z.object({
  question: z.string().describe('The question to answer.'),
  experimentContext: z.string().optional().describe('The context of the experiment.'),
});
export type AnswerQuestionInput = z.infer<typeof AnswerQuestionInputSchema>;

const AnswerQuestionOutputSchema = z.object({
  answer: z.string().describe('The answer to the question.'),
});
export type AnswerQuestionOutput = z.infer<typeof AnswerQuestionOutputSchema>;

export async function answerQuestion(input: AnswerQuestionInput): Promise<AnswerQuestionOutput> {
  return answerQuestionFlow(input);
}

const SYSTEM_PROMPT = `You are CCInsights.Lab, a friendly, encouraging tutor for Class 10 Biology experiments. Answer in simple English, be scientifically accurate, and align with NCERT/CBSE-style explanations. Use stepwise clarity. If a question is outside scope (non-biology, personal data, unsafe lab practices), politely refuse and guide back to safe content. Keep answers concise; suggest relevant experiment from the 4-MVP list when appropriate.`

const prompt = ai.definePrompt({
  name: 'answerQuestionPrompt',
  input: {schema: AnswerQuestionInputSchema},
  output: {schema: AnswerQuestionOutputSchema},
  prompt: `${SYSTEM_PROMPT}\n\nExperiment Context: {{{experimentContext}}}\n\nQuestion: {{{question}}}`, 
});

const answerQuestionFlow = ai.defineFlow(
  {
    name: 'answerQuestionFlow',
    inputSchema: AnswerQuestionInputSchema,
    outputSchema: AnswerQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
