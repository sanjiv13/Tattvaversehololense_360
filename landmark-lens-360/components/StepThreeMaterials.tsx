import React, { useEffect, useState } from 'react';
import { LandmarkData } from '../types';
import { generateImage } from '../services/geminiService';
import { Loader2, Hammer } from 'lucide-react';

interface Props {
  data: LandmarkData;
}

const StepThreeMaterials: React.FC<Props> = ({ data }) => {
   const [texturesLoaded, setTexturesLoaded] = useState<Record<string, string>>({});

   useEffect(() => {
    let isMounted = true;
    const loadTextures = async () => {
      const materialsToLoad = data.materials.slice(0, 3);
      await Promise.all(materialsToLoad.map(async (mat) => {
        if (mat.imageUrl) {
            if (isMounted) setTexturesLoaded(prev => ({...prev, [mat.name]: mat.imageUrl!}));
            return;
        }
        try {
          const url = await generateImage(mat.imagePrompt + ", macro texture close up, detail shot, photorealistic, 4k", "1:1");
          mat.imageUrl = url;
          if (isMounted) {
            setTexturesLoaded(prev => ({ ...prev, [mat.name]: url }));
          }
        } catch (e) {
          console.error(e);
        }
      }));
    };
    loadTextures();
    return () => { isMounted = false; };
   }, [data]);

  return (
    <div className="h-full w-full relative bg-black flex flex-col items-center justify-center animate-in zoom-in-95 duration-700">
      
      {/* Background Slogan */}
      <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none select-none overflow-hidden">
        <h1 className="text-[10vw] font-bold text-white text-center leading-none uppercase serif whitespace-nowrap">
            {data.name}
        </h1>
      </div>

      <div className="max-w-6xl w-full p-8 z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        
        {/* Left: Slogan & Intro */}
        <div className="space-y-8">
            <h3 className="text-sm uppercase tracking-widest text-amber-500 font-semibold mb-2">Step 3: The Essence</h3>
            <blockquote className="text-4xl md:text-6xl font-serif text-white leading-tight">
                "{data.slogan}"
            </blockquote>
            <p className="text-gray-400 text-lg max-w-lg">
                Built to last through ages, composed of the finest materials.
            </p>
        </div>

        {/* Right: Materials Grid */}
        <div className="space-y-6">
            <div className="flex items-center gap-3 mb-6">
                <Hammer className="w-6 h-6 text-amber-500" />
                <h3 className="text-2xl font-bold serif">Construction & Materials</h3>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {data.materials.slice(0, 3).map((material, idx) => (
                    <div key={idx} className="group relative aspect-square bg-neutral-900 rounded-lg overflow-hidden border border-white/10 hover:border-amber-500/50 transition-all">
                        {texturesLoaded[material.name] ? (
                            <img 
                                src={texturesLoaded[material.name]} 
                                alt={material.name} 
                                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-125"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <Loader2 className="w-8 h-8 animate-spin text-white/20" />
                            </div>
                        )}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                            <div>
                                <p className="text-white font-bold text-sm">{material.name}</p>
                                <p className="text-gray-300 text-xs mt-1 line-clamp-2">{material.description}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>

      </div>
    </div>
  );
};

export default StepThreeMaterials;
