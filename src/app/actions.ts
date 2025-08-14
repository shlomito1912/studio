"use server";

import { enrichTaskWithContext } from "@/ai/flows/enrich-task-with-context";
import { interpretTaskDescription } from "@/ai/flows/interpret-task-description";
import type { Task } from "@/types";

export async function processTaskWithAI(taskText: string): Promise<Partial<Task>> {
  try {
    const [enrichmentResult, interpretationResult] = await Promise.all([
      enrichTaskWithContext({ taskText }),
      interpretTaskDescription({ taskDescription: taskText }),
    ]);

    return {
      text: taskText,
      enrichedText: enrichmentResult.enrichedTask,
      context: enrichmentResult.contextAdded ? "enriched" : "general",
      actionItems: interpretationResult.actionItems,
      missingDetails: interpretationResult.missingDetails,
    };
  } catch (error) {
    console.error("Error processing task with AI:", error);
    // Return a basic task structure on error
    return {
      text: taskText,
      context: "general",
    };
  }
}
