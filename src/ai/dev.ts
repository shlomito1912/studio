import { config } from 'dotenv';
config();

import '@/ai/flows/enrich-task-with-context.ts';
import '@/ai/flows/interpret-task-description.ts';