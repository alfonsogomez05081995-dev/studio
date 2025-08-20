'use server';

/**
 * @fileOverview AI tool to analyze material purchase data and proactively suggest updates to the project timeline.
 *
 * - timelineSuggestion - A function that handles the timeline suggestion process.
 * - TimelineSuggestionInput - The input type for the timelineSuggestion function.
 * - TimelineSuggestionOutput - The return type for the timelineSuggestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TimelineSuggestionInputSchema = z.object({
  projectTimeline: z.string().describe('The current project timeline.'),
  materialPurchases: z.string().describe('A list of materials purchased, their quantities, and purchase dates.'),
  projectGoals: z.string().describe('The goals of the project.'),
});
export type TimelineSuggestionInput = z.infer<typeof TimelineSuggestionInputSchema>;

const TimelineSuggestionOutputSchema = z.object({
  suggestedTimelineUpdates: z.string().describe('Suggested updates to the project timeline based on material purchase data.'),
  reasoning: z.string().describe('The reasoning behind the suggested timeline updates.'),
});
export type TimelineSuggestionOutput = z.infer<typeof TimelineSuggestionOutputSchema>;

export async function timelineSuggestion(input: TimelineSuggestionInput): Promise<TimelineSuggestionOutput> {
  return timelineSuggestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'timelineSuggestionPrompt',
  input: {schema: TimelineSuggestionInputSchema},
  output: {schema: TimelineSuggestionOutputSchema},
  prompt: `You are an expert project manager specializing in construction projects. Based on the current project timeline, material purchase data, and project goals, suggest updates to the timeline to optimize schedules and resource allocation.

Current Project Timeline: {{{projectTimeline}}}
Material Purchase Data: {{{materialPurchases}}}
Project Goals: {{{projectGoals}}}

Consider the following:
- If materials are purchased ahead of schedule, suggest moving up tasks that require those materials.
- If materials are purchased behind schedule, suggest delaying tasks that require those materials or finding alternative solutions.
- Ensure that the suggested timeline updates align with the overall project goals.

Output the suggested timeline updates and the reasoning behind them in a clear and concise manner.
`,
});

const timelineSuggestionFlow = ai.defineFlow(
  {
    name: 'timelineSuggestionFlow',
    inputSchema: TimelineSuggestionInputSchema,
    outputSchema: TimelineSuggestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
