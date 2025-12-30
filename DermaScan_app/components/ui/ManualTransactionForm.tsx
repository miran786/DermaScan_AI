// components/ui/ManualTransactionForm.tsx
import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';
import { CategoryType, PaymentMethodType, TransactionType } from '../../types';

interface ManualTransactionData {
  amount: number;
  type: TransactionType;
  merchant: string;
  category: CategoryType;
  paymentMethod: PaymentMethodType;
  description?: string;
}

interface ManualTransactionFormProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (transaction: ManualTransactionData) => void;
  isLoading?: boolean;
}

export default function ManualTransactionForm({ 
  visible, 
  onClose, 
  onSubmit, 
  isLoading = false 
}: ManualTransactionFormProps) {
  const [formData, setFormData] = useState<ManualTransactionData>({
    amount: 0,
    type: 'debit',
    merchant: '',
    category: 'Others',
    paymentMethod: 'UPI',
    description: '',
  });

  const categories: CategoryType[] = ['Food', 'Transport', 'Shopping', 'ATM/Cash', 'Others'];
  const paymentMethods: PaymentMethodType[] = ['UPI', 'Bank', 'Card', 'Cash'];

  const handleSubmit = () => {
    if (!formData.merchant.trim()) {
      Alert.alert('⚠️ Missing Information', 'Please enter merchant/description');
      return;
    }

    if (formData.amount <= 0) {
      Alert.alert('⚠️ Invalid Amount', 'Please enter a valid amount');
      return;
    }

    onSubmit(formData);
    
    // Reset form
    setFormData({
      amount: 0,
      type: 'debit',
      merchant: '',
      category: 'Others',
      paymentMethod: 'UPI',
      description: '',
    });
  };

  const CategoryButton = ({ category, isSelected, onPress }: {
    category: CategoryType;
    isSelected: boolean;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      style={[styles.categoryButton, isSelected && styles.selectedCategory]}
      onPress={onPress}
    >
      <ThemedText 
        style={[styles.categoryText, isSelected && styles.selectedCategoryText]}
      >
        {category}
      </ThemedText>
    </TouchableOpacity>
  );

  const PaymentMethodButton = ({ method, isSelected, onPress }: {
    method: PaymentMethodType;
    isSelected: boolean;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      style={[styles.paymentButton, isSelected && styles.selectedPayment]}
      onPress={onPress}
    >
      <ThemedText 
        style={[styles.paymentText, isSelected && styles.selectedPaymentText]}
      >
        {method}
      </ThemedText>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <ThemedView style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
            <ThemedText type="title" style={styles.title}>
              Add Transaction
            </ThemedText>
            <View style={styles.placeholder} />
          </View>

          {/* Transaction Type */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Transaction Type
            </ThemedText>
            <View style={styles.typeButtons}>
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  formData.type === 'debit' && styles.debitSelected
                ]}
                onPress={() => setFormData(prev => ({ ...prev, type: 'debit' }))}
              >
                <Ionicons name="arrow-down" size={20} color={formData.type === 'debit' ? 'white' : '#FF3B30'} />
                <ThemedText style={[
                  styles.typeText,
                  formData.type === 'debit' && styles.selectedTypeText
                ]}>
                  Debit
                </ThemedText>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.typeButton,
                  formData.type === 'credit' && styles.creditSelected
                ]}
                onPress={() => setFormData(prev => ({ ...prev, type: 'credit' }))}
              >
                <Ionicons name="arrow-up" size={20} color={formData.type === 'credit' ? 'white' : '#34C759'} />
                <ThemedText style={[
                  styles.typeText,
                  formData.type === 'credit' && styles.selectedTypeText
                ]}>
                  Credit
                </ThemedText>
              </TouchableOpacity>
            </View>
          </View>

          {/* Amount */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Amount
            </ThemedText>
            <View style={styles.amountContainer}>
              <ThemedText style={styles.currencySymbol}>₹</ThemedText>
              <TextInput
                style={styles.amountInput}
                placeholder="0.00"
                value={formData.amount > 0 ? formData.amount.toString() : ''}
                onChangeText={(text) => {
                  const amount = parseFloat(text) || 0;
                  setFormData(prev => ({ ...prev, amount }));
                }}
                keyboardType="numeric"
                placeholderTextColor="#999"
              />
            </View>
          </View>

          {/* Merchant/Description */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              {formData.type === 'debit' ? 'Merchant/Store' : 'Source/Description'}
            </ThemedText>
            <TextInput
              style={styles.merchantInput}
              placeholder={formData.type === 'debit' ? 'e.g., Swiggy, Amazon, Uber' : 'e.g., Salary, Gift, Refund'}
              value={formData.merchant}
              onChangeText={(text) => setFormData(prev => ({ ...prev, merchant: text }))}
              placeholderTextColor="#999"
            />
          </View>

          {/* Category */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Category
            </ThemedText>
            <View style={styles.categoryGrid}>
              {categories.map((category) => (
                <CategoryButton
                  key={category}
                  category={category}
                  isSelected={formData.category === category}
                  onPress={() => setFormData(prev => ({ ...prev, category }))}
                />
              ))}
            </View>
          </View>

          {/* Payment Method */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Payment Method
            </ThemedText>
            <View style={styles.paymentGrid}>
              {paymentMethods.map((method) => (
                <PaymentMethodButton
                  key={method}
                  method={method}
                  isSelected={formData.paymentMethod === method}
                  onPress={() => setFormData(prev => ({ ...prev, paymentMethod: method }))}
                />
              ))}
            </View>
          </View>

          {/* Additional Notes */}
          <View style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Notes (Optional)
            </ThemedText>
            <TextInput
              style={styles.notesInput}
              placeholder="Additional details..."
              value={formData.description}
              onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              placeholderTextColor="#999"
            />
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, isLoading && styles.disabledButton]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            <ThemedText type="defaultSemiBold" style={styles.submitText}>
              {isLoading ? '⏳ Adding...' : `💾 Add ${formData.type === 'debit' ? 'Expense' : 'Income'}`}
            </ThemedText>
          </TouchableOpacity>

          <View style={styles.bottomSpacing} />
        </ScrollView>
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
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    backgroundColor: 'white',
    gap: 8,
  },
  debitSelected: {
    borderColor: '#FF3B30',
    backgroundColor: '#FF3B30',
  },
  creditSelected: {
    borderColor: '#34C759',
    backgroundColor: '#34C759',
  },
  typeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  selectedTypeText: {
    color: 'white',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    backgroundColor: 'white',
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    paddingVertical: 16,
    color: '#333',
  },
  merchantInput: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    backgroundColor: 'white',
    color: '#333',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: 'white',
  },
  selectedCategory: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF',
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
  },
  selectedCategoryText: {
    color: 'white',
  },
  paymentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  paymentButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: 'white',
  },
  selectedPayment: {
    borderColor: '#5856D6',
    backgroundColor: '#5856D6',
  },
  paymentText: {
    fontSize: 14,
    fontWeight: '500',
  },
  selectedPaymentText: {
    color: 'white',
  },
  notesInput: {
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    backgroundColor: 'white',
    color: '#333',
    minHeight: 80,
  },
  submitButton: {
    marginHorizontal: 20,
    backgroundColor: '#667eea',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  submitText: {
    color: 'white',
    fontSize: 18,
  },
  bottomSpacing: {
    height: 30,
  },
});
