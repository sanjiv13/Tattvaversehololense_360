import React, { useEffect, useRef, useState } from 'react';
import { LandmarkData } from '../types';
import { generateImage } from '../services/geminiService';
import { Loader2, Compass } from 'lucide-react';

interface Props {
  data: LandmarkData;
}

const StepOneView: React.FC<Props> = ({ data }) => {
  const [image, setImage] = useState<string | null>(data.mainImageUrl || null);
  const [loading, setLoading] = useState(!data.mainImageUrl);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchImage = async () => {
      if (data.mainImageUrl) return;
      try {
        // Request a 16:9 image but we will display it in a way that encourages scrolling/panning
        const img = await generateImage(data.mainImagePrompt + ", ultra wide angle, equirectangular projection style, high detail, 8k resolution, cinematic lighting", "16:9");
        if (isMounted) {
            setImage(img);
            // Cache it (in a real app, use a proper store)
            data.mainImageUrl = img; 
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchImage();
    return () => { isMounted = false; };
  }, [data]);

  // Auto-scroll effect to simulate movement
  useEffect(() => {
    if (!image || !scrollRef.current) return;
    const el = scrollRef.current;
    
    // Center initially
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;

  }, [image]);

  return (
    <div className="h-full w-full flex flex-col relative overflow-hidden bg-black animate-in fade-in duration-700">
      <div className="absolute top-8 left-8 z-20 pointer-events-none">
        <h2 className="text-4xl md:text-6xl font-bold text-white drop-shadow-lg serif tracking-wider opacity-90">{data.name}</h2>
        <p className="text-xl text-gray-300 mt-2 flex items-center gap-2">
          <Compass className="w-5 h-5" />
          {data.location}
        </p>
      </div>

      <div className="absolute bottom-12 right-12 z-20 pointer-events-none max-w-md text-right">
        <div className="bg-black/40 backdrop-blur-md p-6 rounded-lg border border-white/10">
           <h3 className="text-sm uppercase tracking-widest text-blue-400 mb-2 font-semibold">Step 1: The Perspective</h3>
           <p className="text-gray-200 leading-relaxed text-sm md:text-base">{data.description}</p>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center text-white/50">
          <Loader2 className="w-12 h-12 animate-spin mb-4" />
          <p className="uppercase tracking-widest text-sm">Generating 360 View...</p>
        </div>
      ) : (
        <div 
            ref={scrollRef}
            className="flex-1 w-full overflow-x-auto overflow-y-hidden no-scrollbar cursor-grab active:cursor-grabbing relative"
            style={{ perspective: '1000px' }}
        >
          {/* We simulate a 360 view by making the image much wider than the viewport and allowing pan */}
          {image && (
             <img 
                src={image} 
                alt="360 view" 
                className="h-full w-auto max-w-none object-cover min-w-[200%]"
                draggable={false}
             />
          )}
          
          {/* Overlay vignette */}
          <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black via-transparent to-black/60 opacity-80" />
        </div>
      )}
      
      {!loading && (
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/50 text-xs tracking-widest uppercase animate-pulse">
            Drag to pan view
          </div>
      )}
    </div>
  );
};

export default StepOneView;
