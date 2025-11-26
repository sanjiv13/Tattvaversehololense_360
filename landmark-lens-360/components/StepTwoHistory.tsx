import React, { useEffect, useState } from 'react';
import { LandmarkData, Artifact } from '../types';
import { generateImage } from '../services/geminiService';
import { Loader2, Info } from 'lucide-react';

interface Props {
  data: LandmarkData;
}

const StepTwoHistory: React.FC<Props> = ({ data }) => {
  // We trigger image generation for artifacts on mount if not already present
  const [imagesLoaded, setImagesLoaded] = useState<Record<string, string>>({});

  useEffect(() => {
    let isMounted = true;
    
    const loadArtifactImages = async () => {
      // Limit to first 3 to save generation time/tokens for demo
      const artifactsToLoad = data.artifacts.slice(0, 3);
      
      await Promise.all(artifactsToLoad.map(async (art) => {
        if (art.imageUrl) {
           if (isMounted) setImagesLoaded(prev => ({...prev, [art.name]: art.imageUrl!}));
           return;
        }
        try {
          const url = await generateImage(art.imagePrompt + ", museum photography, black background, dramatic lighting", "1:1");
          art.imageUrl = url; // Cache
          if (isMounted) {
            setImagesLoaded(prev => ({ ...prev, [art.name]: url }));
          }
        } catch (e) {
          console.error(`Failed to load image for ${art.name}`, e);
        }
      }));
    };

    loadArtifactImages();
    return () => { isMounted = false; };
  }, [data]);

  return (
    <div className="h-full w-full flex flex-col md:flex-row bg-black text-white relative animate-in slide-in-from-right duration-700">
      {/* Left Panel: Text */}
      <div className="w-full md:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center overflow-y-auto border-r border-white/10 relative">
         <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-600"></div>
         
         <div className="mb-8">
            <h3 className="text-sm uppercase tracking-widest text-purple-400 mb-2 font-semibold">Step 2: The Legacy</h3>
            <h2 className="text-4xl md:text-5xl font-bold serif mb-6">History & Artifacts</h2>
            <div className="prose prose-invert prose-lg text-gray-300 leading-relaxed font-light">
                {data.history.split('\n').map((para, i) => (
                    <p key={i} className="mb-4">{para}</p>
                ))}
            </div>
         </div>
      </div>

      {/* Right Panel: Artifacts Grid */}
      <div className="w-full md:w-1/2 bg-neutral-900/50 p-6 overflow-y-auto">
        <h3 className="text-xl serif font-bold mb-6 flex items-center gap-2">
            <Info className="w-5 h-5 text-purple-400" />
            Key Artifacts
        </h3>
        
        <div className="grid grid-cols-1 gap-6">
            {data.artifacts.slice(0, 3).map((artifact, idx) => (
                <div key={idx} className="bg-black border border-white/10 rounded-xl overflow-hidden flex flex-col sm:flex-row group hover:border-purple-500/50 transition-colors">
                    <div className="w-full sm:w-48 h-48 sm:h-auto relative bg-neutral-800 flex-shrink-0">
                        {imagesLoaded[artifact.name] ? (
                            <img 
                                src={imagesLoaded[artifact.name]} 
                                alt={artifact.name} 
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center">
                                <Loader2 className="w-6 h-6 animate-spin text-white/30" />
                            </div>
                        )}
                    </div>
                    <div className="p-6 flex flex-col justify-center">
                        <h4 className="text-lg font-bold text-white mb-2">{artifact.name}</h4>
                        <p className="text-sm text-gray-400 leading-relaxed">{artifact.description}</p>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default StepTwoHistory;
