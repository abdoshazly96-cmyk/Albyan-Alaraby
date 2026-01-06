
import React, { useRef } from 'react';
import { WordDetail } from '../types';
import { Volume2, Search, Bookmark } from 'lucide-react';
import { speakArabic } from '../services/geminiService';

interface VocabularyListProps {
  words: WordDetail[];
}

const VocabularyList: React.FC<VocabularyListProps> = ({ words }) => {
  const audioContextRef = useRef<AudioContext | null>(null);

  const playWord = async (text: string) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const buffer = await speakArabic(text, audioContextRef.current);
    if (buffer) {
      const source = audioContextRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContextRef.current.destination);
      source.start();
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <Bookmark className="text-indigo-600" />
            قَائِمَةُ كَلِمَاتِي
          </h1>
          <p className="text-slate-500 mt-2">تاريخ الكلمات التي قمت بالبحث عنها وتفاعلنا معها.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 text-slate-600 font-medium">
          إجمالي الكلمات: {words.length}
        </div>
      </div>

      {words.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border-2 border-dashed border-slate-200">
          <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search size={40} className="text-slate-300" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">لا توجد كلمات حتى الآن</h3>
          <p className="text-slate-500 max-w-md mx-auto">
            ابدأ بالقراءة واضغط على أي كلمة صعبة لتتم إضافتها هنا تلقائياً لمراجعتها لاحقاً.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {words.map((item, idx) => (
            <div 
              key={idx} 
              className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-2 h-full bg-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className="flex justify-between items-start mb-4">
                <button 
                  onClick={() => playWord(item.word)}
                  className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors"
                >
                  <Volume2 size={24} />
                </button>
                <div className="text-right">
                  <h3 className="text-3xl font-bold arabic-text text-indigo-900">{item.word}</h3>
                  <p className="text-indigo-600 font-semibold mt-1">{item.translation_en}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-slate-50 p-4 rounded-xl text-right">
                  <p className="text-xs text-slate-400 font-bold uppercase mb-2">التفسير</p>
                  <p className="arabic-text text-xl text-slate-700">{item.arabic_explanation}</p>
                </div>

                <div className="space-y-2 text-right">
                   <p className="text-xs text-emerald-600 font-bold uppercase">أمثلة إضافية</p>
                   {item.examples.map((ex, eIdx) => (
                     <div key={eIdx} className="flex items-center justify-end gap-2">
                       <p className="arabic-text text-lg text-slate-600 leading-relaxed">{ex.sentence_ar}</p>
                       <button onClick={() => playWord(ex.sentence_ar)} className="text-slate-300 hover:text-indigo-500 transition-colors">
                         <Volume2 size={14} />
                       </button>
                     </div>
                   ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VocabularyList;
