export enum Language {
  ENGLISH = 'English',
  JAPANESE = 'Japanese'
}

export enum Speaker {
  USER = 'user', // Hotel Manager
  AI = 'ai' // Guest
}

export interface VocabularyItem {
  word: string;
  meaning_jp: string;
  meaning_cn: string;
  pronunciation_guide?: string;
}

export interface FeedbackData {
  score: number;
  advice: string;
  correction: string; // Corrected version of user's input
  vocabulary: VocabularyItem[];
}

export interface Message {
  id: string;
  speaker: Speaker;
  text: string;
  translation_jp?: string; // For AI messages
  translation_cn?: string; // For AI messages
  feedback?: FeedbackData; // Only for User messages (analyzed by AI)
  timestamp: number;
}

export interface Scenario {
  id: string;
  title: string;
  title_jp: string;
  description: string;
  icon: string; // Emoji or icon name
  initialPrompt: string; // What sets the scene for the AI
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

export interface ChatState {
  messages: Message[];
  isTyping: boolean;
  currentScenario: Scenario | null;
}