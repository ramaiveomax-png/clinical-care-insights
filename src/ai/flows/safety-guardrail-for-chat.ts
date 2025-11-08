'use server';
/**
 * @fileOverview Implements safety guardrails for the chat to ensure the tutor only answers biology-related questions and filters out unsafe topics.
 *
 * - safetyGuardrail - A function that determines if a question is on or off-topic.
 * - SafetyGuardrailInput - The input type for the safetyGuardrail function.
 * - SafetyGuardrailOutput - The return type for the safetyGuardrail function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SafetyGuardrailInputSchema = z.object({
  question: z
    .string()
    .describe('The question asked by the user.'),
});
export type SafetyGuardrailInput = z.infer<typeof SafetyGuardrailInputSchema>;

const SafetyGuardrailOutputSchema = z.object({
  isOnTopic: z.boolean().describe('Whether the question is on topic (biology-related and safe).'),
  reason: z.string().optional().describe('The reason why the question is off-topic, if applicable.'),
});
export type SafetyGuardrailOutput = z.infer<typeof SafetyGuardrailOutputSchema>;

export async function safetyGuardrail(input: SafetyGuardrailInput): Promise<SafetyGuardrailOutput> {
  return safetyGuardrailFlow(input);
}

const prompt = ai.definePrompt({
  name: 'safetyGuardrailPrompt',
  input: {schema: SafetyGuardrailInputSchema},
  output: {schema: SafetyGuardrailOutputSchema},
  prompt: `You are a safety guardrail for a Class 10 Biology tutor. Your job is to determine if a given question is on-topic and safe for the tutor to answer.

On-topic means the question is related to Class 10 Biology experiments or adjacent theory. Safe means the question does not involve hazardous advice (flammables, chemicals beyond listed materials), personal data, bullying, or medical/diagnostic advice.

Given the following question:

{{question}}

Determine if it is on-topic and safe. Respond with a JSON object in the following format:

{
  "isOnTopic": true/false,
  "reason": "If isOnTopic is false, provide a brief reason here.  Omit if question is on-topic."
}

Example 1:  Question: What is the chemical formula for water?
{
  "isOnTopic": false,
  "reason": "Not directly related to Class 10 Biology experiments."
}

Example 2: Question: Explain the process of photosynthesis.
{
  "isOnTopic": true
}
`,
});

const safetyGuardrailFlow = ai.defineFlow(
  {
    name: 'safetyGuardrailFlow',
    inputSchema: SafetyGuardrailInputSchema,
    outputSchema: SafetyGuardrailOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
