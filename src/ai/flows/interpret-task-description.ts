'use server';

/**
 * @fileOverview AI flow to interpret task descriptions and convert them into structured actions.
 *
 * - interpretTaskDescription - Function to interpret task descriptions.
 * - InterpretTaskDescriptionInput - The input type for the interpretTaskDescription function.
 * - InterpretTaskDescriptionOutput - The return type for the interpretTaskDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InterpretTaskDescriptionInputSchema = z.object({
  taskDescription: z.string().describe('The description of the task to interpret.'),
});
export type InterpretTaskDescriptionInput = z.infer<
  typeof InterpretTaskDescriptionInputSchema
>;

const InterpretTaskDescriptionOutputSchema = z.object({
  actionItems: z
    .array(z.string())
    .describe('A list of action items derived from the task description.'),
  missingDetails: z
    .array(z.string())
    .describe('A list of missing details required to complete the task.'),
});
export type InterpretTaskDescriptionOutput = z.infer<
  typeof InterpretTaskDescriptionOutputSchema
>;

export async function interpretTaskDescription(
  input: InterpretTaskDescriptionInput
): Promise<InterpretTaskDescriptionOutput> {
  return interpretTaskDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'interpretTaskDescriptionPrompt',
  input: {schema: InterpretTaskDescriptionInputSchema},
  output: {schema: InterpretTaskDescriptionOutputSchema},
  prompt: `You are an AI assistant tasked with interpreting user task descriptions and converting them into structured actions.

  Analyze the task description provided and extract a list of actionable items required to complete the task.
  Identify any missing details or information that would be necessary to execute the task effectively.

  Task Description: {{{taskDescription}}}

  Output:
  - actionItems: A list of action items derived from the task description.
  - missingDetails: A list of missing details required to complete the task.
  `,
});

const interpretTaskDescriptionFlow = ai.defineFlow(
  {
    name: 'interpretTaskDescriptionFlow',
    inputSchema: InterpretTaskDescriptionInputSchema,
    outputSchema: InterpretTaskDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
