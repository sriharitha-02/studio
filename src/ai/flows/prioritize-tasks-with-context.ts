'use server';

/**
 * @fileOverview A task prioritization AI agent that suggests task priorities based on contextual information.
 *
 * - prioritizeTasksWithContext - A function that prioritizes tasks based on context.
 * - PrioritizeTasksWithContextInput - The input type for the prioritizeTasksWithContext function.
 * - PrioritizeTasksWithContextOutput - The return type for the prioritizeTasksWithContext function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PrioritizeTasksWithContextInputSchema = z.object({
  tasks: z.array(
    z.object({
      title: z.string().describe('The title of the task.'),
      description: z.string().describe('A detailed description of the task.'),
    })
  ).describe('A list of tasks to prioritize.'),
  timeOfDay: z.string().describe('The current time of day (e.g., morning, afternoon, evening).'),
  currentWorkload: z.string().describe('A description of the current workload (e.g., light, moderate, heavy).'),
  externalCommitments: z.string().describe('Any external commitments or deadlines.'),
});
export type PrioritizeTasksWithContextInput = z.infer<typeof PrioritizeTasksWithContextInputSchema>;

const PrioritizeTasksWithContextOutputSchema = z.object({
  prioritizedTasks: z.array(
    z.object({
      title: z.string().describe('The title of the task.'),
      description: z.string().describe('A detailed description of the task.'),
      priority: z.string().describe('The suggested priority of the task (e.g., high, medium, low).'),
      reason: z.string().describe('The reasoning behind the suggested priority.'),
    })
  ).describe('A list of tasks with suggested priorities and reasons.'),
});
export type PrioritizeTasksWithContextOutput = z.infer<typeof PrioritizeTasksWithContextOutputSchema>;

export async function prioritizeTasksWithContext(input: PrioritizeTasksWithContextInput): Promise<PrioritizeTasksWithContextOutput> {
  return prioritizeTasksWithContextFlow(input);
}

const prompt = ai.definePrompt({
  name: 'prioritizeTasksWithContextPrompt',
  input: {schema: PrioritizeTasksWithContextInputSchema},
  output: {schema: PrioritizeTasksWithContextOutputSchema},
  prompt: `You are a task prioritization expert. Given the following tasks, time of day, current workload, and external commitments, suggest a priority (high, medium, or low) for each task and explain your reasoning.\n\nTasks:\n{{#each tasks}}- Title: {{this.title}}\n  Description: {{this.description}}\n{{/each}}\n\nTime of Day: {{{timeOfDay}}}\nCurrent Workload: {{{currentWorkload}}}\nExternal Commitments: {{{externalCommitments}}}`,
});

const prioritizeTasksWithContextFlow = ai.defineFlow(
  {
    name: 'prioritizeTasksWithContextFlow',
    inputSchema: PrioritizeTasksWithContextInputSchema,
    outputSchema: PrioritizeTasksWithContextOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
