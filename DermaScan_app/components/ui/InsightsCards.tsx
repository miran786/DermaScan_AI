// components/ui/InsightsCards.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';

interface InsightCard {
  title: string;
  value: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  backgroundColor: string;
}

interface InsightsCardsProps {
  insights: {
    totalSpent: number;
    totalReceived: number;
    netBalance: number;
    avgDailySpending: number;
    topCategory: string;
    topCategoryAmount: number;
    transactionCount: number;
  };
}

export default function InsightsCards({ insights }: InsightsCardsProps) {
  const cards: InsightCard[] = [
    {
      title: 'Total Spent',
      value: `₹${insights.totalSpent.toFixed(0)}`,
      subtitle: `${insights.transactionCount} transactions`,
      icon: 'trending-down',
      color: '#FF3B30',
      backgroundColor: 'rgba(255, 59, 48, 0.1)',
    },
    {
      title: 'Total Received',
      value: `₹${insights.totalReceived.toFixed(0)}`,
      subtitle: 'Credits & income',
      icon: 'trending-up',
      color: '#34C759',
      backgroundColor: 'rgba(52, 199, 89, 0.1)',
    },
    {
      title: 'Net Balance',
      value: `₹${Math.abs(insights.netBalance).toFixed(0)}`,
      subtitle: insights.netBalance >= 0 ? 'Surplus' : 'Deficit',
      icon: insights.netBalance >= 0 ? 'checkmark-circle' : 'alert-circle',
      color: insights.netBalance >= 0 ? '#34C759' : '#FF3B30',
      backgroundColor: insights.netBalance >= 0 ? 'rgba(52, 199, 89, 0.1)' : 'rgba(255, 59, 48, 0.1)',
    },
    {
      title: 'Daily Average',
      value: `₹${insights.avgDailySpending.toFixed(0)}`,
      subtitle: 'Last 30 days',
      icon: 'calendar',
      color: '#007AFF',
      backgroundColor: 'rgba(0, 122, 255, 0.1)',
    },
    {
      title: 'Top Category',
      value: insights.topCategory,
      subtitle: `₹${insights.topCategoryAmount.toFixed(0)} spent`,
      icon: 'pie-chart',
      color: '#FF9500',
      backgroundColor: 'rgba(255, 149, 0, 0.1)',
    },
    {
      title: 'Savings Rate',
      value: `${Math.max(0, (insights.netBalance / Math.max(insights.totalReceived, 1)) * 100).toFixed(0)}%`,
      subtitle: 'Of total income',
      icon: 'wallet',
      color: '#5856D6',
      backgroundColor: 'rgba(88, 86, 214, 0.1)',
    },
  ];

  return (
    <View style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>
        📊 Financial Insights
      </ThemedText>
      
      <View style={styles.cardsContainer}>
        {cards.map((card, index) => (
          <ThemedView key={index} style={[styles.card, { backgroundColor: card.backgroundColor }]}>
            <View style={styles.cardHeader}>
              <Ionicons name={card.icon} size={24} color={card.color} />
              <ThemedText type="default" style={styles.cardTitle}>
                {card.title}
              </ThemedText>
            </View>
            
            <ThemedText type="defaultSemiBold" style={[styles.cardValue, { color: card.color }]}>
              {card.value}
            </ThemedText>
            
            <ThemedText type="default" style={styles.cardSubtitle}>
              {card.subtitle}
            </ThemedText>
          </ThemedView>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    textAlign: 'center',
    marginBottom: 20,
  },
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  card: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitle: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  cardValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    opacity: 0.7,
  },
});
