
import React, { useState, useEffect } from 'react';
import { QuizQuestion } from '../types';
import { generateQuiz } from '../services/geminiService';
import { Loader2, CheckCircle, XCircle, BrainCircuit, RefreshCw, Trophy } from 'lucide-react';

interface QuizProps {
  text: string;
  questions: QuizQuestion[];
  onQuizGenerated: (q: QuizQuestion[]) => void;
}

const Quiz: React.FC<QuizProps> = ({ text, questions, onQuizGenerated }) => {
  const [loading, setLoading] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const startQuiz = async () => {
    setLoading(true);
    const q = await generateQuiz(text);
    onQuizGenerated(q);
    setLoading(false);
    resetQuiz();
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setShowFeedback(false);
    setScore(0);
    setQuizFinished(false);
  };

  const handleOptionClick = (idx: number) => {
    if (showFeedback) return;
    setSelectedOption(idx);
    setShowFeedback(true);
    
    if (idx === questions[currentQuestionIndex].correctIndex) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowFeedback(false);
    } else {
      setQuizFinished(true);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <Loader2 className="animate-spin text-indigo-600 mb-4" size={48} />
        <p className="text-lg font-medium">جاري إنشاء أسئلة الاختبار بناءً على النص...</p>
        <p className="text-sm">قد يستغرق ذلك بضع ثوانٍ</p>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100">
        <div className="bg-indigo-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8">
          <BrainCircuit size={48} className="text-indigo-600" />
        </div>
        <h2 className="text-3xl font-bold text-slate-800 mb-4">اختبار الفهم والاستيعاب</h2>
        <p className="text-slate-500 mb-8 max-w-lg mx-auto leading-relaxed">
          هذا الاختبار يتكون من 15 سؤالاً يتم إنشاؤها خصيصاً لهذا النص لقياس مدى فهمك للمحتوى والمفردات.
        </p>
        <button 
          onClick={startQuiz}
          className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-200 active:scale-95"
        >
          بدء الاختبار الآن
        </button>
      </div>
    );
  }

  if (quizFinished) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100">
        <div className="mb-8">
           <Trophy className="mx-auto text-amber-500" size={80} />
        </div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">اكتمل الاختبار!</h2>
        <p className="text-slate-500 mb-8">لقد قمت بعمل رائع في إنهاء هذا التدريب.</p>
        
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-slate-50 p-6 rounded-2xl">
            <p className="text-slate-400 text-sm font-bold uppercase">النتيجة النهائية</p>
            <p className="text-4xl font-black text-indigo-600">{score} / {questions.length}</p>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl">
            <p className="text-slate-400 text-sm font-bold uppercase">النسبة المئوية</p>
            <p className="text-4xl font-black text-emerald-600">{percentage}%</p>
          </div>
        </div>

        <button 
          onClick={startQuiz}
          className="flex items-center justify-center gap-2 w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all mb-4"
        >
          <RefreshCw size={20} />
          إعادة المحاولة بأسئلة جديدة
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in slide-in-from-right-4 duration-500">
      {/* Progress */}
      <div className="flex justify-between items-center bg-white px-6 py-4 rounded-2xl shadow-sm border border-slate-100">
        <span className="text-slate-400 font-bold">السؤال {currentQuestionIndex + 1} من {questions.length}</span>
        <div className="flex-1 mx-8 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-500 transition-all duration-500"
            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
        <span className="text-indigo-600 font-black">{score} نقاط</span>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 min-h-[400px] flex flex-col">
        <h3 className="text-2xl font-bold text-slate-800 text-right arabic-text leading-relaxed mb-8">
          {currentQuestion.question}
        </h3>

        <div className="space-y-4 flex-1">
          {currentQuestion.options.map((option, idx) => {
            let stateClass = "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50";
            if (showFeedback) {
              if (idx === currentQuestion.correctIndex) {
                stateClass = "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200";
              } else if (idx === selectedOption) {
                stateClass = "border-red-500 bg-red-50 ring-2 ring-red-200";
              } else {
                stateClass = "border-slate-100 opacity-50";
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleOptionClick(idx)}
                disabled={showFeedback}
                className={`w-full text-right p-5 rounded-2xl border-2 transition-all flex items-center justify-between group ${stateClass}`}
              >
                <div className="flex items-center gap-3">
                   {showFeedback && idx === currentQuestion.correctIndex && <CheckCircle className="text-emerald-500" />}
                   {showFeedback && idx === selectedOption && idx !== currentQuestion.correctIndex && <XCircle className="text-red-500" />}
                </div>
                <span className="arabic-text text-xl text-slate-700">{option}</span>
              </button>
            );
          })}
        </div>

        {showFeedback && (
          <div className="mt-8 animate-in fade-in slide-in-from-bottom-2">
            <button 
              onClick={handleNext}
              className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 shadow-lg shadow-indigo-100"
            >
              {currentQuestionIndex === questions.length - 1 ? 'إنهاء الاختبار' : 'السؤال التالي'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Quiz;
