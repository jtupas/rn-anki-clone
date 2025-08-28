import { Card, CardReview } from '@/types/flashcard';

export class SpacedRepetitionAlgorithm {
  static calculateNextReview(card: Card, quality: number): { interval: number; easeFactor: number; repetitions: number } {
    let { easeFactor, interval, repetitions } = card;
    
    // SM-2 Algorithm implementation
    if (quality >= 3) {
      // Correct response
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions += 1;
    } else {
      // Incorrect response
      repetitions = 0;
      interval = 1;
    }
    
    // Update ease factor
    easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    
    // Ensure ease factor doesn't go below 1.3
    if (easeFactor < 1.3) {
      easeFactor = 1.3;
    }
    
    return { interval, easeFactor, repetitions };
  }
  
  static getQualityFromDifficulty(difficulty: 'again' | 'hard' | 'good' | 'easy'): number {
    switch (difficulty) {
      case 'again': return 0;
      case 'hard': return 2;
      case 'good': return 3;
      case 'easy': return 5;
      default: return 3;
    }
  }
  
  static getCardsForReview(cards: Card[]): Card[] {
    const now = new Date();
    return cards.filter(card => card.nextReviewDate <= now);
  }
  
  static getNewCards(cards: Card[], limit: number = 20): Card[] {
    return cards
      .filter(card => card.repetitions === 0)
      .slice(0, limit);
  }
}