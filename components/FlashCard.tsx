import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { RotateCcw } from 'lucide-react-native';
import { Card } from '@/types/flashcard';

interface FlashCardProps {
  card: Card;
  showAnswer: boolean;
  onFlip: () => void;
}

const { width, height } = Dimensions.get('window');

export default function FlashCard({ card, showAnswer, onFlip }: FlashCardProps) {
  const flipAnimation = useRef(new Animated.Value(0)).current;
  const [isFlipped, setIsFlipped] = useState(false);

  React.useEffect(() => {
    if (showAnswer !== isFlipped) {
      setIsFlipped(showAnswer);
      Animated.timing(flipAnimation, {
        toValue: showAnswer ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [showAnswer, isFlipped, flipAnimation]);

  const frontInterpolate = flipAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const backInterpolate = flipAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  const frontOpacity = flipAnimation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0, 0],
  });

  const backOpacity = flipAnimation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.cardContainer}
        onPress={onFlip}
        activeOpacity={0.9}
      >
        <Animated.View
          style={[
            styles.card,
            {
              transform: [{ rotateY: frontInterpolate }],
              opacity: frontOpacity,
            },
          ]}
        >
          <LinearGradient
            colors={['#667eea', '#764ba2']}
            style={styles.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.content}>
              <Text style={styles.label}>Question</Text>
              <Text style={styles.text}>{card.front}</Text>
            </View>
            <View style={styles.flipHint}>
              <RotateCcw color="rgba(255,255,255,0.7)" size={20} />
              <Text style={styles.hintText}>Tap to reveal answer</Text>
            </View>
          </LinearGradient>
        </Animated.View>

        <Animated.View
          style={[
            styles.card,
            styles.cardBack,
            {
              transform: [{ rotateY: backInterpolate }],
              opacity: backOpacity,
            },
          ]}
        >
          <LinearGradient
            colors={['#f093fb', '#f5576c']}
            style={styles.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.content}>
              <Text style={styles.label}>Answer</Text>
              <Text style={styles.text}>{card.back}</Text>
            </View>
            <View style={styles.flipHint}>
              <RotateCcw color="rgba(255,255,255,0.7)" size={20} />
              <Text style={styles.hintText}>Tap to see question</Text>
            </View>
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  cardContainer: {
    width: width - 40,
    height: height * 0.6,
    position: 'relative',
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 20,
    backfaceVisibility: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  cardBack: {
    top: 0,
  },
  gradient: {
    flex: 1,
    borderRadius: 20,
    padding: 24,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  text: {
    color: 'white',
    fontSize: 24,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 32,
  },
  flipHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
  },
  hintText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontWeight: '500',
  },
});