// components/ui/QuickInsights.tsx
import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';

interface Insight {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  color: string;
  backgroundColor: string;
  priority: 'high' | 'medium' | 'low';
}

interface QuickInsightsProps {
  insights: {
    totalSpent: number;
    avgDailySpending: number;
    topCategory: string;
    topCategoryAmount: number;
    netBalance: number;
    transactionCount: number;
  };
}

export default function QuickInsights({ insights }: QuickInsightsProps) {
  const generateInsights = (): Insight[] => {
    const insights_list: Insight[] = [];

    // Spending Alert
    if (insights.avgDailySpending > 1000) {
      insights_list.push({
        id: 'high-spending',
        icon: 'warning',
        title: 'High Daily Spending',
        message: `Your daily average of ₹${insights.avgDailySpending.toFixed(0)} is above ₹1000`,
        color: '#FF3B30',
        backgroundColor: 'rgba(255, 59, 48, 0.1)',
        priority: 'high'
      });
    }

    // Top Category Alert
    if (insights.topCategoryAmount > insights.totalSpent * 0.4) {
      insights_list.push({
        id: 'category-heavy',
        icon: 'pie-chart',
        title: `High ${insights.topCategory} Spending`,
        message: `${insights.topCategory} represents ${((insights.topCategoryAmount/insights.totalSpent)*100).toFixed(0)}% of your spending`,
        color: '#FF9500',
        backgroundColor: 'rgba(255, 149, 0, 0.1)',
        priority: 'medium'
      });
    }

    // Positive Balance
    if (insights.netBalance > 0) {
      insights_list.push({
        id: 'positive-balance',
        icon: 'trending-up',
        title: 'Good Financial Health',
        message: `You have a surplus of ₹${insights.netBalance.toFixed(0)} this period`,
        color: '#34C759',
        backgroundColor: 'rgba(52, 199, 89, 0.1)',
        priority: 'low'
      });
    }

    // Transaction Activity
    if (insights.transactionCount > 20) {
      insights_list.push({
        id: 'active-spending',
        icon: 'flash',
        title: 'High Activity',
        message: `${insights.transactionCount} transactions recorded - you're actively tracking!`,
        color: '#007AFF',
        backgroundColor: 'rgba(0, 122, 255, 0.1)',
        priority: 'low'
      });
    }

    // Low spending encouragement
    if (insights.avgDailySpending < 300) {
      insights_list.push({
        id: 'good-spending',
        icon: 'checkmark-circle',
        title: 'Great Spending Control',
        message: `Your daily average of ₹${insights.avgDailySpending.toFixed(0)} shows excellent control`,
        color: '#34C759',
        backgroundColor: 'rgba(52, 199, 89, 0.1)',
        priority: 'low'
      });
    }

    // Savings recommendation
    if (insights.netBalance < 0) {
      insights_list.push({
        id: 'savings-tip',
        icon: 'bulb',
        title: 'Savings Tip',
        message: 'Consider reducing spending in your top category to improve balance',
        color: '#5856D6',
        backgroundColor: 'rgba(88, 86, 214, 0.1)',
        priority: 'medium'
      });
    }

    return insights_list.sort((a, b) => {
      const priorityOrder = { 'high': 3, 'medium': 2, 'low': 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  };

  const insights_data = generateInsights();

  if (insights_data.length === 0) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="subtitle" style={styles.title}>
          💡 Quick Insights
        </ThemedText>
        <View style={styles.emptyState}>
          <Ionicons name="analytics" size={40} color="#ccc" />
          <ThemedText type="default" style={styles.emptyText}>
            Add more transactions to get personalized insights
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>
        💡 Quick Insights
      </ThemedText>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.insightsScroll}
      >
        {insights_data.slice(0, 5).map((insight) => (
          <ThemedView 
            key={insight.id} 
            style={[styles.insightCard, { backgroundColor: insight.backgroundColor }]}
          >
            <View style={styles.insightHeader}>
              <Ionicons name={insight.icon} size={20} color={insight.color} />
              <View 
                style={[styles.priorityDot, { backgroundColor: insight.color }]} 
              />
            </View>
            
            <ThemedText type="defaultSemiBold" style={[styles.insightTitle, { color: insight.color }]}>
              {insight.title}
            </ThemedText>
            
            <ThemedText type="default" style={styles.insightMessage}>
              {insight.message}
            </ThemedText>
          </ThemedView>
        ))}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginHorizontal: 10,
    marginVertical: 8,
    borderRadius: 12,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    marginBottom: 12,
  },
  emptyState: {
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    marginTop: 8,
    opacity: 0.6,
    textAlign: 'center',
  },
  insightsScroll: {
    flexDirection: 'row',
  },
  insightCard: {
    width: 200,
    padding: 16,
    marginRight: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  insightMessage: {
    fontSize: 12,
    lineHeight: 16,
    opacity: 0.8,
  },
});
