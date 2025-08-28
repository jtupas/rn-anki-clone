import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Play, Clock, TrendingUp, BookOpen } from 'lucide-react-native';
import { useFlashcards } from '@/stores/flashcard-store';
import { Deck } from '@/types/flashcard';

export default function StudyScreen() {
  const { decks, getDeckStats } = useFlashcards();
  const [studyableDecks, setStudyableDecks] = useState<Array<Deck & { stats: any }>>([]);

  useEffect(() => {
    const decksWithStats = decks.map(deck => ({
      ...deck,
      stats: getDeckStats(deck.id),
    })).filter(deck => deck.stats.reviewCards > 0 || deck.stats.newCards > 0);
    
    setStudyableDecks(decksWithStats);
  }, [decks, getDeckStats]);

  const handleStudyDeck = (deckId: string) => {
    router.push(`/study/${deckId}`);
  };

  const renderDeckItem = ({ item }: { item: Deck & { stats: any } }) => (
    <TouchableOpacity
      style={styles.deckItem}
      onPress={() => handleStudyDeck(item.id)}
      activeOpacity={0.7}
    >
      <View style={[styles.deckColor, { backgroundColor: item.color }]} />
      <View style={styles.deckInfo}>
        <Text style={styles.deckName}>{item.name}</Text>
        <View style={styles.deckStats}>
          <View style={styles.statItem}>
            <Clock color="#f97316" size={16} />
            <Text style={styles.statText}>{item.stats.reviewCards} due</Text>
          </View>
          <View style={styles.statItem}>
            <TrendingUp color="#22c55e" size={16} />
            <Text style={styles.statText}>{item.stats.newCards} new</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        style={styles.studyButton}
        onPress={() => handleStudyDeck(item.id)}
      >
        <Play color="white" size={20} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Ready to Study</Text>
        <Text style={styles.subtitle}>
          {studyableDecks.length} deck{studyableDecks.length !== 1 ? 's' : ''} available
        </Text>
      </View>

      {studyableDecks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <BookOpen color="#9ca3af" size={64} />
          <Text style={styles.emptyTitle}>All caught up!</Text>
          <Text style={styles.emptyDescription}>
            No cards are due for review right now. Check back later or create new cards to study.
          </Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => router.push('/(tabs)')}
          >
            <Text style={styles.createButtonText}>Browse Decks</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={studyableDecks}
          renderItem={renderDeckItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  deckItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  deckColor: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 16,
  },
  deckInfo: {
    flex: 1,
  },
  deckName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  deckStats: {
    flexDirection: 'row',
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  studyButton: {
    backgroundColor: '#3b82f6',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  createButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  createButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});