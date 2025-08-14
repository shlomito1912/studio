'use server';
/**
 * @fileOverview This file defines a Genkit flow for enriching tasks with context.
 *
 * The flow automatically adds contextual information such as time of day,
 * location, and active application to user tasks.
 *
 * @file EnrichtaskWithContextFlow - A function that handles the plant diagnosis process.
 * @file EnrichTaskWithContextInput - The input type for the diagnosePlant function.
 * @file EnrichTaskWithContextOutput - The return type for the diagnosePlant function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnrichTaskWithContextInputSchema = z.object({
  taskText: z.string().describe('The text of the task to be enriched.'),
});
export type EnrichTaskWithContextInput = z.infer<typeof EnrichTaskWithContextInputSchema>;

const EnrichTaskWithContextOutputSchema = z.object({
  enrichedTask: z.string().describe('The task text enriched with context.'),
  contextAdded: z.boolean().describe('Whether context was added to the task.'),
});
export type EnrichTaskWithContextOutput = z.infer<typeof EnrichTaskWithContextOutputSchema>;

const shouldEnrichWithContext = ai.defineTool({
  name: 'shouldEnrichWithContext',
  description: 'Determines whether a task should be enriched with additional context based on its content.',
  inputSchema: z.object({
    taskText: z.string().describe('The text of the task.'),
  }),
  outputSchema: z.boolean().describe('Whether the task should be enriched with context.'),
},
async (input) => {
  // Implement logic to decide if context enrichment is needed
  // For example, check if the task text contains time-sensitive keywords
  const timeSensitiveKeywords = ["today", "tomorrow", "this week", "next week", "at", "on"];
  const shouldEnrich = timeSensitiveKeywords.some(keyword =>
    input.taskText.toLowerCase().includes(keyword)
  );
  return shouldEnrich;
});

const getContextualInformation = ai.defineTool({
  name: 'getContextualInformation',
  description: 'Retrieves the current time of day, location, and active application.',
  inputSchema: z.object({
    taskText: z.string().describe('The text of the task, used to determine relevant location or application context.'),
  }),
  outputSchema: z.object({
    timeOfDay: z.string().describe('The current time of day.'),
    location: z.string().describe('The current location of the user.'),
    activeApplication: z.string().describe('The currently active application.'),
  }),
},
async (input) => {
  // Mock implementation to retrieve contextual information
  const now = new Date();
  const timeOfDay = now.toLocaleTimeString();
  const location = 'User\'s Current Location'; // Replace with actual location retrieval
  const activeApplication = 'User\'s Active Application'; // Replace with actual active application retrieval

  return {
    timeOfDay,
    location,
    activeApplication,
  };
});

const enrichTaskPrompt = ai.definePrompt({
  name: 'enrichTaskPrompt',
  input: {schema: z.object({
    taskText: z.string(),
    timeOfDay: z.string().optional(),
    location: z.string().optional(),
    activeApplication: z.string().optional(),
  })},
  output: {schema: z.string()},
  prompt: `Enrich the following task with the provided context:

Task: {{{taskText}}}

{{~#if timeOfDay}}Time of Day: {{{timeOfDay}}}{{/if}}
{{~#if location}}Location: {{{location}}}{{/if}}
{{~#if activeApplication}}Active Application: {{{activeApplication}}}{{/if}}

Enriched Task:`, // Handlebars template
});

export async function enrichTaskWithContext(input: EnrichTaskWithContextInput): Promise<EnrichTaskWithContextOutput> {
  return enrichTaskWithContextFlow(input);
}

const enrichTaskWithContextFlow = ai.defineFlow(
  {
    name: 'enrichTaskWithContextFlow',
    inputSchema: EnrichTaskWithContextInputSchema,
    outputSchema: EnrichTaskWithContextOutputSchema,
  },
  async input => {
    const shouldEnrich = await shouldEnrichWithContext(input);

    if (shouldEnrich) {
      const context = await getContextualInformation(input);
      const promptResult = await enrichTaskPrompt({
        taskText: input.taskText,
        timeOfDay: context.timeOfDay,
        location: context.location,
        activeApplication: context.activeApplication,
      });

      return {
        enrichedTask: promptResult.output!,
        contextAdded: true,
      };
    } else {
      return {
        enrichedTask: input.taskText,
        contextAdded: false,
      };
    }
  }
);

