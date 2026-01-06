
export interface WordDetail {
  word: string;
  translation_en: string;
  arabic_explanation: string;
  examples: {
    sentence_ar: string;
  }[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface AppState {
  currentText: string;
  vocabulary: WordDetail[];
  quiz: QuizQuestion[];
  isReading: boolean;
  activeSentenceIndex: number | null;
}

export enum View {
  Reader = 'reader',
  Vocabulary = 'vocabulary',
  Quiz = 'quiz',
  Flashcards = 'flashcards'
}
