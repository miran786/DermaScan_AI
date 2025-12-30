// components/ui/SMSInput.tsx - Complete Privacy-Safe Version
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
import { ParsedTransaction, CategoryType, PaymentMethodType, TransactionType } from '../../types';
import { SmartCategorizationEngine } from '../../services/categorizationEngine';
import { LocalStorageService } from '../../services/localStorageService';

interface SMSInputProps {
  onTransactionParsed: (transaction: ParsedTransaction & { 
    smartCategory?: CategoryType; 
    confidence?: number; 
    reason?: string;
    privacyReport?: string;
  }) => void;
}

export default function SMSInput({ onTransactionParsed }: SMSInputProps) {
  const [smsText, setSmsText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [lastParsedHash, setLastParsedHash] = useState<string>('');

  // 🔐 PRIVACY PROTECTION: Create hash for duplicate detection
  const createSMSHash = (sms: string): string => {
    let hash = 0;
    const cleanSMS = sms.trim().toLowerCase();
    for (let i = 0; i < cleanSMS.length; i++) {
      const char = cleanSMS.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36).substr(0, 12);
  };

  // 🔐 PRIVACY PROTECTION: Mask sensitive data
  const createPrivacySafeSMS = (originalSMS: string): string => {
    let safeSMS = originalSMS;
    
    // Mask account numbers (keep only last 4 digits)
    safeSMS = safeSMS.replace(/A\/c\s*\w*(\d{4,})/gi, (match, digits) => {
      const lastFour = digits.slice(-4);
      return `A/c XXXX${lastFour}`;
    });
    
    // Mask card numbers
    safeSMS = safeSMS.replace(/\*(\d{4})/g, '*XXXX');
    safeSMS = safeSMS.replace(/\b\d{4}\s*\d{4}\s*\d{4}\s*(\d{4})\b/g, 'XXXX-XXXX-XXXX-$1');
    
    // Mask reference numbers
    safeSMS = safeSMS.replace(/REF\s*:?\s*(\w*\d+)/gi, 'REF:XXXX');
    safeSMS = safeSMS.replace(/UTR\s*:?\s*(\w*\d+)/gi, 'UTR:XXXX');
    safeSMS = safeSMS.replace(/TXN\s*:?\s*(\w*\d+)/gi, 'TXN:XXXX');
    safeSMS = safeSMS.replace(/Transaction\s*ID\s*:?\s*(\w*\d+)/gi, 'Transaction ID:XXXX');
    
    // Mask long numbers
    safeSMS = safeSMS.replace(/\b\d{8,}\b/g, (match) => {
      if (match.length > 10) return 'XXXX****XXXX';
      return 'XXXXXXXX';
    });
    
    // Mask UPI IDs
    safeSMS = safeSMS.replace(/\b[\w.]+@[\w.]+/g, 'user@bank');
    
    return safeSMS;
  };

  // 🔐 PRIVACY REPORT: What was protected
  const generatePrivacyReport = (originalSMS: string): string => {
    const protections = [];
    
    if (/A\/c\s*\w*\d{4,}/i.test(originalSMS)) protections.push('Account numbers');
    if (/\*\d{4}|\b\d{4}\s*\d{4}\s*\d{4}\s*\d{4}\b/.test(originalSMS)) protections.push('Card numbers');
    if (/REF|UTR|TXN\s*:?\s*\w*\d+/i.test(originalSMS)) protections.push('Reference numbers');
    if (/\b\d{8,}\b/.test(originalSMS)) protections.push('Long numbers');
    if (/\b[\w.]+@[\w.]+/.test(originalSMS)) protections.push('UPI IDs');
    
    return protections.length > 0 
      ? `🔐 Protected: ${protections.join(', ')} were masked`
      : '🔐 No sensitive patterns detected';
  };

  // Enhanced SMS parsing
  const parseTransaction = (text: string): (ParsedTransaction & { 
    smartCategory?: CategoryType; 
    confidence?: number; 
    reason?: string;
    privacyReport?: string;
  }) | null => {
    try {
      // Create privacy-safe version immediately
      const maskedSMS = createPrivacySafeSMS(text);
      const privacyReport = generatePrivacyReport(text);

      // Enhanced parsing patterns
      const patterns = {
        amount: [
          /Rs\.?\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
          /INR\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
          /₹\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i
        ],
        type: [
          /(debited|debit|paid|spent|withdrawn|purchase|sent)/i,
          /(credited|credit|received|deposited|refund|added)/i,
          /(failed|declined|rejected)/i
        ],
        merchant: [
          /(?:at|to|from)\s+([A-Za-z0-9\s\-&.]+?)(?:\s+on|\s+UPI|\s+\*|\s+REF|\s+TXN|\s+dated)/i,
          /(?:to|from)\s+([A-Za-z0-9\s\-&.]+?)(?:\s+via|\s+using|\s+through)/i,
          /at\s+([A-Za-z0-9\s\-&.]+?)(?:\s+on|\s+dated|\s+\*)/i
        ],
        date: [
          /(\d{1,2}[-\/]\w{3}[-\/]\d{2,4})/i,
          /(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/i,
          /on\s+(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/i
        ],
        upi: /UPI|unified payments|PhonePe|Google Pay|GPay|Paytm|Amazon Pay/i,
        card: /\*\d{4}|card|visa|master|rupay/i,
      };

      // Extract amount
      let amount = 0;
      for (const pattern of patterns.amount) {
        const match = text.match(pattern);
        if (match) {
          amount = parseFloat(match[1].replace(/,/g, ''));
          break;
        }
      }

      // Extract transaction type
      let type: TransactionType = 'debit';
      for (const pattern of patterns.type) {
        const match = text.match(pattern);
        if (match) {
          const typeText = match[1].toLowerCase();
          if (typeText.includes('credit') || typeText.includes('received') || 
              typeText.includes('deposited') || typeText.includes('refund')) {
            type = 'credit';
          }
          break;
        }
      }

      // Extract merchant
      let merchant = 'Unknown Merchant';
      for (const pattern of patterns.merchant) {
        const match = text.match(pattern);
        if (match && match[1].trim().length > 2) {
          merchant = match[1].trim().replace(/\s+/g, ' ').substring(0, 50);
          break;
        }
      }

      // Handle special cases
      if (/ATM|cash withdrawal/i.test(text)) {
        merchant = 'ATM Withdrawal';
      } else if (/transfer|NEFT|RTGS|IMPS/i.test(text)) {
        merchant = 'Bank Transfer';
      }

      // Extract date
      let date = new Date().toLocaleDateString('en-IN');
      for (const pattern of patterns.date) {
        const match = text.match(pattern);
        if (match) {
          date = match[1];
          break;
        }
      }

      // Determine payment method
      let paymentMethod: PaymentMethodType = 'Bank';
      if (patterns.upi.test(text)) paymentMethod = 'UPI';
      else if (patterns.card.test(text)) paymentMethod = 'Card';
      else if (/ATM|cash/i.test(text)) paymentMethod = 'Cash';

      if (!amount || amount <= 0) {
        return null;
      }

      // 🧠 USE SMART CATEGORIZATION ENGINE
      const smartCategorization = SmartCategorizationEngine.categorizeTransaction(
        merchant,
        amount,
        text,
        'local-user'
      );

      // Learn transaction pattern
      SmartCategorizationEngine.detectTransactionPattern(
        merchant,
        amount,
        smartCategorization.category,
        new Date()
      );

      // Calculate confidence
      let confidence = 0.5;
      if (amount) confidence += 0.3;
      if (merchant !== 'Unknown Merchant') confidence += 0.3;
      if (date) confidence += 0.1;
      if (patterns.upi.test(text) || patterns.card.test(text)) confidence += 0.1;

      return {
        amount,
        type,
        merchant,
        category: smartCategorization.category,
        date,
        paymentMethod,
        rawSMS: maskedSMS, // 🔐 Store only masked version
        confidence: Math.min(confidence, 1.0),
        timestamp: new Date(),
        smartCategory: smartCategorization.category,
        reason: smartCategorization.reason,
        privacyReport
      };

    } catch (error) {
      console.error('Error parsing SMS:', error);
      return null;
    }
  };

  const handleParseSMS = async () => {
    if (!smsText.trim()) {
      Alert.alert('⚠️ Empty Input', 'Please paste your bank SMS message');
      return;
    }

    // Check for duplicate
    const smsHash = createSMSHash(smsText);
    if (smsHash === lastParsedHash) {
      Alert.alert('⚠️ Duplicate Transaction', 'This SMS has already been processed.');
      return;
    }

    setIsLoading(true);
    
    try {
      const parsed = parseTransaction(smsText);
      
      if (parsed && parsed.amount > 0) {
        // Remember this hash to prevent duplicates
        setLastParsedHash(smsHash);

        // Call the callback to handle saving
        onTransactionParsed(parsed);
        setSmsText('');
        
        // Show success message
        Alert.alert(
          '🧠 Smart Processing Complete!', 
          `✅ Transaction Processed:\n\n` +
          `💰 Amount: ₹${parsed.amount}\n` +
          `🏪 Merchant: ${parsed.merchant}\n` +
          `📂 AI Category: ${parsed.category}\n` +
          `💳 Method: ${parsed.paymentMethod}\n` +
          `🎯 AI Confidence: ${Math.round(parsed.confidence * 100)}%\n` +
          `🧠 Reason: ${parsed.reason}\n\n` +
          `${parsed.privacyReport}\n\n` +
          `🛡️ Your data is safe: Original SMS processed locally and never stored!`,
          [{ text: 'Excellent!', style: 'default' }]
        );
      } else {
        Alert.alert(
          '❌ Parsing Failed', 
          'Could not extract transaction details from this SMS.\n\n' +
          '✅ Supported formats:\n' +
          '• Bank debit/credit SMS\n' +
          '• UPI transaction messages\n' +
          '• Credit card notifications\n\n' +
          'Please check the SMS format or try a different message.',
          [{ text: 'Try Again', style: 'default' }]
        );
      }
    } catch (error) {
      Alert.alert('❌ Error', 'Failed to process transaction. Please try again.');
      console.error('SMS processing error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const showPrivacyInfo = () => {
    Alert.alert(
      '🔐 Complete Privacy Protection',
      '🛡️ How we protect your sensitive data:\n\n' +
      '✅ Local Processing Only:\n' +
      '• SMS parsed entirely on your device\n' +
      '• No data sent to external servers\n\n' +
      '✅ Data Masking:\n' +
      '• Account numbers: A/c XXXX1234\n' +
      '• Card numbers: *XXXX\n' +
      '• Reference numbers: REF:XXXX\n' +
      '• UPI IDs: user@bank\n' +
      '• Long numbers: XXXX****XXXX\n\n' +
      '✅ Smart Features:\n' +
      '• AI categorization (local)\n' +
      '• Duplicate detection (hash-based)\n' +
      '• Pattern learning (on-device)\n\n' +
      '🔒 Your sensitive information NEVER leaves your device!',
      [{ text: 'Understood', style: 'default' }]
    );
  };

  const loadSampleSMS = () => {
    const samples = [
      'Rs.450 debited from A/c XX1234 on 09-Oct-25 at SWIGGY BANGALORE UPI Ref 123456789. Avl Bal Rs.15,234.50',
      'Rs.1,200 spent on HDFC Bank Card XX3456 at AMAZON INDIA on 09-Oct-25. Info: 987654321',
      'You paid ₹350 to UBER INDIA via PhonePe UPI. Transaction ID: P123456789. UPI ID: driver@paytm',
      'Rs.5000 credited to your SBI A/c XX7890 on 09-Oct-25. Salary from TECH COMPANY. Ref: SAL123456'
    ];
    
    const randomSample = samples[Math.floor(Math.random() * samples.length)];
    setSmsText(randomSample);
    
    Alert.alert(
      '📱 Sample SMS Loaded',
      'A sample transaction SMS has been loaded. You can now test the privacy-safe parsing!',
      [{ text: 'Parse Now', onPress: handleParseSMS }]
    );
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.titleSection}>
          <ThemedText type="subtitle">🔐 Privacy-Safe SMS Parser</ThemedText>
          <ThemedText type="default" style={styles.subtitle}>
            Local processing • Data masking • AI categorization
          </ThemedText>
        </View>
        
        <TouchableOpacity 
          style={styles.privacyButton}
          onPress={showPrivacyInfo}
        >
          <Ionicons name="shield-checkmark" size={16} color="#34C759" />
          <ThemedText style={styles.privacyText}>🛡️ Privacy</ThemedText>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.banksRow}>
        {['🏦 SBI', '🏛️ HDFC', '🏢 ICICI', '⚡ Axis', '💼 Kotak', '📱 UPI Apps'].map((bank, index) => (
          <View key={index} style={styles.bankChip}>
            <ThemedText style={styles.bankText}>{bank}</ThemedText>
          </View>
        ))}
      </ScrollView>
      
      <TextInput
        style={styles.textInput}
        multiline
        numberOfLines={5}
        placeholder="Paste your bank/UPI SMS here or try a sample..."
        value={smsText}
        onChangeText={setSmsText}
        textAlignVertical="top"
        placeholderTextColor="#999"
      />
      
      <View style={styles.buttonRow}>
        <TouchableOpacity 
          style={[styles.parseButton, isLoading && styles.disabledButton]} 
          onPress={handleParseSMS}
          disabled={isLoading}
        >
          <Ionicons name="shield-checkmark" size={18} color="white" style={styles.buttonIcon} />
          <ThemedText type="defaultSemiBold" style={styles.buttonText}>
            {isLoading ? '🔐 Processing...' : '🚀 Parse Safely'}
          </ThemedText>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.sampleButton}
          onPress={loadSampleSMS}
        >
          <Ionicons name="flask" size={16} color="#667eea" />
        </TouchableOpacity>
      </View>

      <View style={styles.privacyHint}>
        <Ionicons name="lock-closed" size={14} color="#34C759" />
        <ThemedText type="default" style={styles.hint}>
          Your SMS data is processed locally and never sent to servers. Sensitive information is automatically masked.
        </ThemedText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    margin: 15,
    borderRadius: 15,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(52, 199, 89, 0.3)',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  titleSection: {
    flex: 1,
  },
  subtitle: {
    fontSize: 12,
    opacity: 0.8,
    marginTop: 4,
    color: '#34C759',
  },
  privacyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52, 199, 89, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(52, 199, 89, 0.3)',
    gap: 4,
  },
  privacyText: {
    fontSize: 11,
    color: '#34C759',
    fontWeight: '600',
  },
  banksRow: {
    marginBottom: 15,
  },
  bankChip: {
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 15,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(102, 126, 234, 0.2)',
  },
  bankText: {
    fontSize: 11,
    color: '#667eea',
    fontWeight: '500',
  },
  textInput: {
    borderWidth: 1.5,
    borderColor: '#34C759',
    borderRadius: 12,
    padding: 15,
    height: 120,
    fontSize: 14,
    marginBottom: 15,
    color: '#000',
    backgroundColor: 'rgba(52, 199, 89, 0.05)',
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 15,
  },
  parseButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#34C759',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
    elevation: 0,
  },
  buttonIcon: {
    marginRight: 6,
  },
  buttonText: {
    color: 'white',
    fontSize: 15,
  },
  sampleButton: {
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#667eea',
  },
  privacyHint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(52, 199, 89, 0.05)',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#34C759',
    gap: 8,
  },
  hint: {
    fontSize: 11,
    lineHeight: 16,
    color: '#34C759',
    fontWeight: '500',
    flex: 1,
  },
});
