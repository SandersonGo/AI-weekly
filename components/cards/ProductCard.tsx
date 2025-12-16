import React from 'react';
import { ProductItem } from '../../types';
import { Rocket, ArrowUpRight } from 'lucide-react';

interface Props {
  item: ProductItem;
  onClick: () => void;
}

const ProductCard: React.FC<Props> = ({ item, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="group relative h-full flex flex-col p-0 bg-cardbg border border-slate-800 rounded-3xl hover:border-klein/50 transition-all duration-300 cursor-pointer overflow-hidden"
    >
      {/* Image Cover */}
      <div className="h-40 w-full overflow-hidden relative">
        <img 
          src={item.imageUrl} 
          alt={item.title} 
          className="w-full h-full object-cover opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cardbg to-transparent"></div>
        <div className="absolute top-4 left-4">
             <span className="px-2 py-1 text-xs font-bold text-blue-400 bg-blue-950/80 backdrop-blur-sm border border-blue-900 rounded-md uppercase tracking-wider">
                {item.productType}
            </span>
        </div>
      </div>

      <div className="p-6 pt-2 flex flex-col flex-grow justify-between">
        <div>
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-xl font-bold text-slate-100 group-hover:text-klein transition-colors">
              {item.title}
            </h3>
            <Rocket size={16} className="text-slate-500" />
          </div>
          
          <p className="text-sm font-medium text-slate-300 mb-2">{item.slogan}</p>
          
          <div className="flex flex-wrap gap-2 text-xs text-slate-500 mb-4">
            <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                {item.businessModel}
            </span>
            {item.funding && (
                <span className="px-2 py-0.5 rounded-full bg-slate-800 text-green-400 border border-slate-700">
                    {item.funding}
                </span>
            )}
          </div>
        </div>

        <button 
            className="w-full mt-2 py-2 px-4 rounded-xl bg-slate-800 hover:bg-klein text-slate-300 hover:text-white transition-colors flex items-center justify-center space-x-2 text-sm font-semibold"
            onClick={(e) => {
                e.stopPropagation();
                window.open(item.tryItUrl, '_blank');
            }}
        >
            <span>立即体验</span>
            <ArrowUpRight size={14} />
        </button>
      </div>
    </div>
  );
};

export default ProductCard;