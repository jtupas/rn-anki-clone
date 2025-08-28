export interface Card {
  id: string;
  deckId: string;
  front: string;
  back: string;
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReviewDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Deck {
  id: string;
  name: string;
  description?: string;
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface StudySession {
  deckId: string;
  cardsStudied: number;
  correctAnswers: number;
  startTime: Date;
  endTime?: Date;
}

export interface CardReview {
  cardId: string;
  quality: number; // 0-5 (0: complete blackout, 5: perfect response)
  reviewDate: Date;
  previousInterval: number;
  newInterval: number;
}

export type StudyMode = 'review' | 'new' | 'mixed';
export type CardDifficulty = 'again' | 'hard' | 'good' | 'easy';