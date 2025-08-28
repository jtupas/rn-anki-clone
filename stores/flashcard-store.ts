import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect } from 'react';
import { Card, Deck, StudySession, CardReview } from '@/types/flashcard';
import { SpacedRepetitionAlgorithm } from '@/utils/spaced-repetition';

const STORAGE_KEYS = {
  DECKS: 'flashcard_decks',
  CARDS: 'flashcard_cards',
  SESSIONS: 'flashcard_sessions',
  REVIEWS: 'flashcard_reviews',
};

const DEFAULT_DECK_COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b',
  '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'
];

export const [FlashcardProvider, useFlashcards] = createContextHook(() => {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [reviews, setReviews] = useState<CardReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load data from storage
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [decksData, cardsData, sessionsData, reviewsData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.DECKS),
        AsyncStorage.getItem(STORAGE_KEYS.CARDS),
        AsyncStorage.getItem(STORAGE_KEYS.SESSIONS),
        AsyncStorage.getItem(STORAGE_KEYS.REVIEWS),
      ]);

      if (decksData) setDecks(JSON.parse(decksData));
      if (cardsData) {
        const parsedCards = JSON.parse(cardsData).map((card: any) => ({
          ...card,
          nextReviewDate: new Date(card.nextReviewDate),
          createdAt: new Date(card.createdAt),
          updatedAt: new Date(card.updatedAt),
        }));
        setCards(parsedCards);
      }
      if (sessionsData) {
        const parsedSessions = JSON.parse(sessionsData).map((session: any) => ({
          ...session,
          startTime: new Date(session.startTime),
          endTime: session.endTime ? new Date(session.endTime) : undefined,
        }));
        setSessions(parsedSessions);
      }
      if (reviewsData) {
        const parsedReviews = JSON.parse(reviewsData).map((review: any) => ({
          ...review,
          reviewDate: new Date(review.reviewDate),
        }));
        setReviews(parsedReviews);
      }
    } catch (error) {
      console.error('Error loading flashcard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveDecks = async (newDecks: Deck[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.DECKS, JSON.stringify(newDecks));
      setDecks(newDecks);
    } catch (error) {
      console.error('Error saving decks:', error);
    }
  };

  const saveCards = async (newCards: Card[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.CARDS, JSON.stringify(newCards));
      setCards(newCards);
    } catch (error) {
      console.error('Error saving cards:', error);
    }
  };

  const saveSessions = async (newSessions: StudySession[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(newSessions));
      setSessions(newSessions);
    } catch (error) {
      console.error('Error saving sessions:', error);
    }
  };

  const saveReviews = async (newReviews: CardReview[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(newReviews));
      setReviews(newReviews);
    } catch (error) {
      console.error('Error saving reviews:', error);
    }
  };

  // Deck operations
  const createDeck = async (name: string, description?: string) => {
    const newDeck: Deck = {
      id: Date.now().toString(),
      name,
      description,
      color: DEFAULT_DECK_COLORS[decks.length % DEFAULT_DECK_COLORS.length],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    await saveDecks([...decks, newDeck]);
    return newDeck;
  };

  const updateDeck = async (deckId: string, updates: Partial<Deck>) => {
    const updatedDecks = decks.map(deck =>
      deck.id === deckId
        ? { ...deck, ...updates, updatedAt: new Date() }
        : deck
    );
    await saveDecks(updatedDecks);
  };

  const deleteDeck = async (deckId: string) => {
    const updatedDecks = decks.filter(deck => deck.id !== deckId);
    const updatedCards = cards.filter(card => card.deckId !== deckId);
    
    await Promise.all([
      saveDecks(updatedDecks),
      saveCards(updatedCards),
    ]);
  };

  // Card operations
  const createCard = async (deckId: string, front: string, back: string) => {
    const newCard: Card = {
      id: Date.now().toString(),
      deckId,
      front,
      back,
      easeFactor: 2.5,
      interval: 0,
      repetitions: 0,
      nextReviewDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    await saveCards([...cards, newCard]);
    return newCard;
  };

  const updateCard = async (cardId: string, updates: Partial<Card>) => {
    const updatedCards = cards.map(card =>
      card.id === cardId
        ? { ...card, ...updates, updatedAt: new Date() }
        : card
    );
    await saveCards(updatedCards);
  };

  const deleteCard = async (cardId: string) => {
    const updatedCards = cards.filter(card => card.id !== cardId);
    await saveCards(updatedCards);
  };

  const reviewCard = async (cardId: string, difficulty: 'again' | 'hard' | 'good' | 'easy') => {
    const card = cards.find(c => c.id === cardId);
    if (!card) return;

    const quality = SpacedRepetitionAlgorithm.getQualityFromDifficulty(difficulty);
    const { interval, easeFactor, repetitions } = SpacedRepetitionAlgorithm.calculateNextReview(card, quality);
    
    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + interval);

    const review: CardReview = {
      cardId,
      quality,
      reviewDate: new Date(),
      previousInterval: card.interval,
      newInterval: interval,
    };

    const updatedCard: Card = {
      ...card,
      easeFactor,
      interval,
      repetitions,
      nextReviewDate,
      updatedAt: new Date(),
    };

    await Promise.all([
      updateCard(cardId, updatedCard),
      saveReviews([...reviews, review]),
    ]);
  };

  // Study session operations
  const startStudySession = async (deckId: string) => {
    const session: StudySession = {
      deckId,
      cardsStudied: 0,
      correctAnswers: 0,
      startTime: new Date(),
    };
    
    await saveSessions([...sessions, session]);
    return session;
  };

  const endStudySession = async (deckId: string, cardsStudied: number, correctAnswers: number) => {
    const updatedSessions = sessions.map(session =>
      session.deckId === deckId && !session.endTime
        ? { ...session, cardsStudied, correctAnswers, endTime: new Date() }
        : session
    );
    await saveSessions(updatedSessions);
  };

  // Helper functions
  const getCardsForDeck = (deckId: string) => {
    return cards.filter(card => card.deckId === deckId);
  };

  const getCardsForReview = (deckId: string) => {
    const deckCards = getCardsForDeck(deckId);
    return SpacedRepetitionAlgorithm.getCardsForReview(deckCards);
  };

  const getNewCards = (deckId: string, limit: number = 20) => {
    const deckCards = getCardsForDeck(deckId);
    return SpacedRepetitionAlgorithm.getNewCards(deckCards, limit);
  };

  const getDeckStats = (deckId: string) => {
    const deckCards = getCardsForDeck(deckId);
    const reviewCards = getCardsForReview(deckId);
    const newCards = getNewCards(deckId);
    
    return {
      totalCards: deckCards.length,
      newCards: newCards.length,
      reviewCards: reviewCards.length,
      learnedCards: deckCards.filter(card => card.repetitions > 0).length,
    };
  };

  return {
    // State
    decks,
    cards,
    sessions,
    reviews,
    isLoading,
    
    // Deck operations
    createDeck,
    updateDeck,
    deleteDeck,
    
    // Card operations
    createCard,
    updateCard,
    deleteCard,
    reviewCard,
    
    // Study operations
    startStudySession,
    endStudySession,
    
    // Helper functions
    getCardsForDeck,
    getCardsForReview,
    getNewCards,
    getDeckStats,
  };
});