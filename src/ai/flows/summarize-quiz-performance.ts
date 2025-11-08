'use server';

/**
 * @fileOverview Summarizes the quiz performance of a student.
 *
 * - summarizeQuizPerformance - A function that summarizes the quiz performance.
 * - SummarizeQuizPerformanceInput - The input type for the summarizeQuizPerformance function.
 * - SummarizeQuizPerformanceOutput - The return type for the summarizeQuizPerformance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeQuizPerformanceInputSchema = z.object({
  score: z.number().describe('The score of the quiz.'),
  totalQuestions: z.number().describe('The total number of questions in the quiz.'),
  experimentId: z.string().describe('The ID of the experiment the quiz belongs to.'),
  incorrectQuestions: z.array(z.string()).describe('Array of question IDs answered incorrectly.'),
});
export type SummarizeQuizPerformanceInput = z.infer<
  typeof SummarizeQuizPerformanceInputSchema
>;

const SummarizeQuizPerformanceOutputSchema = z.object({
  summary: z.string().describe('A summary of the quiz performance.'),
});
export type SummarizeQuizPerformanceOutput = z.infer<
  typeof SummarizeQuizPerformanceOutputSchema
>;

export async function summarizeQuizPerformance(
  input: SummarizeQuizPerformanceInput
): Promise<SummarizeQuizPerformanceOutput> {
  return summarizeQuizPerformanceFlow(input);
}

const summarizeQuizPerformancePrompt = ai.definePrompt({
  name: 'summarizeQuizPerformancePrompt',
  input: {schema: SummarizeQuizPerformanceInputSchema},
  output: {schema: SummarizeQuizPerformanceOutputSchema},
  prompt: `You are an AI tutor specializing in Class 10 Biology.
  You are to provide a summary of a student's quiz performance on a specific experiment.
  The summary should include the score, total questions, and a list of topics where the student needs improvement (based on incorrectly answered questions).
  The tone should be encouraging and helpful.

  Score: {{{score}}} / {{{totalQuestions}}}
  Experiment ID: {{{experimentId}}}
  Incorrect Questions: {{#if incorrectQuestions.length}}{{#each incorrectQuestions}}- {{{this}}}{{/each}}{{else}}None{{/if}}

  Generate a summary of the student's performance, highlighting their strengths and areas for improvement, and the topics covered by the questions.
  Keep the summary concise and under 100 words.
  `,
});

const summarizeQuizPerformanceFlow = ai.defineFlow(
  {
    name: 'summarizeQuizPerformanceFlow',
    inputSchema: SummarizeQuizPerformanceInputSchema,
    outputSchema: SummarizeQuizPerformanceOutputSchema,
  },
  async input => {
    const {output} = await summarizeQuizPerformancePrompt(input);
    return output!;
  }
);
