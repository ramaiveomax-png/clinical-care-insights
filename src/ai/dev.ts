import { config } from 'dotenv';
config();

import '@/ai/flows/provide-experiment-context-in-chat.ts';
import '@/ai/flows/safety-guardrail-for-chat.ts';
import '@/ai/flows/chat-based-question-answering.ts';
import '@/ai/flows/summarize-quiz-performance.ts';