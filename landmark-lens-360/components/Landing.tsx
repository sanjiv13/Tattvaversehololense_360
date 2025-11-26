import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';

interface Props {
  onSearch: (query: string) => void;
  loading: boolean;
}

const Landing: React.FC<Props> = ({ onSearch, loading }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) onSearch(query);
  };

  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-black relative overflow-hidden">
       {/* Ambient Background */}
       <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-900/20 rounded-full blur-[120px] pointer-events-none" />
       
       <div className="z-10 text-center max-w-xl px-6">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 serif tracking-tight">Landmark Lens</h1>
          <p className="text-gray-400 text-lg mb-10 font-light">
            Experience history in three dimensions. Enter a monument name to begin the immersive journey.
          </p>

          <form onSubmit={handleSubmit} className="relative w-full max-w-md mx-auto">
             <input 
                type="text" 
                placeholder="e.g. Taj Mahal, Colosseum, Eiffel Tower..." 
                className="w-full bg-neutral-900/80 border border-white/20 text-white px-6 py-4 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all placeholder:text-neutral-600 text-lg"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={loading}
             />
             <button 
                type="submit"
                disabled={loading || !query.trim()}
                className="absolute right-2 top-2 bottom-2 bg-white text-black px-6 rounded-full font-medium hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[60px]"
             >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
             </button>
          </form>

          {loading && (
             <div className="mt-8 text-sm text-gray-500 animate-pulse uppercase tracking-widest">
                Consulting the archives...
             </div>
          )}
       </div>
    </div>
  );
};

export default Landing;
