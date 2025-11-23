import React from 'react';
import { Message, VocabularyItem } from '../types';
import VocabularyCard from './VocabularyCard';

interface Props {
  lastFeedbackMessage: Message | null;
  vocabularyList: VocabularyItem[];
}

const FeedbackPanel: React.FC<Props> = ({ lastFeedbackMessage, vocabularyList }) => {
  const feedback = lastFeedbackMessage?.feedback;

  return (
    <div className="h-full flex flex-col bg-hotel-cream/50 border-l border-hotel-light overflow-y-auto p-4">
      <h2 className="text-xl font-serif font-bold text-hotel-navy mb-4 flex items-center">
        <span className="mr-2">🎓</span> Omotenashi Coach
      </h2>

      {/* Immediate Feedback Section */}
      {feedback ? (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-hotel-gold/30 mb-6">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-gray-700">Latest Review</h3>
            <div className={`px-3 py-1 rounded-full text-white font-bold ${feedback.score >= 8 ? 'bg-green-500' : feedback.score >= 5 ? 'bg-yellow-500' : 'bg-red-500'}`}>
              Score: {feedback.score}/10
            </div>
          </div>
          
          <div className="mb-4">
            <p className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Your Input (Corrected)</p>
            <p className="text-hotel-navy font-medium italic">"{feedback.correction}"</p>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-1">Advice</p>
            <p className="text-sm text-gray-600 leading-relaxed">{feedback.advice}</p>
          </div>
        </div>
      ) : (
        <div className="bg-white/50 rounded-xl p-6 text-center text-gray-500 mb-6 italic border border-dashed border-gray-300">
          Start chatting to receive real-time professional feedback.
        </div>
      )}

      {/* Vocabulary Bank */}
      <div className="flex-1">
        <h3 className="font-bold text-hotel-navy mb-3 flex justify-between items-center">
          <span>Vocabulary Bank</span>
          <span className="text-xs bg-hotel-navy text-white px-2 py-0.5 rounded-full">{vocabularyList.length}</span>
        </h3>
        
        <div className="space-y-3">
          {vocabularyList.length === 0 ? (
            <p className="text-sm text-gray-400">Important words will appear here.</p>
          ) : (
            vocabularyList.slice().reverse().map((item, idx) => (
              <VocabularyCard key={`${item.word}-${idx}`} item={item} />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default FeedbackPanel;