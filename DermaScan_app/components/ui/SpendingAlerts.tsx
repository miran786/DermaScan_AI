// components/ui/SpendingAlerts.tsx
import React from 'react';
import { View, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';

interface SpendingAlert {
  id: string;
  type: 'warning' | 'danger' | 'info';
  title: string;
  message: string;
  action?: string;
  onAction?: () => void;
}

interface SpendingAlertsProps {
  insights: {
    totalSpent: number;
    avgDailySpending: number;
    topCategory: string;
    topCategoryAmount: number;
    netBalance: number;
  };
}

export default function SpendingAlerts({ insights }: SpendingAlertsProps) {
  const generateAlerts = (): SpendingAlert[] => {
    const alerts: SpendingAlert[] = [];

    // High Daily Spending Alert
    if (insights.avgDailySpending > 1500) {
      alerts.push({
        id: 'high-daily',
        type: 'danger',
        title: '🚨 High Daily Spending',
        message: `₹${insights.avgDailySpending.toFixed(0)}/day is 50% above recommended limit`,
        action: 'Set Budget',
        onAction: () => {
          Alert.alert(
            '💰 Budget Suggestion',
            'Consider setting a daily spending limit of ₹1000 to improve your financial health.',
            [{ text: 'Got it!', style: 'default' }]
          );
        }
      });
    }

    // Category Dominance Alert
    const categoryPercentage = (insights.topCategoryAmount / insights.totalSpent) * 100;
    if (categoryPercentage > 50) {
      alerts.push({
        id: 'category-dominance',
        type: 'warning',
        title: `⚠️ High ${insights.topCategory} Spending`,
        message: `${categoryPercentage.toFixed(0)}% of spending is on ${insights.topCategory}`,
        action: 'View Breakdown',
        onAction: () => {
          Alert.alert(
            '📊 Spending Breakdown',
            `Your ${insights.topCategory} spending is ₹${insights.topCategoryAmount.toFixed(0)}. Consider diversifying your expenses.`,
            [{ text: 'Understood', style: 'default' }]
          );
        }
      });
    }

    // Negative Balance Alert
    if (insights.netBalance < -5000) {
      alerts.push({
        id: 'negative-balance',
        type: 'danger',
        title: '📉 Spending Exceeds Income',
        message: `You're ₹${Math.abs(insights.netBalance).toFixed(0)} over budget`,
        action: 'Review Expenses',
        onAction: () => {
          Alert.alert(
            '💡 Financial Tips',
            '• Track all expenses\n• Set daily spending limits\n• Review recurring subscriptions\n• Find areas to cut back',
            [{ text: 'Thanks!', style: 'default' }]
          );
        }
      });
    }

    // Weekend Spending Pattern (example)
    const today = new Date().getDay();
    if (today === 0 || today === 6) { // Weekend
      alerts.push({
        id: 'weekend-spending',
        type: 'info',
        title: '📅 Weekend Spending',
        message: 'Weekend spending tends to be higher. Stay mindful!',
        action: 'Tips',
        onAction: () => {
          Alert.alert(
            '🎯 Weekend Saving Tips',
            '• Plan activities with a budget\n• Cook at home more often\n• Look for free entertainment\n• Avoid impulse purchases',
            [{ text: 'Good idea!', style: 'default' }]
          );
        }
      });
    }

    return alerts;
  };

  const alerts = generateAlerts();

  if (alerts.length === 0) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.noAlertsContainer}>
          <Ionicons name="checkmark-circle" size={32} color="#34C759" />
          <ThemedText type="defaultSemiBold" style={styles.noAlertsTitle}>
            All Good! 🎉
          </ThemedText>
          <ThemedText type="default" style={styles.noAlertsText}>
            No spending alerts at the moment
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  const getAlertStyle = (type: SpendingAlert['type']) => {
    switch (type) {
      case 'danger':
        return {
          backgroundColor: 'rgba(255, 59, 48, 0.1)',
          borderColor: '#FF3B30',
          iconColor: '#FF3B30',
        };
      case 'warning':
        return {
          backgroundColor: 'rgba(255, 149, 0, 0.1)',
          borderColor: '#FF9500',
          iconColor: '#FF9500',
        };
      case 'info':
        return {
          backgroundColor: 'rgba(0, 122, 255, 0.1)',
          borderColor: '#007AFF',
          iconColor: '#007AFF',
        };
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>
        🔔 Spending Alerts
      </ThemedText>
      
      {alerts.map((alert) => {
        const alertStyle = getAlertStyle(alert.type);
        return (
          <ThemedView 
            key={alert.id}
            style={[
              styles.alertCard,
              { 
                backgroundColor: alertStyle.backgroundColor,
                borderColor: alertStyle.borderColor
              }
            ]}
          >
            <View style={styles.alertContent}>
              <View style={styles.alertHeader}>
                <ThemedText type="defaultSemiBold" style={styles.alertTitle}>
                  {alert.title}
                </ThemedText>
                <Ionicons 
                  name="alert-circle" 
                  size={20} 
                  color={alertStyle.iconColor} 
                />
              </View>
              
              <ThemedText type="default" style={styles.alertMessage}>
                {alert.message}
              </ThemedText>
              
              {alert.action && alert.onAction && (
                <TouchableOpacity 
                  style={[styles.actionButton, { borderColor: alertStyle.iconColor }]}
                  onPress={alert.onAction}
                >
                  <ThemedText 
                    type="defaultSemiBold" 
                    style={[styles.actionText, { color: alertStyle.iconColor }]}
                  >
                    {alert.action}
                  </ThemedText>
                </TouchableOpacity>
              )}
            </View>
          </ThemedView>
        );
      })}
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
  noAlertsContainer: {
    alignItems: 'center',
    padding: 20,
  },
  noAlertsTitle: {
    marginTop: 8,
    marginBottom: 4,
    color: '#34C759',
  },
  noAlertsText: {
    opacity: 0.6,
    textAlign: 'center',
  },
  alertCard: {
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
    overflow: 'hidden',
  },
  alertContent: {
    padding: 12,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  alertTitle: {
    flex: 1,
    fontSize: 14,
  },
  alertMessage: {
    fontSize: 12,
    lineHeight: 16,
    opacity: 0.8,
    marginBottom: 8,
  },
  actionButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
