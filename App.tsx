
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, WordDetail, QuizQuestion } from './types';
import Reader from './components/Reader';
import VocabularyList from './components/VocabularyList';
import Quiz from './components/Quiz';
import Flashcards from './components/Flashcards';
import { BookOpen, Bookmark, GraduationCap, Play, RotateCcw } from 'lucide-react';

const DEFAULT_TEXT = "اللُّغَةُ الْعَرَبِيَّةُ هِيَ وَاحِدَةٌ مِنْ أَكْثَرِ اللُّغَاتِ انْتِشَاراً فِي الْعَالَمِ. تَمْتَازُ بِجَمَالِ بَيَانِهَا وَدِقَّةِ مَعَانِيهَا. يُسَمِّيهَا الْعَرَبُ 'لُغَةَ الضَّادِ' لِأَنَّهَا الْوَحِيدَةُ الَّتِي تَحْتَوِي عَلَى هَذَا الْحَرْفِ. لِلْعَرَبِيَّةِ أَهَمِّيَّةٌ دِينِيَّةٌ وَتَارِيخِيَّةٌ كَبِيرَةٌ، فَهِيَ لُغَةُ الْقُرْآنِ الْكَرِيمِ.";

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.Reader);
  const [text, setText] = useState(DEFAULT_TEXT);
  const [myWords, setMyWords] = useState<WordDetail[]>([]);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  
  const handleSaveWord = useCallback((detail: WordDetail) => {
    setMyWords(prev => {
      if (prev.find(w => w.word === detail.word)) return prev;
      return [detail, ...prev];
    });
  }, []);

  const handleUpdateQuiz = useCallback((questions: QuizQuestion[]) => {
    setQuizQuestions(questions);
  }, []);

  const handleTextChange = (newText: string) => {
    setText(newText);
    setQuizQuestions([]); // Reset quiz when text changes
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navigation Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-700 font-bold text-xl">
            <BookOpen size={28} />
            <span className="hidden sm:inline">الْفَصِيحُ</span>
          </div>
          
          <nav className="flex bg-slate-100 p-1 rounded-lg">
            <button
              onClick={() => setCurrentView(View.Reader)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                currentView === View.Reader ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              <BookOpen size={18} />
              القراءة
            </button>
            <button
              onClick={() => setCurrentView(View.Vocabulary)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                currentView === View.Vocabulary ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              <Bookmark size={18} />
              كلماتي
            </button>
            <button
              onClick={() => setCurrentView(View.Quiz)}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                currentView === View.Quiz ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              <GraduationCap size={18} />
              الاختبار
            </button>
          </nav>

          <div className="flex items-center gap-2">
             {/* Stats or Theme toggle could go here */}
             <div className="text-xs text-slate-400 font-medium px-2 py-1 rounded border border-slate-200 uppercase tracking-widest">
               Intermediate+
             </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-8">
        {currentView === View.Reader && (
          <Reader 
            text={text} 
            onTextChange={handleTextChange} 
            onSaveWord={handleSaveWord}
            onQuizGenerated={handleUpdateQuiz}
          />
        )}
        {currentView === View.Vocabulary && (
          <VocabularyList words={myWords} />
        )}
        {currentView === View.Quiz && (
          <Quiz questions={quizQuestions} text={text} onQuizGenerated={handleUpdateQuiz} />
        )}
        {currentView === View.Flashcards && (
          <Flashcards words={myWords} />
        )}
      </main>

      {/* Quick Access Footer for Mobile */}
      {currentView === View.Vocabulary && myWords.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
           <button 
             onClick={() => setCurrentView(View.Flashcards)}
             className="bg-indigo-600 text-white px-6 py-3 rounded-full shadow-xl hover:bg-indigo-700 transition-all flex items-center gap-2 font-bold"
           >
             <RotateCcw size={20} />
             مراجعة البطاقات
           </button>
        </div>
      )}
    </div>
  );
};

export default App;
