import React from 'react';
import { RootItem, ItemType, FrequencyLevel, PartOfSpeech } from '../types';
import { ArrowRight, ChevronRight, Tag } from 'lucide-react';

interface RootCardProps {
  item: RootItem;
  onClick: (item: RootItem) => void;
  viewMode?: 'grid' | 'list';
}

const TYPE_LABELS: Record<string, string> = {
  [ItemType.PREFIX]: '字首',
  [ItemType.SUFFIX]: '字尾',
  [ItemType.ROOT]: '字根',
};

const FREQ_LABELS: Record<string, string> = {
  [FrequencyLevel.HIGH]: '高頻',
  [FrequencyLevel.MID]: '中頻',
};

const POS_LABELS: Record<string, string> = {
  [PartOfSpeech.NOUN]: '名詞',
  [PartOfSpeech.VERB]: '動詞',
  [PartOfSpeech.ADJ]: '形容詞',
  [PartOfSpeech.ADV]: '副詞',
  [PartOfSpeech.GENERAL]: '通用',
};

const POS_COLORS: Record<string, string> = {
  [PartOfSpeech.NOUN]: 'bg-blue-100 text-blue-700',
  [PartOfSpeech.VERB]: 'bg-green-100 text-green-700',
  [PartOfSpeech.ADJ]: 'bg-purple-100 text-purple-700',
  [PartOfSpeech.ADV]: 'bg-orange-100 text-orange-700',
  [PartOfSpeech.GENERAL]: 'bg-slate-100 text-slate-700',
};

export const RootCard: React.FC<RootCardProps> = ({ item, onClick, viewMode = 'grid' }) => {
  const isHighFreq = item.frequency === FrequencyLevel.HIGH;

  if (viewMode === 'list') {
    return (
      <div 
        onClick={() => onClick(item)}
        className="group bg-white hover:bg-slate-50 transition-colors cursor-pointer p-4 flex items-center gap-4 active:bg-slate-100"
      >
        <div className={`w-1.5 h-10 rounded-full shrink-0 ${isHighFreq ? 'bg-indigo-500' : 'bg-teal-500'}`}></div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
               {TYPE_LABELS[item.type] || item.type}
            </span>
            {item.pos && (
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${POS_COLORS[item.pos]}`}>
                {POS_LABELS[item.pos]}
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-2">
            <h3 className="text-lg font-bold text-slate-800 truncate">{item.key}</h3>
            <span className="text-slate-500 text-sm truncate shrink-0">"{item.meaning}"</span>
          </div>
          <p className="text-xs text-slate-400 truncate mt-0.5 pr-2">
            常見: {item.commonWords}
          </p>
        </div>

        <ChevronRight size={20} className="text-slate-300 group-hover:text-indigo-400 shrink-0" />
      </div>
    );
  }

  return (
    <div 
      onClick={() => onClick(item)}
      className="group bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer relative overflow-hidden flex flex-col h-full"
    >
      <div className={`absolute top-0 right-0 px-2 py-1 rounded-bl-lg text-[10px] font-bold uppercase tracking-wider ${isHighFreq ? 'bg-indigo-100 text-indigo-700' : 'bg-teal-100 text-teal-700'}`}>
        {FREQ_LABELS[item.frequency] || item.frequency}
      </div>

      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
            {TYPE_LABELS[item.type] || item.type}
          </span>
          {item.pos && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium flex items-center gap-1 ${POS_COLORS[item.pos]}`}>
              <Tag size={8} />
              {POS_LABELS[item.pos]}
            </span>
          )}
        </div>
        <h3 className="text-2xl font-bold text-slate-800 mb-1 group-hover:text-indigo-600 transition-colors">
          {item.key}
        </h3>
        <p className="text-slate-600 font-medium mb-3">
          "{item.meaning}"
        </p>
        
        <div className="text-xs text-slate-500 leading-relaxed line-clamp-2 mb-3 h-8">
           <span className="font-semibold text-slate-400 mr-1">常見:</span>
           {item.commonWords}
        </div>
      </div>
      
      <div className="mt-2 flex justify-end">
        <div className="p-2 rounded-full bg-slate-50 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
          <ArrowRight size={18} />
        </div>
      </div>
    </div>
  );
};