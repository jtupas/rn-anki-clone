import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { Plus, Edit3, Trash2, Play } from 'lucide-react-native';
import { useFlashcards } from '@/stores/flashcard-store';
import { Card } from '@/types/flashcard';

export default function DeckDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { decks, getCardsForDeck, createCard, updateCard, deleteCard, getDeckStats } = useFlashcards();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [cardFront, setCardFront] = useState('');
  const [cardBack, setCardBack] = useState('');

  const deck = decks.find(d => d.id === id);
  const cards = getCardsForDeck(id!);
  const stats = getDeckStats(id!);

  if (!deck) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Deck not found</Text>
      </SafeAreaView>
    );
  }

  const handleCreateCard = async () => {
    if (!cardFront.trim() || !cardBack.trim()) {
      Alert.alert('Error', 'Please fill in both front and back of the card');
      return;
    }

    try {
      if (editingCard) {
        await updateCard(editingCard.id, {
          front: cardFront.trim(),
          back: cardBack.trim(),
        });
      } else {
        await createCard(id!, cardFront.trim(), cardBack.trim());
      }
      
      setCardFront('');
      setCardBack('');
      setEditingCard(null);
      setShowCreateModal(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to save card');
    }
  };

  const handleEditCard = (card: Card) => {
    setEditingCard(card);
    setCardFront(card.front);
    setCardBack(card.back);
    setShowCreateModal(true);
  };

  const handleDeleteCard = (card: Card) => {
    Alert.alert(
      'Delete Card',
      'Are you sure you want to delete this card?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteCard(card.id),
        },
      ]
    );
  };

  const handleStudyDeck = () => {
    if (cards.length === 0) {
      Alert.alert('No Cards', 'Add some cards to this deck before studying!');
      return;
    }
    router.push(`/study/${id}`);
  };

  const renderCard = ({ item }: { item: Card }) => (
    <View style={styles.cardItem}>
      <View style={styles.cardContent}>
        <Text style={styles.cardFront} numberOfLines={2}>
          {item.front}
        </Text>
        <Text style={styles.cardBack} numberOfLines={2}>
          {item.back}
        </Text>
        <View style={styles.cardMeta}>
          <Text style={styles.cardMetaText}>
            {item.repetitions > 0 ? `Learned • ${item.repetitions} reps` : 'New card'}
          </Text>
          {item.repetitions > 0 && (
            <Text style={styles.cardMetaText}>
              Next: {item.nextReviewDate.toLocaleDateString()}
            </Text>
          )}
        </View>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => handleEditCard(item)}
        >
          <Edit3 color="#3b82f6" size={16} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteCard(item)}
        >
          <Trash2 color="#ef4444" size={16} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen
        options={{
          title: deck.name,
          headerRight: () => (
            <TouchableOpacity onPress={() => setShowCreateModal(true)}>
              <Plus color="#3b82f6" size={24} />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.header}>
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.totalCards}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.newCards}</Text>
            <Text style={styles.statLabel}>New</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.reviewCards}</Text>
            <Text style={styles.statLabel}>Due</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.learnedCards}</Text>
            <Text style={styles.statLabel}>Learned</Text>
          </View>
        </View>
        
        {cards.length > 0 && (
          <TouchableOpacity style={styles.studyButton} onPress={handleStudyDeck}>
            <Play color="white" size={20} />
            <Text style={styles.studyButtonText}>Study Now</Text>
          </TouchableOpacity>
        )}
      </View>

      {cards.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No cards yet</Text>
          <Text style={styles.emptyDescription}>
            Add your first card to start learning!
          </Text>
          <TouchableOpacity
            style={styles.createFirstButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Text style={styles.createFirstButtonText}>Create First Card</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={cards}
          renderItem={renderCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Modal
        visible={showCreateModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => {
                setShowCreateModal(false);
                setEditingCard(null);
                setCardFront('');
                setCardBack('');
              }}
            >
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingCard ? 'Edit Card' : 'New Card'}
            </Text>
            <TouchableOpacity onPress={handleCreateCard}>
              <Text style={styles.saveButton}>
                {editingCard ? 'Save' : 'Create'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Front (Question)</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={cardFront}
                onChangeText={setCardFront}
                placeholder="Enter the question or prompt..."
                multiline
                numberOfLines={4}
                autoFocus
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Back (Answer)</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={cardBack}
                onChangeText={setCardBack}
                placeholder="Enter the answer or explanation..."
                multiline
                numberOfLines={4}
              />
            </View>
          </View>
        </SafeAreaView>
      </Modal>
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
    color: '#ef4444',
    textAlign: 'center',
    marginTop: 50,
  },
  header: {
    backgroundColor: 'white',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  studyButton: {
    backgroundColor: '#3b82f6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  studyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  cardItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  cardContent: {
    flex: 1,
    marginRight: 12,
  },
  cardFront: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  cardBack: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  cardMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardMetaText: {
    fontSize: 12,
    color: '#9ca3af',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#eff6ff',
  },
  deleteButton: {
    backgroundColor: '#fef2f2',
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
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  createFirstButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  createFirstButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    backgroundColor: 'white',
  },
  cancelButton: {
    fontSize: 16,
    color: '#6b7280',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  saveButton: {
    fontSize: 16,
    color: '#3b82f6',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#374151',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
});