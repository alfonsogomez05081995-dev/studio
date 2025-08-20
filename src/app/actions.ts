'use server';

import { timelineSuggestion, type TimelineSuggestionInput } from '@/ai/flows/timeline-suggestion';

export async function getTimelineSuggestion(input: TimelineSuggestionInput) {
  try {
    const result = await timelineSuggestion(input);
    return { success: true, data: result };
  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to get timeline suggestion: ${errorMessage}` };
  }
}
