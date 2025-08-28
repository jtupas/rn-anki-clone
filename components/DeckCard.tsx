import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BookOpen, Clock, TrendingUp } from 'lucide-react-native';
import { Deck } from '@/types/flashcard';
import { useFlashcards } from '@/stores/flashcard-store';

interface DeckCardProps {
  deck: Deck;
  onPress: () => void;
  onLongPress?: () => void;
}

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2;

export default function DeckCard({ deck, onPress, onLongPress }: DeckCardProps) {
  const { getDeckStats } = useFlashcards();
  const stats = getDeckStats(deck.id);

  const gradientColors = [deck.color, `${deck.color}CC`] as const;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={gradientColors}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          <BookOpen color="white" size={24} />
          <Text style={styles.cardCount}>{stats.totalCards}</Text>
        </View>
        
        <Text style={styles.title} numberOfLines={2}>
          {deck.name}
        </Text>
        
        {deck.description && (
          <Text style={styles.description} numberOfLines={2}>
            {deck.description}
          </Text>
        )}
        
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Clock color="rgba(255,255,255,0.8)" size={16} />
            <Text style={styles.statText}>{stats.reviewCards}</Text>
          </View>
          <View style={styles.statItem}>
            <TrendingUp color="rgba(255,255,255,0.8)" size={16} />
            <Text style={styles.statText}>{stats.newCards}</Text>
          </View>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: cardWidth,
    height: 160,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  gradient: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardCount: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginVertical: 8,
    lineHeight: 22,
  },
  description: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 8,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    fontWeight: '500',
  },
});