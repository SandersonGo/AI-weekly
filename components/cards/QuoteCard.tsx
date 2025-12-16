import React from 'react';
import { QuoteItem } from '../../types';
import { Quote, Twitter } from 'lucide-react';

interface Props {
  item: QuoteItem;
  onClick: () => void;
}

const QuoteCard: React.FC<Props> = ({ item, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="group relative h-full flex flex-col justify-between p-6 bg-gradient-to-br from-cardbg to-[#151515] border border-slate-800 rounded-3xl hover:border-purple-500/50 transition-all duration-300 cursor-pointer"
    >
      <Quote size={40} className="text-purple-900/40 absolute top-6 right-6" />

      <div className="relative z-10">
        <span className="px-2 py-1 text-xs font-bold text-purple-400 bg-purple-950/30 border border-purple-900 rounded-md uppercase tracking-wider mb-4 inline-block">
            深度观点
        </span>
        
        <blockquote className="text-lg md:text-xl font-medium text-slate-200 leading-relaxed mb-6 font-serif italic">
          "{item.quote}"
        </blockquote>
      </div>

      <div className="flex items-center space-x-3 pt-4 border-t border-slate-800/50">
        <img 
            src={item.authorAvatar} 
            alt={item.authorName} 
            className="w-10 h-10 rounded-full border border-slate-700 grayscale group-hover:grayscale-0 transition-all"
        />
        <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-100 truncate">{item.authorName}</p>
            <p className="text-xs text-slate-500 truncate">{item.authorRole}</p>
        </div>
        <a 
            href={item.sourceUrl} 
            target="_blank" 
            rel="noreferrer" 
            onClick={(e) => e.stopPropagation()}
            className="text-slate-600 hover:text-[#1DA1F2] transition-colors"
        >
            <Twitter size={18} />
        </a>
      </div>
    </div>
  );
};

export default QuoteCard;