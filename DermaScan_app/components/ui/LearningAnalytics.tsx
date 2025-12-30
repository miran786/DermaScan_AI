// components/ui/LearningAnalytics.tsx
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';
import { SmartCategorizationEngine } from '../../services/categorizationEngine';

interface LearningStatsProps {
  userId: string;
}

export default function LearningAnalytics({ userId }: LearningStatsProps) {
  const [stats, setStats] = useState<any>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    loadLearningStats();
  }, []);

  const loadLearningStats = () => {
    const learningStats = SmartCategorizationEngine.getLearningStats();
    setStats(learningStats);
  };

  const handleExportLearning = () => {
    const exportData = SmartCategorizationEngine.exportLearningData();
    console.log('Learning data exported:', exportData);
    // In a real app, you'd save this to a file or cloud storage
  };

  if (!stats) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Loading learning analytics...</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <TouchableOpacity 
        style={styles.header}
        onPress={() => setIsExpanded(!isExpanded)}
      >
        <View style={styles.headerContent}>
          <Ionicons name="bulb" size={20} color="#667eea" />
          <ThemedText type="defaultSemiBold" style={styles.title}>
            🧠 AI Learning Progress
          </ThemedText>
        </View>
        <Ionicons 
          name={isExpanded ? "chevron-up" : "chevron-down"} 
          size={20} 
          color="#999" 
        />
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.content}>
          {/* Stats Cards */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="storefront" size={24} color="#4ECDC4" />
              <ThemedText type="defaultSemiBold" style={styles.statNumber}>
                {stats.totalMerchantsLearned}
              </ThemedText>
              <ThemedText type="default" style={styles.statLabel}>
                Merchants Learned
              </ThemedText>
            </View>

            <View style={styles.statCard}>
              <Ionicons name="analytics" size={24} color="#FF6B6B" />
              <ThemedText type="defaultSemiBold" style={styles.statNumber}>
                {stats.patternsDetected}
              </ThemedText>
              <ThemedText type="default" style={styles.statLabel}>
                Patterns Detected
              </ThemedText>
            </View>

            <View style={styles.statCard}>
              <Ionicons name="checkmark-circle" size={24} color="#96CEB4" />
              <ThemedText type="defaultSemiBold" style={styles.statNumber}>
                {Math.round((stats.averageConfidence || 0) * 100)}%
              </ThemedText>
              <ThemedText type="default" style={styles.statLabel}>
                Avg Confidence
              </ThemedText>
            </View>
          </View>

          {/* Most Frequent Merchants */}
          {stats.mostFrequentMerchants && stats.mostFrequentMerchants.length > 0 && (
            <View style={styles.section}>
              <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
                🎯 Most Learned Merchants
              </ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {stats.mostFrequentMerchants.map((merchant: any, index: number) => (
                  <View key={index} style={styles.merchantCard}>
                    <ThemedText type="defaultSemiBold" style={styles.merchantName}>
                      {merchant.merchant}
                    </ThemedText>
                    <ThemedText type="default" style={styles.merchantCategory}>
                      {merchant.category}
                    </ThemedText>
                    <View style={styles.frequencyBadge}>
                      <ThemedText style={styles.frequencyText}>
                        {merchant.frequency}x
                      </ThemedText>
                    </View>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Learning Tips */}
          <View style={styles.tipsSection}>
            <ThemedText type="defaultSemiBold" style={styles.sectionTitle}>
              💡 Learning Tips
            </ThemedText>
            <View style={styles.tip}>
              <Ionicons name="bulb" size={16} color="#FF9500" />
              <ThemedText type="default" style={styles.tipText}>
                Correct wrong categories to help AI learn your preferences
              </ThemedText>
            </View>
            <View style={styles.tip}>
              <Ionicons name="trending-up" size={16} color="#34C759" />
              <ThemedText type="default" style={styles.tipText}>
                More transactions = Better AI accuracy
              </ThemedText>
            </View>
          </View>

          {/* Export Button */}
          <TouchableOpacity 
            style={styles.exportButton}
            onPress={handleExportLearning}
          >
            <Ionicons name="download" size={16} color="#667eea" />
            <ThemedText type="defaultSemiBold" style={styles.exportText}>
              Export Learning Data
            </ThemedText>
          </TouchableOpacity>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 15,
    borderRadius: 12,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderRadius: 8,
  },
  statNumber: {
    fontSize: 18,
    marginTop: 4,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    opacity: 0.7,
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    marginBottom: 10,
    fontSize: 14,
  },
  merchantCard: {
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    padding: 12,
    borderRadius: 8,
    marginRight: 10,
    minWidth: 120,
    position: 'relative',
  },
  merchantName: {
    fontSize: 13,
    marginBottom: 4,
  },
  merchantCategory: {
    fontSize: 11,
    opacity: 0.7,
  },
  frequencyBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#667eea',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  frequencyText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  tipsSection: {
    marginBottom: 15,
  },
  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  tipText: {
    fontSize: 12,
    opacity: 0.8,
    flex: 1,
  },
  exportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    borderRadius: 8,
    gap: 6,
  },
  exportText: {
    color: '#667eea',
    fontSize: 13,
  },
});
