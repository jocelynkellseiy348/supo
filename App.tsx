import React, { useState, useEffect } from 'react';
import { SCENARIOS } from './constants';
import { Scenario, Message, Speaker, VocabularyItem } from './types';
import ChatInterface from './components/ChatInterface';
import FeedbackPanel from './components/FeedbackPanel';
import { generateScenarioResponse } from './services/geminiService';

function App() {
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [vocabularyList, setVocabularyList] = useState<VocabularyItem[]>([]);
  
  // Initialize AI conversation when scenario starts
  useEffect(() => {
    if (activeScenario && messages.length === 0) {
      startConversation(activeScenario);
    }
  }, [activeScenario]);

  const startConversation = async (scenario: Scenario) => {
    setIsLoading(true);
    // Initial invisible prompt to kickstart Gemini as the guest
    // In a real app, we might want the AI to speak first or wait for user.
    // Let's have AI speak first for immediate engagement.
    try {
      const response = await generateScenarioResponse(
        [], 
        "Start the roleplay. You are the guest. Speak first.", 
        scenario.initialPrompt
      );

      const aiMessage: Message = {
        id: Date.now().toString(),
        speaker: Speaker.AI,
        text: response.guest_reply,
        translation_jp: response.guest_reply_jp,
        translation_cn: response.guest_reply_cn,
        timestamp: Date.now()
      };
      setMessages([aiMessage]);
    } catch (err) {
      console.error(err);
      alert("Failed to start conversation. Please check your API Key.");
      setActiveScenario(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!activeScenario) return;

    // 1. Add User Message immediately
    const userMessage: Message = {
      id: Date.now().toString(),
      speaker: Speaker.USER,
      text: text,
      timestamp: Date.now()
    };
    
    // Optimistic update
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      // 2. Prepare History for API
      const history = updatedMessages.map(m => ({
        role: m.speaker === Speaker.USER ? 'user' : 'model',
        parts: [{ text: m.text }] // Send only text to keep history clean for model context
      }));

      // 3. Call Gemini
      const response = await generateScenarioResponse(history, text, activeScenario.initialPrompt);

      // 4. Update User Message with Feedback (retroactively)
      const messageWithFeedback = {
        ...userMessage,
        feedback: response.manager_feedback
      };
      
      const messagesWithFeedback = [...messages, messageWithFeedback];

      // 5. Add AI Response
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        speaker: Speaker.AI,
        text: response.guest_reply,
        translation_jp: response.guest_reply_jp,
        translation_cn: response.guest_reply_cn,
        timestamp: Date.now() + 1
      };

      setMessages([...messagesWithFeedback, aiMessage]);

      // 6. Update Vocabulary List
      if (response.manager_feedback.vocabulary && response.manager_feedback.vocabulary.length > 0) {
        setVocabularyList(prev => [...prev, ...response.manager_feedback.vocabulary]);
      }

    } catch (err) {
      console.error(err);
      // Add error message to chat
    } finally {
      setIsLoading(false);
    }
  };

  // Scenario Selection View
  if (!activeScenario) {
    return (
      <div className="min-h-screen bg-hotel-cream p-4 md:p-8">
        <header className="max-w-6xl mx-auto mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-hotel-navy mb-4">Omotenashi Talk</h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Professional hospitality language training. Master Japanese and English interactions for your hotel career.
          </p>
        </header>

        <main className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SCENARIOS.map((scenario) => (
            <div 
              key={scenario.id}
              onClick={() => {
                setMessages([]);
                setVocabularyList([]);
                setActiveScenario(scenario);
              }}
              className="bg-white p-6 rounded-xl shadow-md border-2 border-transparent hover:border-hotel-gold cursor-pointer transition-all hover:shadow-xl group"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="text-4xl group-hover:scale-110 transition-transform duration-300 block">{scenario.icon}</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                  ${scenario.difficulty === 'Beginner' ? 'bg-green-100 text-green-700' : 
                    scenario.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-700' : 
                    'bg-red-100 text-red-700'}`}>
                  {scenario.difficulty}
                </span>
              </div>
              <h3 className="text-xl font-bold text-hotel-navy mb-1">{scenario.title}</h3>
              <p className="text-sm text-hotel-gold font-bold mb-3">{scenario.title_jp}</p>
              <p className="text-gray-600 text-sm leading-relaxed">{scenario.description}</p>
            </div>
          ))}
        </main>
      </div>
    );
  }

  // Active Chat View
  return (
    <div className="h-screen flex flex-col md:flex-row overflow-hidden bg-hotel-light">
      <div className="flex-1 h-full flex flex-col">
        <ChatInterface 
          messages={messages} 
          onSendMessage={handleSendMessage} 
          isLoading={isLoading}
          scenario={activeScenario}
          onExit={() => setActiveScenario(null)}
        />
      </div>
      
      {/* Side Panel for Desktop (Feedback) */}
      <div className="hidden md:block w-96 h-full bg-white border-l border-gray-200 z-20 shadow-xl">
        <FeedbackPanel 
          lastFeedbackMessage={messages.filter(m => m.speaker === Speaker.USER && m.feedback).pop() || null}
          vocabularyList={vocabularyList}
        />
      </div>

      {/* Mobile Vocabulary Drawer (Simplified for mobile) */}
      <div className="md:hidden p-2 bg-hotel-navy text-white text-center text-xs">
         <span onClick={() => alert("Check desktop version for full vocabulary analysis.")}>
            {vocabularyList.length} words learned.
         </span>
      </div>
    </div>
  );
}

export default App;