import React, { useState } from 'react';
import { AppStep, LandmarkData } from './types';
import { fetchLandmarkData } from './services/geminiService';
import Landing from './components/Landing';
import StepOneView from './components/StepOneView';
import StepTwoHistory from './components/StepTwoHistory';
import StepThreeMaterials from './components/StepThreeMaterials';
import { ChevronRight, ChevronLeft, Home } from 'lucide-react';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.LANDING);
  const [data, setData] = useState<LandmarkData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (query: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchLandmarkData(query);
      setData(result);
      setStep(AppStep.VIEW_360);
    } catch (err) {
      setError("Failed to find details for that landmark. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (step < AppStep.MATERIALS) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > AppStep.VIEW_360) setStep(step - 1);
  };

  const reset = () => {
    setData(null);
    setStep(AppStep.LANDING);
    setError(null);
  };

  return (
    <div className="w-full h-screen bg-black text-white overflow-hidden flex flex-col font-sans">
      
      {/* Error Toast */}
      {error && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-red-900/80 text-white px-6 py-3 rounded-lg border border-red-500/50 backdrop-blur-md">
            {error}
            <button onClick={() => setError(null)} className="ml-4 font-bold hover:text-red-200">✕</button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 relative">
        {step === AppStep.LANDING && (
            <Landing onSearch={handleSearch} loading={loading} />
        )}
        
        {step === AppStep.VIEW_360 && data && (
            <StepOneView data={data} />
        )}

        {step === AppStep.HISTORY && data && (
            <StepTwoHistory data={data} />
        )}

        {step === AppStep.MATERIALS && data && (
            <StepThreeMaterials data={data} />
        )}
      </main>

      {/* Navigation Footer (Only visible if not on Landing) */}
      {step !== AppStep.LANDING && (
        <footer className="h-20 border-t border-white/10 bg-black/80 backdrop-blur-md z-40 flex items-center justify-between px-6 md:px-12">
            <div className="flex items-center gap-4">
                <button 
                    onClick={reset}
                    className="p-3 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
                    title="Back to Home"
                >
                    <Home className="w-5 h-5" />
                </button>
                <div className="h-8 w-px bg-white/10 mx-2"></div>
                <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest text-gray-500">Currently Viewing</span>
                    <span className="font-bold serif text-white">{data?.name}</span>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <div className="hidden md:flex gap-2 mr-6">
                    {[1, 2, 3].map((s) => (
                        <div 
                            key={s} 
                            className={`w-2 h-2 rounded-full transition-all duration-300 ${step === s ? 'bg-blue-500 w-8' : 'bg-gray-700'}`}
                        />
                    ))}
                </div>

                <button 
                    onClick={prevStep}
                    disabled={step === AppStep.VIEW_360}
                    className="p-3 rounded-full border border-white/10 text-white hover:bg-white hover:text-black disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-white transition-all"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>
                
                <button 
                    onClick={nextStep}
                    disabled={step === AppStep.MATERIALS}
                    className="group flex items-center gap-2 pl-5 pr-3 py-2 rounded-full bg-white text-black hover:bg-blue-500 hover:text-white disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-black transition-all font-semibold"
                >
                    {step === AppStep.MATERIALS ? 'Finish' : 'Next Step'}
                    <div className="w-8 h-8 rounded-full bg-black/10 group-hover:bg-white/20 flex items-center justify-center">
                        <ChevronRight className="w-4 h-4" />
                    </div>
                </button>
            </div>
        </footer>
      )}
    </div>
  );
};

export default App;
