import React from 'react';
import { PaperItem } from '../../types';
import { BookOpen, Star, Github, ExternalLink } from 'lucide-react';

interface Props {
  item: PaperItem;
  onClick: () => void;
}

const PaperCard: React.FC<Props> = ({ item, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="group relative h-full flex flex-col justify-between p-6 bg-cardbg border border-slate-800 rounded-3xl hover:border-emerald-500/50 transition-all duration-300 cursor-pointer overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <BookOpen size={80} />
      </div>

      <div>
        <div className="flex items-center space-x-2 mb-3">
          <span className="px-2 py-1 text-xs font-bold text-emerald-400 bg-emerald-950/30 border border-emerald-900 rounded-md uppercase tracking-wider">
            技术前沿
          </span>
          <div className="flex text-yellow-500">
            {[...Array(item.stars)].map((_, i) => (
              <Star key={i} size={12} fill="currentColor" />
            ))}
          </div>
        </div>

        <h3 className="text-xl font-bold text-slate-100 mb-2 leading-tight group-hover:text-emerald-400 transition-colors">
          {item.title}
        </h3>
        
        <p className="text-sm text-slate-400 line-clamp-3 mb-4">
          <span className="font-semibold text-slate-300">核心创新: </span>
          {item.innovation}
        </p>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center z-10">
        <div className="flex -space-x-2 overflow-hidden">
             {/* Mock avatars for authors */}
            <div className="inline-block h-6 w-6 rounded-full ring-2 ring-cardbg bg-slate-600 flex items-center justify-center text-[8px]">{item.authors[0][0]}</div>
            {item.authors.length > 1 && (
                 <div className="inline-block h-6 w-6 rounded-full ring-2 ring-cardbg bg-slate-700 flex items-center justify-center text-[8px]">+{item.authors.length - 1}</div>
            )}
        </div>
        
        <div className="flex space-x-3">
          {item.githubUrl && (
            <a href={item.githubUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="text-slate-500 hover:text-white transition-colors">
              <Github size={18} />
            </a>
          )}
          {item.demoUrl && (
            <a href={item.demoUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="text-slate-500 hover:text-white transition-colors">
              <ExternalLink size={18} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaperCard;