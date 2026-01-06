
import React, { useState } from 'react';
import { WordDetail } from '../types';
import { Volume2, ChevronLeft, ChevronRight, Rotate3d, HelpCircle } from 'lucide-react';

interface FlashcardsProps {
  words: WordDetail[];
}

const Flashcards: React.FC<FlashcardsProps> = ({ words }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  if (words.length === 0) return null;

  const currentWord = words[currentIndex];

  const nextCard = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % words.length);
  };

  const prevCard = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + words.length) % words.length);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-8 animate-in fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Rotate3d className="text-indigo-600" />
          مراجعة الكلمات (Flashcards)
        </h2>
        <span className="bg-slate-100 px-3 py-1 rounded-full text-sm font-bold text-slate-500">
          {currentIndex + 1} / {words.length}
        </span>
      </div>

      <div 
        className="relative perspective-1000 h-[400px] w-full cursor-pointer group"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className={`relative w-full h-full transition-transform duration-700 preserve-3d shadow-xl rounded-3xl ${isFlipped ? 'rotate-y-180' : ''}`}>
          
          {/* Front side */}
          <div className="absolute inset-0 backface-hidden bg-white rounded-3xl border-2 border-indigo-50 flex flex-col items-center justify-center p-12 text-center overflow-hidden">
            <div className="absolute top-6 right-6 text-slate-200">
              <HelpCircle size={48} />
            </div>
            <h3 className="arabic-text text-7xl font-bold text-indigo-900 mb-6 drop-shadow-sm">{currentWord.word}</h3>
            <p className="text-slate-400 font-medium">انقر لقلب البطاقة ومعرفة المعنى</p>
          </div>

          {/* Back side */}
          <div className="absolute inset-0 backface-hidden bg-indigo-600 rounded-3xl p-12 flex flex-col items-center justify-center text-center rotate-y-180 text-white overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-black/10 to-transparent" />
             <h4 className="text-4xl font-bold mb-4">{currentWord.translation_en}</h4>
             <div className="w-16 h-1 bg-white/30 mb-8 rounded-full" />
             <p className="arabic-text text-2xl leading-relaxed max-w-md opacity-90">{currentWord.arabic_explanation}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-8">
        <button 
          onClick={prevCard}
          className="w-16 h-16 rounded-full bg-white shadow-md border border-slate-100 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all active:scale-90"
        >
          <ChevronRight size={32} />
        </button>

        <button 
          onClick={() => setIsFlipped(!isFlipped)}
          className="px-8 py-3 rounded-2xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-all flex items-center gap-2"
        >
          <Rotate3d size={20} />
          {isFlipped ? 'إظهار الكلمة' : 'إظهار المعنى'}
        </button>

        <button 
          onClick={nextCard}
          className="w-16 h-16 rounded-full bg-white shadow-md border border-slate-100 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-all active:scale-90"
        >
          <ChevronLeft size={32} />
        </button>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}} />
    </div>
  );
};

export default Flashcards;
