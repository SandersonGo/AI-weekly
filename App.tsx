import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MOCK_ISSUES, CATEGORIZED_ITEMS } from './constants';
import { WeeklyItem, Issue } from './types';
import PaperCard from './components/cards/PaperCard';
import ProductCard from './components/cards/ProductCard';
import QuoteCard from './components/cards/QuoteCard';
import Modal from './components/Modal';
import { fetchTrendingItems } from './services/geminiService';
import { LayoutGrid, Hash, History, Menu, BookOpen, Rocket, Quote, RefreshCw, Loader2, Sparkles, Calendar, ArrowRight, ChevronRight } from 'lucide-react';

type MainTab = 'weekly' | 'archive' | 'tags';
type CategoryFilter = 'all' | 'paper' | 'product' | 'quote';

const ITEMS_PER_PAGE = 12;

// Mock Archive Data for Time Machine demonstration
// In a real app, this would come from a database API
const ARCHIVE_LIST = [
    { id: 'issue-42', number: 42, date: '2025-12-28', title: '推理模型的黎明', description: 'OpenAI o1 开启慢思考时代，DeepSeek 刷新开源上限，以及 Cursor 如何重新定义编程。' },
    { id: 'issue-41', number: 41, date: '2025-12-21', title: 'Agentic Workflow', description: 'Windsurf 与 Cursor 的竞争白热化，AI 编程进入新阶段；Anthropic 发布 Computer Use。' },
    { id: 'issue-40', number: 40, date: '2025-12-14', title: '多模态的胜利', description: 'Gemini 2.0 发布，实时语音与视频理解能力震惊全场；Pixtral 12B 重新定义小模型视觉能力。' },
    { id: 'issue-39', number: 39, date: '2025-12-07', title: '视频生成的突破', description: 'Sora 终于开放公测，好莱坞面临洗牌；Runway Gen-3 推出高级运镜控制。' },
    { id: 'issue-38', number: 38, date: '2025-11-30', title: 'Scaling Law 撞墙了吗？', description: '关于预训练收益递减的讨论引发行业深思；Ilya Sutskever 的新公司 SSI 首次披露进展。' },
    { id: 'issue-37', number: 37, date: '2025-11-23', title: '端侧 AI 的爆发', description: 'Apple Intelligence 正式推送，本地大模型成为手机标配；Mistral 发布最新的边缘侧模型。' },
];

const App: React.FC = () => {
  // Use a local state for the current display issue to support switching between mock archive items
  const [currentIssueInfo, setCurrentIssueInfo] = useState<Partial<Issue>>(MOCK_ISSUES[0]);
  
  const [selectedItem, setSelectedItem] = useState<WeeklyItem | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mainTab, setMainTab] = useState<MainTab>('weekly');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  
  // Data State
  const [fetchedItems, setFetchedItems] = useState<WeeklyItem[]>([]); 
  const [visibleItems, setVisibleItems] = useState<WeeklyItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Async Status
  const [isUpdating, setIsUpdating] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Helper to get combined and sorted data
  const getSourceData = useCallback(() => {
    let staticBase: WeeklyItem[] = [];
    switch(categoryFilter) {
        case 'paper': staticBase = CATEGORIZED_ITEMS.paper; break;
        case 'product': staticBase = CATEGORIZED_ITEMS.product; break;
        case 'quote': staticBase = CATEGORIZED_ITEMS.quote; break;
        default: staticBase = CATEGORIZED_ITEMS.all;
    }

    // Filter fetched items that match current category (or all)
    const relevantFetched = fetchedItems.filter(item => 
        categoryFilter === 'all' || item.type === categoryFilter
    );

    // Merge: Put relevant fetched items at the top
    const combined = [...relevantFetched, ...staticBase];

    // Sort by Date Descending (Newest First)
    return combined.sort((a, b) => {
        const dateA = new Date(a.date).getTime() || 0;
        const dateB = new Date(b.date).getTime() || 0;
        return dateB - dateA;
    });
  }, [categoryFilter, fetchedItems]);

  // Initialize data when filter or fetchedItems changes
  useEffect(() => {
    const sourceData = getSourceData();

    // Reset pagination
    setPage(1);
    const initialLoad = sourceData.slice(0, ITEMS_PER_PAGE);
    setVisibleItems(initialLoad);
    setHasMore(sourceData.length > ITEMS_PER_PAGE);
    
    // Only scroll to top if we are not loading more (i.e. category switch or refresh)
    if (!isLoadingMore) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [getSourceData]); 

  // Handle Load More (Infinite Scroll)
  const loadMoreItems = useCallback(() => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);

    // Simulate network delay for better UX
    setTimeout(() => {
        const sourceData = getSourceData();
        const nextPage = page + 1;
        const nextItems = sourceData.slice(0, nextPage * ITEMS_PER_PAGE);
        
        setVisibleItems(nextItems);
        setPage(nextPage);
        setHasMore(sourceData.length > nextItems.length);
        setIsLoadingMore(false);
    }, 800);
  }, [page, hasMore, isLoadingMore, getSourceData]);

  // Scroll Listener for Infinite Scroll
  useEffect(() => {
    // Only enable infinite scroll in weekly view
    if (mainTab !== 'weekly') return;

    const handleScroll = () => {
      if (window.innerHeight + document.documentElement.scrollTop >= document.documentElement.offsetHeight - 100) {
        loadMoreItems();
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loadMoreItems, mainTab]);

  // Handle Update Content (Gemini Search)
  const handleUpdateContent = async () => {
    setIsUpdating(true);
    try {
        const newItems = await fetchTrendingItems(categoryFilter);
        if (newItems.length > 0) {
            setFetchedItems(prev => {
                const existingTitles = new Set([...prev, ...getSourceData()].map(i => i.title));
                const uniqueNewItems = newItems.filter(i => !existingTitles.has(i.title));
                return [...uniqueNewItems, ...prev];
            });
            
            const count = newItems.length;
            alert(`已成功获取 ${count} 条关于 ${categoryFilter === 'all' ? '全行业' : categoryFilter} 的最新资讯！\n列表已按时间倒序排列。`);
        } else {
            alert("未发现新的重要更新，或 AI 服务繁忙。");
        }
    } catch (error) {
        console.error(error);
        alert("更新失败，请检查网络或 API Key");
    } finally {
        setIsUpdating(false);
    }
  };

  const handleIssueSelect = (archiveIssue: any) => {
      // Simulate loading a past issue
      // In a real app, this would fetch specific items for that issue ID
      // Here we just update the Header info and reset the view
      setCurrentIssueInfo(archiveIssue);
      setMainTab('weekly');
      setCategoryFilter('all');
      setFetchedItems([]); // Clear sorting/fetched for the "past" view simulation
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderCard = (item: WeeklyItem, index: number) => {
    // Bento Grid Spanning Logic
    let spanClass = "col-span-1 row-span-1";
    if (categoryFilter === 'all') {
         if (index === 0) spanClass = "col-span-1 md:col-span-2 row-span-1 md:row-span-2";
         if (index === 3) spanClass = "col-span-1 md:col-span-2";
    }

    const commonProps = {
      item,
      onClick: () => setSelectedItem(item)
    };

    return (
      <div key={item.id} className={`${spanClass} h-full animate-in fade-in duration-700 fill-mode-both`} style={{animationDelay: `${(index % 12) * 50}ms`}}>
        {item.type === 'paper' && <PaperCard {...commonProps} item={item} />}
        {item.type === 'product' && <ProductCard {...commonProps} item={item} />}
        {item.type === 'quote' && <QuoteCard {...commonProps} item={item} />}
      </div>
    );
  };

  const handleCategoryChange = (cat: CategoryFilter) => {
      setMainTab('weekly');
      setCategoryFilter(cat);
  }

  // Common Header Update Button
  const UpdateButton = () => (
    <button 
        onClick={handleUpdateContent}
        disabled={isUpdating}
        className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300 shadow-lg 
            ${isUpdating ? 'bg-slate-700 text-slate-400 cursor-not-allowed' : 'bg-white text-black hover:bg-slate-200 hover:scale-105 active:scale-95'}
        `}
    >
        {isUpdating ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} className="text-yellow-600" />}
        <span>{isUpdating ? '正在搜索全网...' : '获取本周最新'}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex bg-[#0F1115] text-slate-200 font-sans selection:bg-klein selection:text-white">
      
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0F1115] border-r border-slate-800 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 flex flex-col`}>
        <div className="p-6">
          <h1 className="text-2xl font-extrabold tracking-tighter text-white flex items-center">
             <span className="w-3 h-3 bg-klein rounded-full mr-2 animate-pulse"></span>
             AI Weekly
          </h1>
          <p className="text-xs text-slate-500 mt-1 tracking-widest uppercase">去伪存真 · 高信噪比</p>
        </div>

        <nav className="px-4 space-y-1 mb-8 flex-1 overflow-y-auto">
            <div className="mb-6">
                <button 
                    onClick={handleUpdateContent}
                    disabled={isUpdating}
                    className={`w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-xl mb-4 transition-all duration-300 ${isUpdating ? 'bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-gradient-to-r from-klein to-blue-600 hover:shadow-[0_0_20px_rgba(0,47,167,0.5)] text-white font-bold'}`}
                >
                    {isUpdating ? <Loader2 className="animate-spin" size={18} /> : <RefreshCw size={18} />}
                    <span>{isUpdating ? '正在获取...' : '更新全站内容'}</span>
                </button>

                <p className="px-4 text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-2">浏览</p>
                <button 
                    onClick={() => handleCategoryChange('all')}
                    className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-colors mb-1 ${mainTab === 'weekly' && categoryFilter === 'all' ? 'bg-slate-800 text-white font-bold' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                    <LayoutGrid size={18} />
                    <span>本周精选</span>
                </button>
            </div>

            <div className="mb-6">
                <p className="px-4 text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-2">分类</p>
                <button 
                    onClick={() => handleCategoryChange('paper')}
                    className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-colors mb-1 ${categoryFilter === 'paper' ? 'bg-emerald-950/30 text-emerald-400 font-bold border border-emerald-900/50' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                    <BookOpen size={18} />
                    <span>技术前沿</span>
                </button>
                <button 
                    onClick={() => handleCategoryChange('product')}
                    className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-colors mb-1 ${categoryFilter === 'product' ? 'bg-blue-950/30 text-blue-400 font-bold border border-blue-900/50' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                    <Rocket size={18} />
                    <span>商业产品</span>
                </button>
                <button 
                    onClick={() => handleCategoryChange('quote')}
                    className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-colors mb-1 ${categoryFilter === 'quote' ? 'bg-purple-950/30 text-purple-400 font-bold border border-purple-900/50' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                    <Quote size={18} />
                    <span>深度观点</span>
                </button>
            </div>
            
             <div>
                <p className="px-4 text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-2">工具</p>
                <button 
                    onClick={() => setMainTab('archive')}
                    className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-xl transition-colors mb-1 ${mainTab === 'archive' ? 'bg-slate-800 text-white font-bold' : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'}`}
                >
                    <History size={18} />
                    <span>时光机</span>
                </button>
            </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 relative">
        {/* Mobile Header */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-slate-800 bg-[#0F1115]/80 backdrop-blur sticky top-0 z-30">
            <h1 className="font-bold text-lg">AI Weekly</h1>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2">
                <Menu />
            </button>
        </div>

        <div className="max-w-7xl mx-auto p-4 md:p-8 lg:p-12 pb-32">
            
            {/* Header Area (Only show in weekly view) */}
            {mainTab === 'weekly' && (
                <header className="mb-12 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="flex items-center space-x-2 text-klein mb-2">
                        <span className="font-mono text-sm">#{currentIssueInfo.issueNumber}</span>
                        <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                        <span className="text-sm text-slate-400 font-medium uppercase tracking-wide">
                            {categoryFilter === 'all' ? currentIssueInfo.date : 'LIVE DATABASE'}
                        </span>
                    </div>
                    
                    {categoryFilter === 'all' && (
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                            <div>
                                <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
                                    {currentIssueInfo.title}
                                </h2>
                                <p className="text-lg text-slate-400 max-w-2xl leading-relaxed">
                                    {currentIssueInfo.description}
                                </p>
                            </div>
                            {/* Update button for 'All' view */}
                             <div className="hidden md:block">
                                 <UpdateButton />
                             </div>
                        </div>
                    )}
                    
                     {/* Category Headers with Update Button */}
                     {categoryFilter === 'paper' && (
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <h2 className="text-3xl font-extrabold text-emerald-400">技术前沿数据库</h2>
                            <UpdateButton />
                        </div>
                     )}
                     {categoryFilter === 'product' && (
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <h2 className="text-3xl font-extrabold text-blue-400">商业产品数据库</h2>
                             <UpdateButton />
                        </div>
                     )}
                     {categoryFilter === 'quote' && (
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <h2 className="text-3xl font-extrabold text-purple-400">深度观点数据库</h2>
                             <UpdateButton />
                        </div>
                     )}
                </header>
            )}

            {/* Content Area */}
            {mainTab === 'weekly' && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 auto-rows-[minmax(280px,auto)] gap-4 md:gap-6">
                        {visibleItems.map((item, idx) => renderCard(item, idx))}
                    </div>

                    {/* Infinite Scroll Loader */}
                    <div className="text-center py-12">
                        {isLoadingMore ? (
                             <div className="flex justify-center items-center space-x-2 text-slate-500">
                                <Loader2 className="animate-spin" />
                                <span>加载更多历史内容...</span>
                             </div>
                        ) : !hasMore ? (
                            <div className="text-slate-600 text-sm">
                                <p>已经到底啦 · Signal over Noise</p>
                            </div>
                        ) : (
                            <div className="h-10"></div> // Trigger area
                        )}
                    </div>
                </>
            )}
            
            {/* Archive / Time Machine View */}
            {mainTab === 'archive' && (
                 <div className="animate-in fade-in duration-500">
                    <header className="mb-12">
                         <div className="flex items-center space-x-2 text-klein mb-2">
                             <History size={16} />
                             <span className="text-sm font-medium uppercase tracking-wide">TIME MACHINE</span>
                         </div>
                         <h2 className="text-4xl font-extrabold text-white mb-6">历史归档</h2>
                         <p className="text-slate-400 max-w-xl">
                            回溯 AI 发展的每一个关键时刻。点击任意一期，穿越回那个激动人心的那一周。
                         </p>
                    </header>

                    <div className="relative border-l border-slate-800 ml-4 md:ml-6 space-y-12">
                        {ARCHIVE_LIST.map((archive, index) => (
                            <div key={archive.id} className="relative pl-8 md:pl-12 group">
                                {/* Timeline Dot */}
                                <div className="absolute left-[-5px] top-2 w-2.5 h-2.5 rounded-full bg-slate-600 ring-4 ring-[#0F1115] group-hover:bg-klein transition-colors"></div>
                                
                                <div 
                                    onClick={() => handleIssueSelect(archive)}
                                    className="bg-cardbg border border-slate-800 rounded-2xl p-6 md:p-8 cursor-pointer hover:border-slate-600 hover:translate-x-2 transition-all duration-300"
                                >
                                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                                        <div className="flex items-center space-x-3 mb-2 md:mb-0">
                                            <span className="text-2xl font-mono font-bold text-slate-200">#{archive.number}</span>
                                            <span className="px-2 py-0.5 text-xs bg-slate-800 text-slate-400 rounded border border-slate-700">{archive.date}</span>
                                        </div>
                                        <div className="flex items-center text-klein text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-[-10px] group-hover:translate-x-0">
                                            <span>Read Issue</span>
                                            <ArrowRight size={16} className="ml-1" />
                                        </div>
                                    </div>
                                    
                                    <h3 className="text-xl md:text-2xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                                        {archive.title}
                                    </h3>
                                    <p className="text-slate-400 leading-relaxed">
                                        {archive.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                        
                        {/* Old History Indicator */}
                        <div className="relative pl-8 md:pl-12 pt-4">
                             <div className="absolute left-[-5px] top-6 w-2.5 h-2.5 rounded-full bg-slate-800 ring-4 ring-[#0F1115]"></div>
                             <p className="text-slate-600 italic">2024年及以前的归档正在整理中...</p>
                        </div>
                    </div>
                </div>
            )}
            
            {mainTab === 'tags' && (
                 <div className="flex flex-col items-center justify-center h-96 text-slate-600">
                    <Hash size={48} className="mb-4 opacity-50" />
                    <p className="text-xl">标签墙即将上线...</p>
                </div>
            )}
        </div>
      </main>

      {/* Detail Modal */}
      {selectedItem && (
        <Modal 
            item={selectedItem} 
            onClose={() => setSelectedItem(null)} 
        />
      )}
    </div>
  );
};

export default App;