import type { Timestamp } from "firebase/firestore";

export interface UserProfile {
  userId: string;
  email: string | null;
  createdAt: Timestamp;
}

export interface Task {
  id: string; // Firestore document ID
  userId: string;
  text: string;
  enrichedText?: string;
  timestamp: Timestamp;
  context: string;
  pattern_count: number;
  completed: boolean;
  actionItems?: string[];
  missingDetails?: string[];
}
