'use server';
/**
 * @fileOverview A flow that provides experiment context to the chat.
 *
 * - provideExperimentContextInChat - A function that takes an experiment ID and generates a pre-filled chat message.
 * - ProvideExperimentContextInChatInput - The input type for the provideExperimentContextInChat function.
 * - ProvideExperimentContextInChatOutput - The return type for the provideExperimentContextInChat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProvideExperimentContextInChatInputSchema = z.object({
  experimentId: z.string().describe('The ID of the experiment to provide context for.'),
});
export type ProvideExperimentContextInChatInput = z.infer<typeof ProvideExperimentContextInChatInputSchema>;

const ProvideExperimentContextInChatOutputSchema = z.object({
  prefilledMessage: z.string().describe('A pre-filled chat message with context about the experiment.'),
});
export type ProvideExperimentContextInChatOutput = z.infer<typeof ProvideExperimentContextInChatOutputSchema>;

export async function provideExperimentContextInChat(input: ProvideExperimentContextInChatInput): Promise<ProvideExperimentContextInChatOutput> {
  return provideExperimentContextInChatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'provideExperimentContextInChatPrompt',
  input: {schema: ProvideExperimentContextInChatInputSchema},
  output: {schema: ProvideExperimentContextInChatOutputSchema},
  prompt: `You are an AI assistant helping a student with a biology experiment.
  The student is currently viewing the experiment with ID: {{{experimentId}}}.
  Generate a pre-filled chat message that prompts the student to ask a question about this experiment.
  The message should be friendly and encouraging.
  The message should include:
    - A brief reminder of the experiment they are asking about
    - Suggest some questions they could ask, in the style of 'Do you have questions about X, Y, or Z?'
  `,
});

const provideExperimentContextInChatFlow = ai.defineFlow(
  {
    name: 'provideExperimentContextInChatFlow',
    inputSchema: ProvideExperimentContextInChatInputSchema,
    outputSchema: ProvideExperimentContextInChatOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return {
      prefilledMessage: output!.prefilledMessage,
    };
  }
);
