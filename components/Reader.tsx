
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, Square, Languages, Search, Volume2, Loader2, Sparkles, X, RotateCcw } from 'lucide-react';
import { speakArabic, analyzeWord } from '../services/geminiService';
import { WordDetail, QuizQuestion } from '../types';

interface ReaderProps {
  text: string;
  onTextChange: (t: string) => void;
  onSaveWord: (w: WordDetail) => void;
  onQuizGenerated: (q: QuizQuestion[]) => void;
}

const Reader: React.FC<ReaderProps> = ({ text, onTextChange, onSaveWord, onQuizGenerated }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number | null>(null);
  const [isLoadingTTS, setIsLoadingTTS] = useState(false);
  const [selectedWord, setSelectedWord] = useState<WordDetail | null>(null);
  const [isAnalyzingWord, setIsAnalyzingWord] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const currentSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const sentencesRef = useRef<string[]>([]);
  // Use a ref to track the current sentence index for gapless resume
  const nextSentenceIndexRef = useRef<number>(0);

  useEffect(() => {
    // Improved splitting to handle Arabic punctuation better
    sentencesRef.current = text.split(/([.!?؟])\s+/).reduce((acc, current, idx, arr) => {
        if (idx % 2 === 0) {
            const nextPunc = arr[idx + 1] || '';
            const combined = (current + nextPunc).trim();
            if (combined) acc.push(combined);
        }
        return acc;
    }, [] as string[]);
  }, [text]);

  const stopAudioInternal = useCallback(() => {
    if (currentSourceRef.current) {
      currentSourceRef.current.onended = null;
      currentSourceRef.current.stop();
      currentSourceRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const playSentence = async (index: number) => {
    if (index >= sentencesRef.current.length) {
      stopAudioInternal();
      setActiveSentenceIndex(null);
      nextSentenceIndexRef.current = 0;
      return;
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    setIsLoadingTTS(true);
    setActiveSentenceIndex(index);
    nextSentenceIndexRef.current = index;

    const buffer = await speakArabic(sentencesRef.current[index], audioContextRef.current);
    setIsLoadingTTS(false);

    // If user paused while fetching, don't start
    if (buffer && audioContextRef.current && nextSentenceIndexRef.current === index) {
      const source = audioContextRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContextRef.current.destination);
      
      source.onended = () => {
        const nextIndex = index + 1;
        nextSentenceIndexRef.current = nextIndex;
        // Check if we should still play
        if (nextIndex < sentencesRef.current.length) {
            playSentence(nextIndex);
        } else {
            setIsPlaying(false);
            setActiveSentenceIndex(null);
            nextSentenceIndexRef.current = 0;
        }
      };
      
      currentSourceRef.current = source;
      source.start();
      setIsPlaying(true);
    }
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      stopAudioInternal();
    } else {
      setIsPlaying(true);
      playSentence(nextSentenceIndexRef.current);
    }
  };

  const handleReset = () => {
    stopAudioInternal();
    nextSentenceIndexRef.current = 0;
    setActiveSentenceIndex(null);
  };

  const handleFullStop = () => {
    stopAudioInternal();
    setActiveSentenceIndex(null);
    nextSentenceIndexRef.current = 0;
  };

  const handleWordClick = async (word: string) => {
    const cleanWord = word.replace(/[.,!?;:()"'«»]/g, "").trim();
    if (!cleanWord) return;

    setIsAnalyzingWord(true);
    
    // Play the word audio
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    speakArabic(cleanWord, audioContextRef.current).then(buffer => {
      if (buffer && audioContextRef.current) {
        const source = audioContextRef.current.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContextRef.current.destination);
        source.start();
      }
    });

    const detail = await analyzeWord(cleanWord);
    if (detail) {
      setSelectedWord(detail);
      onSaveWord(detail);
    }
    setIsAnalyzingWord(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Reader Panel */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 min-h-[400px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="text-indigo-500" size={20} />
              النَّصُّ التَّفاعُلِيُّ
            </h2>
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  if (isEditing) handleFullStop();
                  setIsEditing(!isEditing);
                }}
                className="text-slate-500 hover:text-indigo-600 text-sm font-medium px-4 py-1.5 rounded-lg border border-slate-200 transition-colors"
              >
                {isEditing ? 'حفظ النص' : 'تعديل النص'}
              </button>
            </div>
          </div>

          <div className="flex-1 relative">
            {isEditing ? (
              <textarea
                value={text}
                onChange={(e) => onTextChange(e.target.value)}
                placeholder="أدخل النص العربي هنا..."
                className="w-full h-full p-6 rounded-xl border border-indigo-100 bg-slate-50 text-right arabic-text text-2xl leading-relaxed focus:ring-2 focus:ring-indigo-500 outline-none min-h-[300px]"
                dir="rtl"
              />
            ) : (
              <div 
                className="arabic-text text-3xl md:text-4xl leading-[2.6] text-right p-4 select-none"
                dir="rtl"
              >
                {sentencesRef.current.map((sentence, sIdx) => (
                  <span 
                    key={sIdx}
                    className={`transition-all duration-500 rounded-lg px-2 py-1 mx-1 inline-block ${
                      activeSentenceIndex === sIdx 
                        ? 'bg-yellow-100 text-slate-900 ring-4 ring-yellow-50 shadow-sm' 
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    {sentence.split(/\s+/).map((word, wIdx) => (
                      <span
                        key={wIdx}
                        onClick={() => handleWordClick(word)}
                        className={`inline-block mx-0.5 hover:text-indigo-600 hover:scale-105 cursor-pointer transition-all rounded px-0.5 ${
                          activeSentenceIndex === sIdx ? 'font-medium' : ''
                        }`}
                      >
                        {word}
                      </span>
                    ))}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="mt-8 flex items-center justify-center gap-6 bg-slate-50 p-5 rounded-2xl border border-slate-100">
             <button 
              onClick={handleReset}
              className="p-3 text-slate-400 hover:text-indigo-600 transition-all hover:bg-white rounded-full"
              title="البدء من الأول"
             >
               <RotateCcw size={28} />
             </button>
             
             <button 
              onClick={handlePlayPause}
              disabled={isLoadingTTS}
              className={`w-16 h-16 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-90 hover:shadow-indigo-200 ${
                isPlaying ? 'bg-amber-500 text-white' : 'bg-indigo-600 text-white'
              }`}
             >
               {isLoadingTTS ? (
                 <Loader2 className="animate-spin" size={32} />
               ) : isPlaying ? (
                 <Pause size={32} />
               ) : (
                 <Play size={32} className="translate-x-[-2px]" />
               )}
             </button>

             <button 
              onClick={handleFullStop}
              className="p-3 text-slate-400 hover:text-red-500 transition-all hover:bg-white rounded-full"
              title="توقف تام"
             >
               <Square size={28} />
             </button>
          </div>
        </div>
      </div>

      {/* Info Sidebar */}
      <div className="space-y-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden sticky top-24">
           <div className="bg-indigo-600 p-4 text-white flex justify-between items-center">
             <div className="flex items-center gap-2">
               <Search size={18} />
               <span className="font-bold">قَامُوسُ السِّياقِ</span>
             </div>
             {selectedWord && (
               <button onClick={() => setSelectedWord(null)} className="hover:bg-white/20 p-1 rounded transition-colors">
                 <X size={18} />
               </button>
             )}
           </div>
           
           <div className="p-6">
             {isAnalyzingWord ? (
               <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                 <Loader2 className="animate-spin mb-4 text-indigo-500" size={32} />
                 <p className="text-sm font-medium">جاري تحليل الكلمة في سياقها...</p>
               </div>
             ) : selectedWord ? (
               <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
                 <div>
                   <div className="flex items-center justify-between mb-3">
                     <span className="text-4xl font-bold arabic-text text-indigo-900 leading-tight">{selectedWord.word}</span>
                     <button 
                       onClick={() => {
                          if (!audioContextRef.current) audioContextRef.current = new AudioContext();
                          speakArabic(selectedWord.word, audioContextRef.current).then(b => {
                            if (b) {
                              const s = audioContextRef.current!.createBufferSource();
                              s.buffer = b;
                              s.connect(audioContextRef.current!.destination);
                              s.start();
                            }
                          })
                       }}
                       className="p-3 bg-indigo-50 text-indigo-600 rounded-full hover:bg-indigo-100 transition-all shadow-sm"
                     >
                       <Volume2 size={24} />
                     </button>
                   </div>
                   <div className="flex flex-col gap-1">
                     <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">English Translation</p>
                     <p className="text-xl text-slate-800 font-bold border-l-4 border-indigo-200 pl-3">{selectedWord.translation_en}</p>
                   </div>
                 </div>

                 <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                   <p className="text-[10px] text-indigo-500 uppercase tracking-widest font-black mb-2">تفسير مبسط</p>
                   <p className="text-right arabic-text text-2xl leading-relaxed text-slate-700">{selectedWord.arabic_explanation}</p>
                 </div>

                 <div className="space-y-4">
                    <p className="text-[10px] text-emerald-600 uppercase tracking-widest font-black">أمثلة تطبيقية</p>
                    {selectedWord.examples.map((ex, i) => (
                      <div key={i} className="flex flex-col gap-1 text-right bg-emerald-50/30 p-3 rounded-xl border border-emerald-50">
                        <div className="flex items-start justify-end gap-3">
                          <p className="arabic-text text-xl text-slate-700 leading-relaxed flex-1">{ex.sentence_ar}</p>
                          <button 
                             onClick={() => {
                                if (!audioContextRef.current) audioContextRef.current = new AudioContext();
                                speakArabic(ex.sentence_ar, audioContextRef.current).then(b => {
                                  if (b) {
                                    const s = audioContextRef.current!.createBufferSource();
                                    s.buffer = b;
                                    s.connect(audioContextRef.current!.destination);
                                    s.start();
                                  }
                                })
                             }}
                             className="text-slate-400 hover:text-emerald-600 transition-colors mt-1"
                           >
                            <Volume2 size={18} />
                          </button>
                        </div>
                      </div>
                    ))}
                 </div>
               </div>
             ) : (
               <div className="text-center py-16 px-6 border-2 border-dashed border-slate-100 rounded-3xl">
                 <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                   <Languages className="text-slate-300" size={40} />
                 </div>
                 <p className="text-slate-400 text-sm leading-relaxed">
                   اضغط على أي كلمة في النص لعرض ترجمتها، شرحها، وأمثلة منطوقة عليها.
                 </p>
               </div>
             )}
           </div>
        </div>
      </div>
    </div>
  );
};

export default Reader;
