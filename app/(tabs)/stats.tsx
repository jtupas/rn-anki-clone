import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BarChart3, Clock, TrendingUp, BookOpen, Target } from 'lucide-react-native';
import { useFlashcards } from '@/stores/flashcard-store';

const { width } = Dimensions.get('window');

export default function StatsScreen() {
  const { decks, cards, sessions, reviews } = useFlashcards();

  const totalCards = cards.length;
  const totalDecks = decks.length;
  const totalSessions = sessions.length;
  const totalReviews = reviews.length;

  const cardsLearned = cards.filter(card => card.repetitions > 0).length;
  const cardsDue = cards.filter(card => card.nextReviewDate <= new Date()).length;
  const newCards = cards.filter(card => card.repetitions === 0).length;

  const completedSessions = sessions.filter(session => session.endTime).length;
  const totalStudyTime = sessions.reduce((total, session) => {
    if (session.endTime) {
      return total + (session.endTime.getTime() - session.startTime.getTime());
    }
    return total;
  }, 0);

  const averageAccuracy = totalReviews > 0 
    ? (reviews.filter(review => review.quality >= 3).length / totalReviews * 100)
    : 0;

  const formatTime = (milliseconds: number) => {
    const minutes = Math.floor(milliseconds / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  const StatCard = ({ 
    title, 
    value, 
    subtitle, 
    icon: Icon, 
    colors 
  }: {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: any;
    colors: string[];
  }) => (
    <View style={styles.statCard}>
      <LinearGradient
        colors={colors}
        style={styles.statGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.statHeader}>
          <Icon color="white" size={24} />
          <Text style={styles.statTitle}>{title}</Text>
        </View>
        <Text style={styles.statValue}>{value}</Text>
        {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
      </LinearGradient>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Your Progress</Text>
          <Text style={styles.subtitle}>Keep up the great work!</Text>
        </View>

        <View style={styles.statsGrid}>
          <StatCard
            title="Total Cards"
            value={totalCards}
            subtitle={`${cardsLearned} learned`}
            icon={BookOpen}
            colors={['#3b82f6', '#1d4ed8']}
          />
          
          <StatCard
            title="Cards Due"
            value={cardsDue}
            subtitle="Ready to review"
            icon={Clock}
            colors={['#f59e0b', '#d97706']}
          />
          
          <StatCard
            title="New Cards"
            value={newCards}
            subtitle="To learn"
            icon={TrendingUp}
            colors={['#10b981', '#059669']}
          />
          
          <StatCard
            title="Accuracy"
            value={`${Math.round(averageAccuracy)}%`}
            subtitle="Average score"
            icon={Target}
            colors={['#8b5cf6', '#7c3aed']}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Study Statistics</Text>
          
          <View style={styles.studyStats}>
            <View style={styles.studyStatItem}>
              <View style={styles.studyStatIcon}>
                <BarChart3 color="#3b82f6" size={20} />
              </View>
              <View style={styles.studyStatInfo}>
                <Text style={styles.studyStatValue}>{completedSessions}</Text>
                <Text style={styles.studyStatLabel}>Study Sessions</Text>
              </View>
            </View>
            
            <View style={styles.studyStatItem}>
              <View style={styles.studyStatIcon}>
                <Clock color="#10b981" size={20} />
              </View>
              <View style={styles.studyStatInfo}>
                <Text style={styles.studyStatValue}>
                  {formatTime(totalStudyTime)}
                </Text>
                <Text style={styles.studyStatLabel}>Total Study Time</Text>
              </View>
            </View>
            
            <View style={styles.studyStatItem}>
              <View style={styles.studyStatIcon}>
                <BookOpen color="#f59e0b" size={20} />
              </View>
              <View style={styles.studyStatInfo}>
                <Text style={styles.studyStatValue}>{totalDecks}</Text>
                <Text style={styles.studyStatLabel}>Active Decks</Text>
              </View>
            </View>
          </View>
        </View>

        {decks.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Deck Overview</Text>
            {decks.map(deck => {
              const deckCards = cards.filter(card => card.deckId === deck.id);
              const deckLearned = deckCards.filter(card => card.repetitions > 0).length;
              const progress = deckCards.length > 0 ? (deckLearned / deckCards.length) * 100 : 0;
              
              return (
                <View key={deck.id} style={styles.deckOverview}>
                  <View style={styles.deckHeader}>
                    <View style={[styles.deckColorIndicator, { backgroundColor: deck.color }]} />
                    <Text style={styles.deckName}>{deck.name}</Text>
                    <Text style={styles.deckProgress}>{Math.round(progress)}%</Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progressFill, 
                        { width: `${progress}%`, backgroundColor: deck.color }
                      ]} 
                    />
                  </View>
                  <Text style={styles.deckStats}>
                    {deckLearned} of {deckCards.length} cards learned
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContainer: {
    paddingBottom: 20,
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 12,
  },
  statCard: {
    width: (width - 52) / 2,
    height: 120,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  statGradient: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statTitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    fontWeight: '500',
  },
  statValue: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  statSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
  },
  section: {
    marginTop: 32,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  studyStats: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  studyStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  studyStatIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  studyStatInfo: {
    flex: 1,
  },
  studyStatValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  studyStatLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  deckOverview: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  deckHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  deckColorIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  deckName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  deckProgress: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  deckStats: {
    fontSize: 12,
    color: '#9ca3af',
  },
});