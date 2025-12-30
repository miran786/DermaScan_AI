
import React, { useState } from 'react';
import {
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  View,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';
import { 
  ParsedTransaction, 
  FirebaseTransaction, 
  LocalTransaction, 
  CategoryType, 
  PaymentMethodType, 
  TransactionType,
  PrivacyStatus 
} from '../../types';
import { SmartCategorizationEngine } from '../../services/categorizationEngine';
import { PrivacySafeSMSParser } from '../../services/privacySafeSMSParser';
import { PrivacyUtils } from '../../utils/privacyUtils';
import { LocalStorageService } from '../../services/localStorageService';

interface PrivacyCompliantSMSProcessorProps {
  onTransactionProcessed: (firebaseTransaction: FirebaseTransaction) => void;
  onPrivacyStatusUpdate?: (status: PrivacyStatus) => void;
}

export default function PrivacyCompliantSMSProcessor({ 
  onTransactionProcessed, 
  onPrivacyStatusUpdate 
}: PrivacyCompliantSMSProcessorProps) {
  const [smsText, setSmsText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [privacyStatus, setPrivacyStatus] = useState<PrivacyStatus>({
    smsProcessedLocally: true,
    noSMSStoredOnline: true,
    dataMinimized: true,
    userInControl: true,
    totalSMSProcessed: 0,
    totalDataPointsShared: 0
  });

  const processSMSWithPrivacy = async () => {
    if (!smsText.trim()) {
      Alert.alert('Error', 'Please enter SMS text');
      return;
    }

    setIsProcessing(true);
    
    try {
      // 🔐 STEP 1: Parse SMS locally using your existing parser
      console.log('🔐 Processing SMS locally...');
      const parseResult = PrivacySafeSMSParser.parseTransaction(smsText.trim());
      
      if (!parseResult.success || !parseResult.transaction) {
        Alert.alert(
          'Unable to Parse', 
          parseResult.error || 'This SMS doesn\'t appear to be a financial transaction. Please check the format.',
          [{ text: 'OK' }]
        );
        setIsProcessing(false);
        return;
      }

      const parsedTransaction = parseResult.transaction;

      // 🔐 STEP 2: Create privacy-safe Firebase transaction (NO SMS data)
      const firebaseTransaction: FirebaseTransaction = {
        id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: 'current-user', // Will be set by Firebase service
        amount: parsedTransaction.amount,
        type: parsedTransaction.type,
        merchant: parsedTransaction.merchant,
        category: parsedTransaction.category,
        paymentMethod: parsedTransaction.paymentMethod,
        date: parsedTransaction.date,
        confidence: parsedTransaction.confidence || 0.8,
        timestamp: new Date(), // ✅ Fixed: Use current timestamp since ParsedTransaction might not have it
        createdAt: new Date().toISOString(),
        
        // ✅ Fixed: Use existing methods that work with your codebase
        bankName: PrivacyUtils.extractBankCode(smsText), // Use extractBankCode instead
        upiId: extractUPIApp(smsText), // Create custom helper
        cardLast4: extractCardLast4(smsText), // Create custom helper
        
        // Privacy compliance flag
        privacyCompliant: true
      };

      // 🔐 STEP 3: Store complete transaction locally (with SMS data)
      const localTransaction: LocalTransaction = {
        ...firebaseTransaction,
        rawSMS: smsText, // 🔐 Raw SMS stays local
        smsHash: PrivacyUtils.createSMSHash(smsText), // ✅ This method exists
        smsPattern: PrivacyUtils.createMaskedSMSPattern(smsText), // ✅ This method exists
        fullReferenceNumber: extractFullReference(smsText), // Local only
        fullAccountNumber: extractFullAccount(smsText), // Local only
        privacyProcessed: true,
        localOnly: true
      };

      // 🔐 STEP 4: Save locally first
      await LocalStorageService.saveLocalTransaction(localTransaction);

      // 🔐 STEP 5: Send only safe data to Firebase
      console.log('🔐 Sending privacy-safe data to Firebase...');
      onTransactionProcessed(firebaseTransaction);

      // 🔐 STEP 6: Update privacy status
      const updatedStatus: PrivacyStatus = {
        ...privacyStatus,
        totalSMSProcessed: privacyStatus.totalSMSProcessed + 1,
        totalDataPointsShared: privacyStatus.totalDataPointsShared + 12 // Fields shared to Firebase
      };
      setPrivacyStatus(updatedStatus);
      onPrivacyStatusUpdate?.(updatedStatus);

      // Generate privacy report using existing method
      const privacyReport = PrivacyUtils.generatePrivacyReport(
        smsText, 
        PrivacyUtils.createMaskedSMSPattern(smsText)
      );

      // Show success with privacy confirmation
      Alert.alert(
        '✅ Transaction Processed Safely',
        `💰 Amount: ₹${parsedTransaction.amount}\n` +
        `🏪 Merchant: ${parsedTransaction.merchant}\n` +
        `📂 Category: ${parsedTransaction.category}\n` +
        `💳 Method: ${parsedTransaction.paymentMethod}\n` +
        `🎯 AI Confidence: ${Math.round((parsedTransaction.confidence || 0.8) * 100)}%\n\n` +
        `${privacyReport}\n\n` +
        `Your SMS stays on your device only!`,
        [{ text: 'Awesome!' }]
      );

      setSmsText('');

    } catch (error) {
      console.error('SMS Processing Error:', error);
      Alert.alert(
        'Processing Error',
        'Unable to process the SMS. Please try again or enter manually.'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  // ✅ Custom helper functions that work with your existing code
  const extractUPIApp = (sms: string): string | undefined => {
    if (/PhonePe/i.test(sms)) return 'PhonePe';
    if (/Google Pay|GPay/i.test(sms)) return 'Google Pay';
    if (/Paytm/i.test(sms)) return 'Paytm';
    if (/Amazon Pay/i.test(sms)) return 'Amazon Pay';
    if (/BHIM/i.test(sms)) return 'BHIM';
    return undefined;
  };

  const extractCardLast4 = (sms: string): string | undefined => {
    // Extract last 4 digits of card number
    const cardMatch = sms.match(/\*(\d{4})/);
    if (cardMatch) return cardMatch[1];
    
    // Extract from full card number pattern
    const fullCardMatch = sms.match(/\b\d{4}\s*\d{4}\s*\d{4}\s*(\d{4})\b/);
    if (fullCardMatch) return fullCardMatch[1];
    
    return undefined;
  };

  const extractFullReference = (sms: string): string | undefined => {
    const refMatch = sms.match(/REF\s*:?\s*(\w*\d+)/i);
    return refMatch?.[1];
  };

  const extractFullAccount = (sms: string): string | undefined => {
    const accMatch = sms.match(/A\/c\s*\w*(\d{4,})/i);
    return accMatch?.[1];
  };

  const clearSMSInput = () => {
    setSmsText('');
  };

  const showPrivacyInfo = () => {
    Alert.alert(
      '🔐 Privacy Protection',
      `✅ SMS processed on your device only\n` +
      `✅ No SMS text sent to our servers\n` +
      `✅ Only financial insights are synchronized\n` +
      `✅ You have complete control over your data\n\n` +
      `Processed: ${privacyStatus.totalSMSProcessed} SMS\n` +
      `Data points shared: ${privacyStatus.totalDataPointsShared} (no personal info)`,
      [{ text: 'Got it!' }]
    );
  };

  const showSampleSMS = () => {
    Alert.alert(
      '📱 Sample SMS Formats',
      `Our parser works with SMS from:\n\n` +
      `🏦 Banks: SBI, HDFC, ICICI, Axis, Kotak\n` +
      `📱 UPI: GPay, PhonePe, Paytm, Amazon Pay\n\n` +
      `Sample formats:\n` +
      `• "Rs.500 debited from A/c XX1234 at DOMINOS on 01-Jan-24"\n` +
      `• "Rs.200 paid to SWIGGY via UPI REF:123456789"\n` +
      `• "Amount Rs.1000 credited to A/c XX5678"`,
      [{ text: 'Understood' }]
    );
  };

  return (
    <ThemedView style={styles.container}>
      {/* Privacy Status Indicator */}
      <View style={styles.privacyIndicator}>
        <TouchableOpacity onPress={showPrivacyInfo} style={styles.privacyButton}>
          <Ionicons name="shield-checkmark" size={16} color="#4CAF50" />
          <ThemedText style={styles.privacyText}>Privacy Protected</ThemedText>
          <Ionicons name="information-circle-outline" size={16} color="#666" />
        </TouchableOpacity>
      </View>

      {/* SMS Input Section */}
      <View style={styles.inputSection}>
        <View style={styles.titleRow}>
          <ThemedText style={styles.sectionTitle}>📱 Paste Transaction SMS</ThemedText>
          <TouchableOpacity onPress={showSampleSMS} style={styles.helpButton}>
            <Ionicons name="help-circle-outline" size={20} color="#666" />
          </TouchableOpacity>
        </View>
        <ThemedText style={styles.subtitle}>
          Your SMS is processed locally and never sent to our servers
        </ThemedText>
        
        <TextInput
          style={styles.smsInput}
          placeholder="Paste your bank/UPI SMS here..."
          placeholderTextColor="#999"
          value={smsText}
          onChangeText={setSmsText}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <View style={styles.buttonRow}>
          <TouchableOpacity 
            onPress={clearSMSInput} 
            style={[styles.button, styles.clearButton]}
            disabled={!smsText.trim()}
          >
            <Ionicons name="trash-outline" size={20} color="#FF6B6B" />
            <ThemedText style={styles.clearButtonText}>Clear</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={processSMSWithPrivacy} 
            style={[styles.button, styles.processButton]}
            disabled={isProcessing || !smsText.trim()}
          >
            <Ionicons 
              name={isProcessing ? "hourglass-outline" : "shield-checkmark"} 
              size={20} 
              color="white" 
            />
            <ThemedText style={styles.processButtonText}>
              {isProcessing ? 'Processing...' : 'Process Safely'}
            </ThemedText>
          </TouchableOpacity>
        </View>
      </View>

      {/* Privacy Benefits */}
      <View style={styles.privacyBenefits}>
        <View style={styles.benefitItem}>
          <Ionicons name="phone-portrait" size={20} color="#4CAF50" />
          <ThemedText style={styles.benefitText}>Processed on your device</ThemedText>
        </View>
        <View style={styles.benefitItem}>
          <Ionicons name="cloud-offline" size={20} color="#4CAF50" />
          <ThemedText style={styles.benefitText}>SMS never leaves your phone</ThemedText>
        </View>
        <View style={styles.benefitItem}>
          <Ionicons name="eye-off" size={20} color="#4CAF50" />
          <ThemedText style={styles.benefitText}>Only insights are shared</ThemedText>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    marginVertical: 8,
    marginHorizontal: 16,
  },
  privacyIndicator: {
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  privacyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  privacyText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
    marginHorizontal: 8,
  },
  inputSection: {
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  helpButton: {
    padding: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  smsInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: 'white',
    minHeight: 80,
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    gap: 8,
  },
  clearButton: {
    backgroundColor: '#FFE5E5',
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  clearButtonText: {
    color: '#FF6B6B',
    fontWeight: '600',
  },
  processButton: {
    backgroundColor: '#4CAF50',
  },
  processButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  privacyBenefits: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
    gap: 12,
  },
  benefitText: {
    fontSize: 14,
    color: '#333',
  },
});