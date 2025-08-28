import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { RotateCcw, Frown, Meh, Smile, Zap } from 'lucide-react-native';

interface StudyButtonsProps {
  onDifficulty: (difficulty: 'again' | 'hard' | 'good' | 'easy') => void;
  showAnswer: boolean;
}

export default function StudyButtons({ onDifficulty, showAnswer }: StudyButtonsProps) {
  if (!showAnswer) {
    return null;
  }

  const buttons = [
    {
      key: 'again' as const,
      label: 'Again',
      sublabel: '<1m',
      color: '#ef4444',
      icon: RotateCcw,
    },
    {
      key: 'hard' as const,
      label: 'Hard',
      sublabel: '<6m',
      color: '#f97316',
      icon: Frown,
    },
    {
      key: 'good' as const,
      label: 'Good',
      sublabel: '<10m',
      color: '#22c55e',
      icon: Smile,
    },
    {
      key: 'easy' as const,
      label: 'Easy',
      sublabel: '4d',
      color: '#3b82f6',
      icon: Zap,
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>How did you do?</Text>
      <View style={styles.buttonsContainer}>
        {buttons.map((button) => {
          const IconComponent = button.icon;
          return (
            <TouchableOpacity
              key={button.key}
              style={[styles.button, { backgroundColor: button.color }]}
              onPress={() => onDifficulty(button.key)}
              activeOpacity={0.8}
            >
              <IconComponent color="white" size={20} />
              <Text style={styles.buttonLabel}>{button.label}</Text>
              <Text style={styles.buttonSublabel}>{button.sublabel}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
    color: '#374151',
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  buttonLabel: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  buttonSublabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginTop: 2,
  },
});