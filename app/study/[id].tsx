import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { X, RotateCcw } from 'lucide-react-native';
import { useFlashcards } from '@/stores/flashcard-store';
import FlashCard from '@/components/FlashCard';
import StudyButtons from '@/components/StudyButtons';
import { Card } from '@/types/flashcard';

export default function StudyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { 
    decks, 
    getCardsForReview, 
    getNewCards, 
    reviewCard, 
    startStudySession, 
    endStudySession 
  } = useFlashcards();
  
  const [studyCards, setStudyCards] = useState<Card[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [cardsStudied, setCardsStudied] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [sessionStarted, setSessionStarted] = useState(false);

  const deck = decks.find(d => d.id === id);
  const currentCard = studyCards[currentCardIndex];

  useEffect(() => {
    if (!id) return;
    
    // Get cards for study (review cards + some new cards)
    const reviewCards = getCardsForReview(id);
    const newCards = getNewCards(id, 10); // Limit new cards per session
    const allStudyCards = [...reviewCards, ...newCards];
    
    if (allStudyCards.length === 0) {
      Alert.alert(
        'No Cards to Study',
        'All cards are up to date! Check back later.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
      return;
    }
    
    setStudyCards(allStudyCards);
    startStudySession(id);
    setSessionStarted(true);
  }, [id]);

  const handleFlipCard = () => {
    setShowAnswer(!showAnswer);
  };

  const handleDifficulty = async (difficulty: 'again' | 'hard' | 'good' | 'easy') => {
    if (!currentCard) return;

    await reviewCard(currentCard.id, difficulty);
    
    const isCorrect = difficulty === 'good' || difficulty === 'easy';
    setCardsStudied(prev => prev + 1);
    if (isCorrect) {
      setCorrectAnswers(prev => prev + 1);
    }

    // Move to next card
    if (currentCardIndex < studyCards.length - 1) {
      setCurrentCardIndex(prev => prev + 1);
      setShowAnswer(false);
    } else {
      // Session complete
      if (sessionStarted && id) {
        await endStudySession(id, cardsStudied + 1, correctAnswers + (isCorrect ? 1 : 0));
      }
      
      const accuracy = Math.round(((correctAnswers + (isCorrect ? 1 : 0)) / (cardsStudied + 1)) * 100);
      
      Alert.alert(
        'Study Session Complete!',
        `Great job! You studied ${cardsStudied + 1} cards with ${accuracy}% accuracy.`,
        [
          { text: 'Study More', onPress: () => router.replace(`/study/${id}`) },
          { text: 'Done', onPress: () => router.back() },
        ]
      );
    }
  };

  const handleExit = () => {
    Alert.alert(
      'Exit Study Session',
      'Are you sure you want to exit? Your progress will be saved.',
      [
        { text: 'Continue Studying', style: 'cancel' },
        {
          text: 'Exit',
          onPress: async () => {
            if (sessionStarted && id) {
              await endStudySession(id, cardsStudied, correctAnswers);
            }
            router.back();
          },
        },
      ]
    );
  };

  if (!deck || !currentCard) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Loading...</Text>
      </SafeAreaView>
    );
  }

  const progress = ((currentCardIndex + 1) / studyCards.length) * 100;

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: deck.name,
          headerLeft: () => (
            <TouchableOpacity onPress={handleExit}>
              <X color="#ef4444" size={24} />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <View style={styles.headerRight}>
              <Text style={styles.progressText}>
                {currentCardIndex + 1} / {studyCards.length}
              </Text>
            </View>
          ),
        }}
      />

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
      </View>

      <FlashCard
        card={currentCard}
        showAnswer={showAnswer}
        onFlip={handleFlipCard}
      />

      <StudyButtons
        onDifficulty={handleDifficulty}
        showAnswer={showAnswer}
      />

      {!showAnswer && (
        <View style={styles.hintContainer}>
          <TouchableOpacity style={styles.hintButton} onPress={handleFlipCard}>
            <RotateCcw color="#6b7280" size={20} />
            <Text style={styles.hintText}>Tap card to reveal answer</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  errorText: {
    fontSize: 18,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 50,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  progressText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3b82f6',
    borderRadius: 2,
  },
  hintContainer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  hintButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(107, 114, 128, 0.1)',
    borderRadius: 20,
  },
  hintText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
});