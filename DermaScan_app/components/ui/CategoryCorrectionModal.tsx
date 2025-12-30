// components/ui/CategoryCorrectionModal.tsx
import React, { useState } from 'react';
import {
  Modal,
  View,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';
import { CategoryType } from '../../types';
import { SmartCategorizationEngine } from '../../services/categorizationEngine';

interface CategoryCorrectionModalProps {
  visible: boolean;
  onClose: () => void;
  transaction: {
    id: string;
    merchant: string;
    amount: number;
    currentCategory: CategoryType;
    confidence: number;
    reason: string;
  };
  onCategoryUpdated: (newCategory: CategoryType) => void;
}

const CATEGORY_ICONS: { [key in CategoryType]: keyof typeof Ionicons.glyphMap } = {
  'Food': 'restaurant',
  'Transport': 'car',
  'Shopping': 'bag',
  'ATM/Cash': 'cash',
  'Others': 'help-circle'
};

const CATEGORY_COLORS: { [key in CategoryType]: string } = {
  'Food': '#FF6B6B',
  'Transport': '#4ECDC4',
  'Shopping': '#45B7D1',
  'ATM/Cash': '#96CEB4',
  'Others': '#FFEAA7'
};

export default function CategoryCorrectionModal({
  visible,
  onClose,
  transaction,
  onCategoryUpdated
}: CategoryCorrectionModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>(transaction.currentCategory);

  const categories: CategoryType[] = ['Food', 'Transport', 'Shopping', 'ATM/Cash', 'Others'];

  const handleSaveCorrection = () => {
    if (selectedCategory !== transaction.currentCategory) {
      // Learn from user correction
      SmartCategorizationEngine.learnFromUserCorrection(
        transaction.merchant,
        transaction.currentCategory,
        selectedCategory,
        transaction.confidence,
        'demo-user-123' // Replace with actual user ID
      );

      onCategoryUpdated(selectedCategory);
      
      Alert.alert(
        '🧠 Learning Complete!',
        `I've learned that "${transaction.merchant}" should be categorized as "${selectedCategory}". I'll remember this for future transactions.`,
        [{ text: 'Great!', style: 'default' }]
      );
    }
    
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      transparent={false}
    >
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>
          <ThemedText type="title" style={styles.title}>
            🧠 Teach Smart AI
          </ThemedText>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.content}>
          {/* Transaction Info */}
          <ThemedView style={styles.transactionCard}>
            <View style={styles.transactionHeader}>
              <Ionicons name="receipt" size={24} color="#667eea" />
              <ThemedText type="defaultSemiBold" style={styles.merchantName}>
                {transaction.merchant}
              </ThemedText>
            </View>
            
            <View style={styles.transactionDetails}>
              <ThemedText type="default" style={styles.amount}>
                Amount: ₹{transaction.amount}
              </ThemedText>
              <ThemedText type="default" style={styles.confidence}>
                AI Confidence: {Math.round(transaction.confidence * 100)}%
              </ThemedText>
            </View>

            <View style={styles.reasonCard}>
              <ThemedText type="default" style={styles.reasonTitle}>
                Why AI chose "{transaction.currentCategory}":
              </ThemedText>
              <ThemedText type="default" style={styles.reasonText}>
                {transaction.reason}
              </ThemedText>
            </View>
          </ThemedView>

          {/* Category Selection */}
          <View style={styles.categorySection}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              What's the correct category?
            </ThemedText>
            
            <View style={styles.categoriesGrid}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.categoryButton,
                    {
                      backgroundColor: selectedCategory === category 
                        ? CATEGORY_COLORS[category] 
                        : 'rgba(0,0,0,0.05)',
                      borderColor: CATEGORY_COLORS[category],
                      borderWidth: selectedCategory === category ? 2 : 1,
                    }
                  ]}
                  onPress={() => setSelectedCategory(category)}
                >
                  <Ionicons 
                    name={CATEGORY_ICONS[category]} 
                    size={24} 
                    color={selectedCategory === category ? 'white' : CATEGORY_COLORS[category]} 
                  />
                  <ThemedText 
                    type="defaultSemiBold" 
                    style={[
                      styles.categoryText,
                      { color: selectedCategory === category ? 'white' : '#333' }
                    ]}
                  >
                    {category}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Learning Info */}
          <ThemedView style={styles.learningInfo}>
            <Ionicons name="bulb" size={20} color="#FF9500" />
            <ThemedText type="default" style={styles.learningText}>
              Your correction helps the AI learn your spending patterns for better future categorization!
            </ThemedText>
          </ThemedView>

          {/* Save Button */}
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSaveCorrection}
          >
            <ThemedText type="defaultSemiBold" style={styles.saveButtonText}>
              {selectedCategory !== transaction.currentCategory ? '🧠 Teach AI & Save' : '✅ Category is Correct'}
            </ThemedText>
          </TouchableOpacity>
        </View>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  closeButton: {
    padding: 8,
  },
  title: {
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  transactionCard: {
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  transactionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  merchantName: {
    marginLeft: 12,
    flex: 1,
    fontSize: 18,
  },
  transactionDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  amount: {
    fontSize: 16,
    fontWeight: '600',
  },
  confidence: {
    fontSize: 14,
    opacity: 0.7,
  },
  reasonCard: {
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#667eea',
  },
  reasonTitle: {
    fontWeight: '600',
    marginBottom: 4,
  },
  reasonText: {
    fontSize: 13,
    opacity: 0.8,
  },
  categorySection: {
    marginBottom: 20,
  },
  sectionTitle: {
    marginBottom: 15,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryButton: {
    width: '47%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
  },
  learningInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 149, 0, 0.1)',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    gap: 10,
  },
  learningText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  saveButton: {
    backgroundColor: '#667eea',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
  },
});
