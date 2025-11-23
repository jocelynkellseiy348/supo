import { Scenario } from './types';

export const SCENARIOS: Scenario[] = [
  {
    id: 'check-in',
    title: 'Check-in Process',
    title_jp: 'チェックイン対応',
    description: 'Welcome a guest, ask for ID, and explain breakfast times.',
    icon: '🛎️',
    difficulty: 'Beginner',
    initialPrompt: "You are a tired business traveler from London arriving at a hotel in Tokyo. You want to check in quickly. You speak English. Start by approaching the counter and saying hello."
  },
  {
    id: 'restaurant-booking',
    title: 'Concierge Reservation',
    title_jp: 'レストラン予約代行',
    description: 'Help a couple book a high-end sushi restaurant for their anniversary.',
    icon: '🍣',
    difficulty: 'Intermediate',
    initialPrompt: "You are a guest celebrating your 10th wedding anniversary. You want to eat authentic sushi tonight but haven't booked anything. You are slightly anxious. Approach the concierge desk."
  },
  {
    id: 'lost-item',
    title: 'Lost & Found',
    title_jp: '忘れ物対応',
    description: 'A guest has lost their passport or phone in a taxi.',
    icon: '📱',
    difficulty: 'Advanced',
    initialPrompt: "You are a panicked guest who just realized they left their smartphone in the taxi that dropped them off. You need the hotel manager's help to contact the taxi company."
  },
  {
    id: 'complaint',
    title: 'Handling Complaints',
    title_jp: 'クレーム対応',
    description: 'The room was not cleaned properly. Handle the angry guest.',
    icon: '😤',
    difficulty: 'Advanced',
    initialPrompt: "You are an angry guest. You just entered your room and found hair in the sink and the bed looks messy. You are marching back to the front desk to demand a new room."
  },
  {
    id: 'directions',
    title: 'Giving Directions',
    title_jp: '道案内',
    description: 'Explain how to get to the nearest station or tourist spot.',
    icon: '🗺️',
    difficulty: 'Beginner',
    initialPrompt: "You are a tourist holding a map, looking confused. You want to know how to get to the famous temple nearby. Ask the manager for directions."
  }
];

export const SYSTEM_INSTRUCTION = `
You are a role-playing engine for a Hotel Manager training app.
You will play the role of a 'Guest' based on the scenario provided.
The user is the 'Hotel Manager'.

Your goal is to be a realistic conversation partner.

IMPORTANT: You must reply in a JSON format.
The JSON must follow this structure exactly:

{
  "guest_reply": "string (Your response as the guest in the scenario's target language)",
  "guest_reply_jp": "string (Japanese translation of your reply)",
  "guest_reply_cn": "string (Chinese translation of your reply)",
  "manager_feedback": {
    "score": number (1-10, rating the manager's politeness and grammar),
    "advice": "string (Constructive feedback on the manager's previous message in Japanese. Focus on Omotenashi/Keigo)",
    "correction": "string (A better, more professional way the manager could have said their line)",
    "vocabulary": [
      {
        "word": "string (Key word from conversation)",
        "meaning_jp": "string",
        "meaning_cn": "string",
        "pronunciation_guide": "string (IPA or Katakana)"
      }
    ]
  }
}

If the user initiates the conversation, providing 'manager_feedback' on the first turn is optional or can be generic encouragement.
Maintain the persona defined in the initial prompt.
If the manager speaks Japanese, reply in Japanese (unless the prompt says you are a foreigner).
If the manager speaks English, reply in English.
Always provide the translations.
`;
