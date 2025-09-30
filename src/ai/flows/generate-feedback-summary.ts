'use server';

/**
 * @fileOverview Generates a summary of student feedback using AI.
 * This improved version includes safety settings to filter potentially harmful content.
 *
 * - generateFeedbackSummary - A function that generates a summary of student feedback.
 * - GenerateFeedbackSummaryInput - The input type for the generateFeedbackSummary function.
 * - GenerateFeedbackSummaryOutput - The return type for the generateFeedbackSummary function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateFeedbackSummaryInputSchema = z.object({
  feedbackText: z
    .string()
    .describe('The text of the student feedback to summarize.'),
});
export type GenerateFeedbackSummaryInput = z.infer<
  typeof GenerateFeedbackSummaryInputSchema
>;

const GenerateFeedbackSummaryOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A summary of the student feedback, highlighting key themes and sentiments.'
    ),
});
export type GenerateFeedbackSummaryOutput = z.infer<
  typeof GenerateFeedbackSummaryOutputSchema
>;

export async function generateFeedbackSummary(
  input: GenerateFeedbackSummaryInput
): Promise<GenerateFeedbackSummaryOutput> {
  return generateFeedbackSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFeedbackSummaryPrompt',
  input: { schema: GenerateFeedbackSummaryInputSchema },
  output: { schema: GenerateFeedbackSummaryOutputSchema },
  prompt: `You are an AI assistant that summarizes student feedback.\n
  Summarize the following feedback, highlighting key themes and sentiments:\n  Feedback: {{{feedbackText}}}\n`,
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const generateFeedbackSummaryFlow = ai.defineFlow(
  {
    name: 'generateFeedbackSummaryFlow',
    inputSchema: GenerateFeedbackSummaryInputSchema,
    outputSchema: GenerateFeedbackSummaryOutputSchema,
  },
  async input => {
    const { output } = await prompt(input);
    return output!;
  }
);
