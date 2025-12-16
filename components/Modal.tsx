import React, { useState, useEffect } from 'react';
import { WeeklyItem } from '../types';
import { X, Sparkles, Calendar, Tag, ExternalLink } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateSmartSummary } from '../services/geminiService';

interface Props {
  item: WeeklyItem | null;
  onClose: () => void;
}

const Modal: React.FC<Props> = ({ item, onClose }) => {
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Reset state when item changes
    setSummary(null);
    setLoading(false);
  }, [item]);

  // Handle ESC key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!item) return null;

  const handleSmartRead = async () => {
    setLoading(true);
    // Use the short content for summary generation context as it's concise
    const result = await generateSmartSummary(item.originalContent, item.type);
    setSummary(result);
    setLoading(false);
  };

  const getTypeLabel = (type: string) => {
    switch(type) {
        case 'paper': return '前沿论文';
        case 'product': return '商业产品';
        case 'quote': return '深度观点';
        default: return type;
    }
  }

  // Determine the primary link
  let primaryLink = '';
  let linkLabel = '';
  if (item.type === 'paper') { primaryLink = (item as any).githubUrl || (item as any).demoUrl; linkLabel = '查看项目'; }
  else if (item.type === 'product') { primaryLink = (item as any).tryItUrl; linkLabel = '访问官网'; }
  else if (item.type === 'quote') { primaryLink = (item as any).sourceUrl; linkLabel = '阅读原文'; }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Content */}
      <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#0F1115] border border-slate-700 rounded-3xl shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 flex justify-between items-center p-6 bg-[#0F1115]/95 backdrop-blur-xl border-b border-slate-800">
            <div className="flex gap-2 items-center">
                <span className={`px-3 py-1 text-xs font-bold rounded-full border uppercase tracking-wider
                    ${item.type === 'paper' ? 'text-emerald-400 bg-emerald-950/30 border-emerald-900' : ''}
                    ${item.type === 'product' ? 'text-blue-400 bg-blue-950/30 border-blue-900' : ''}
                    ${item.type === 'quote' ? 'text-purple-400 bg-purple-950/30 border-purple-900' : ''}
                `}>
                    {getTypeLabel(item.type)}
                </span>
                <span className="flex items-center text-slate-500 text-xs">
                    <Calendar size={12} className="mr-1" />
                    {item.date}
                </span>
            </div>
            <button 
                onClick={onClose}
                className="p-2 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
                <X size={20} />
            </button>
        </div>

        <div className="p-6 sm:p-8">
            {/* Title Section */}
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 leading-tight">
                {item.title}
            </h2>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-8">
                {item.tags.map(tag => (
                    <span key={tag} className="flex items-center text-xs text-slate-400 bg-slate-800/50 px-2 py-1 rounded hover:text-white cursor-pointer transition-colors border border-transparent hover:border-slate-600">
                        <Tag size={10} className="mr-1" />
                        {tag}
                    </span>
                ))}
            </div>

            {/* AI Summary Section */}
            <div className="mb-8 p-[1px] rounded-2xl bg-gradient-to-r from-blue-500/30 via-purple-500/30 to-emerald-500/30">
                <div className="bg-[#13161C] rounded-xl p-5">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-slate-200 flex items-center">
                            <Sparkles size={16} className="text-yellow-400 mr-2" />
                            AI 智能速读
                        </h3>
                        {!summary && !loading && (
                             <button 
                                onClick={handleSmartRead}
                                className="px-4 py-1.5 text-xs font-semibold bg-white text-black rounded-lg hover:bg-slate-200 transition-colors shadow-[0_0_15px_rgba(255,255,255,0.1)] active:scale-95 transform duration-100"
                            >
                                ✨ 提炼要点
                            </button>
                        )}
                    </div>

                    {loading && (
                        <div className="space-y-3 animate-pulse py-2">
                            <div className="h-2 bg-slate-700/50 rounded w-full"></div>
                            <div className="h-2 bg-slate-700/50 rounded w-5/6"></div>
                            <div className="h-2 bg-slate-700/50 rounded w-4/6"></div>
                        </div>
                    )}

                    {summary && (
                        <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed">
                            <ReactMarkdown>{summary}</ReactMarkdown>
                        </div>
                    )}

                     {!summary && !loading && (
                        <p className="text-xs text-slate-500 italic">
                            基于原始内容，使用 Gemini 2.5 快速生成结构化摘要（背景、方案、影响）。
                        </p>
                     )}
                </div>
            </div>

            {/* Main Content */}
            <div className="prose prose-invert prose-lg max-w-none text-slate-300">
                {/* Visual Header for Products */}
                {item.type === 'product' && (item as any).imageUrl && (
                    <div className="relative w-full h-64 md:h-80 rounded-2xl overflow-hidden mb-8 border border-slate-800 group">
                        <img 
                            src={(item as any).imageUrl} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                            alt="Product screenshot" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1115] to-transparent opacity-60"></div>
                        <div className="absolute bottom-4 left-4 right-4">
                             <p className="text-xl font-bold text-white mb-1">{(item as any).slogan}</p>
                        </div>
                    </div>
                )}
                
                {/* Quote Highlight */}
                {item.type === 'quote' && (
                    <blockquote className="border-l-4 border-purple-500 pl-6 py-2 my-8 italic text-2xl text-slate-100 bg-purple-900/10 rounded-r-xl">
                        "{(item as any).quote}"
                    </blockquote>
                )}
                
                {/* Paper Innovation Highlight */}
                 {item.type === 'paper' && (
                    <div className="bg-emerald-900/10 border border-emerald-900/30 p-6 rounded-xl mb-8">
                        <h4 className="text-emerald-400 font-bold m-0 mb-2 uppercase text-xs tracking-wider">核心创新 (Core Innovation)</h4>
                        <p className="m-0 text-slate-200 text-lg font-medium">{(item as any).innovation}</p>
                    </div>
                )}

                {/* Full Description / Original Content */}
                <div className="markdown-content text-slate-300 leading-relaxed space-y-4">
                    {/* Prefer fullDescription, fallback to originalContent with some styling */}
                    <ReactMarkdown>
                        {item.fullDescription || `**摘要：**\n\n${item.originalContent}\n\n*(暂无更详细的深度解析，请点击下方链接查看原文)*`}
                    </ReactMarkdown>
                </div>
            </div>
            
            <div className="mt-12 pt-8 border-t border-slate-800 flex justify-end items-center gap-4">
                <span className="text-xs text-slate-500 uppercase tracking-widest hidden sm:inline-block">Source Link</span>
                {primaryLink && (
                    <a 
                        href={primaryLink} 
                        target="_blank" 
                        rel="noreferrer" 
                        className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold transition-all transform hover:-translate-y-1 shadow-lg
                            ${item.type === 'product' ? 'bg-klein hover:bg-blue-600 text-white shadow-blue-900/20' : ''}
                            ${item.type === 'paper' ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/20' : ''}
                            ${item.type === 'quote' ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-900/20' : ''}
                        `}
                    >
                        <span>{linkLabel}</span>
                        <ExternalLink size={16} />
                    </a>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;