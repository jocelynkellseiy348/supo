import React from 'react';
import { VocabularyItem } from '../types';

interface Props {
  item: VocabularyItem;
}

const VocabularyCard: React.FC<Props> = ({ item }) => {
  return (
    <div className="bg-white p-3 rounded-lg shadow-sm border border-hotel-light hover:border-hotel-gold transition-colors duration-200">
      <div className="flex justify-between items-start">
        <h4 className="font-bold text-hotel-navy text-lg">{item.word}</h4>
        <span className="text-xs bg-hotel-cream text-hotel-gray px-2 py-1 rounded-full">
          {item.pronunciation_guide}
        </span>
      </div>
      <div className="mt-2 text-sm text-gray-600 space-y-1">
        <div className="flex items-center">
          <span className="w-6 text-xs font-bold text-hotel-gold">JP</span>
          <span>{item.meaning_jp}</span>
        </div>
        <div className="flex items-center">
          <span className="w-6 text-xs font-bold text-red-400">CN</span>
          <span>{item.meaning_cn}</span>
        </div>
      </div>
    </div>
  );
};

export default VocabularyCard;