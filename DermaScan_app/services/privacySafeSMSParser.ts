// services/privacySafeSMSParser.ts - Fixed version
import { ParsedTransaction, CategoryType, PaymentMethodType, TransactionType } from '../types';

export class PrivacySafeSMSParser {
  
  // Create hash of SMS for duplicate detection
  static createSMSHash(sms: string): string {
    let hash = 0;
    const cleanSMS = sms.trim().toLowerCase();
    for (let i = 0; i < cleanSMS.length; i++) {
      const char = cleanSMS.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36).substr(0, 12);
  }

  // Create masked SMS pattern
  static createMaskedSMSPattern(sms: string): string {
    let masked = sms;
    
    // Mask account numbers
    masked = masked.replace(/A\/c\s*\w*(\d{4,})/gi, (match, digits) => {
      const lastFour = digits.slice(-4);
      return `A/c XXXX${lastFour}`;
    });
    
    // Mask card numbers
    masked = masked.replace(/\*(\d{4})/g, '*XXXX');
    masked = masked.replace(/\b\d{4}\s*\d{4}\s*\d{4}\s*(\d{4})\b/g, 'XXXX-XXXX-XXXX-$1');
    
    // Mask reference numbers
    masked = masked.replace(/REF\s*:?\s*(\w*\d+)/gi, 'REF:XXXX');
    masked = masked.replace(/UTR\s*:?\s*(\w*\d+)/gi, 'UTR:XXXX');
    masked = masked.replace(/TXN\s*:?\s*(\w*\d+)/gi, 'TXN:XXXX');
    
    // Mask long numbers
    masked = masked.replace(/\b\d{8,}\b/g, (match) => {
      if (match.length > 10) return 'XXXX****XXXX';
      return 'XXXXXXXX';
    });
    
    // Mask UPI IDs
    masked = masked.replace(/\b[\w.]+@[\w.]+/g, 'user@bank');
    
    return masked;
  }

  // Main parsing function
  static parseTransaction(sms: string): {
    success: boolean;
    transaction?: ParsedTransaction;
    privacyReport: string;
    error?: string;
  } {
    try {
      // Create privacy-safe versions
      const maskedSMS = this.createMaskedSMSPattern(sms);
      const privacyReport = this.generatePrivacyReport(sms, maskedSMS);
      
      // Parse essential data
      const amount = this.extractAmount(sms);
      const type = this.extractType(sms);
      const merchant = this.extractMerchant(sms);
      const date = this.extractDate(sms);
      const paymentMethod = this.extractPaymentMethod(sms);
      
      if (!amount || !type || !merchant) {
        return {
          success: false,
          error: 'Could not extract essential transaction data',
          privacyReport
        };
      }
      
      // Smart categorization
      const category = this.categorizeTransaction(merchant, amount);
      
      const transaction: ParsedTransaction = {
        amount,
        type,
        merchant,
        category,
        date: date || new Date().toLocaleDateString('en-IN'),
        paymentMethod: paymentMethod || 'Bank',
        rawSMS: maskedSMS, // ✅ Add the required rawSMS field
        confidence: this.calculateConfidence(sms, amount, type, merchant),
        timestamp: new Date()
      };
      
      return {
        success: true,
        transaction,
        privacyReport
      };
      
    } catch (error) {
      return {
        success: false,
        error: `Parsing failed: ${error}`,
        privacyReport: '🔐 SMS not processed due to error'
      };
    }
  }
  
  // Extract amount from SMS
  private static extractAmount(sms: string): number | null {
    const patterns = [
      /Rs\.?\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
      /INR\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i,
      /₹\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i
    ];
    
    for (const pattern of patterns) {
      const match = sms.match(pattern);
      if (match) {
        return parseFloat(match[1].replace(/,/g, ''));
      }
    }
    return null;
  }
  
  // Extract transaction type
  private static extractType(sms: string): TransactionType | null {
    const debitPatterns = /debited|debit|paid|spent|withdrawn|purchase/i;
    const creditPatterns = /credited|credit|received|deposited|refund/i;
    
    if (debitPatterns.test(sms)) return 'debit';
    if (creditPatterns.test(sms)) return 'credit';
    
    return null;
  }
  
  // Extract merchant name
  private static extractMerchant(sms: string): string | null {
    const patterns = [
      /(?:at|to|from)\s+([A-Za-z0-9\s\-&.]+?)(?:\s+on|\s+UPI|\s+\*|\s+REF|\s+TXN)/i,
      /(?:to|from)\s+([A-Za-z0-9\s\-&.]+?)(?:\s+via|\s+using)/i,
      /at\s+([A-Za-z0-9\s\-&.]+?)(?:\s+on|\s+dated)/i
    ];
    
    for (const pattern of patterns) {
      const match = sms.match(pattern);
      if (match && match[1].trim().length > 2) {
        return match[1].trim().replace(/\s+/g, ' ').substring(0, 50);
      }
    }
    
    if (/ATM|CASH/i.test(sms)) return 'ATM Withdrawal';
    if (/transfer/i.test(sms)) return 'Bank Transfer';
    
    return 'Unknown Merchant';
  }
  
  // Extract date
  private static extractDate(sms: string): string | null {
    const patterns = [
      /(\d{1,2}[-\/]\w{3}[-\/]\d{2,4})/i,
      /(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/i,
      /on\s+(\d{1,2}[-\/]\d{1,2}[-\/]\d{2,4})/i
    ];
    
    for (const pattern of patterns) {
      const match = sms.match(pattern);
      if (match) {
        return match[1];
      }
    }
    return null;
  }
  
  // Extract payment method
  private static extractPaymentMethod(sms: string): PaymentMethodType | null {
    if (/UPI|unified payments/i.test(sms)) return 'UPI';
    if (/card|visa|master|rupay/i.test(sms)) return 'Card';
    if (/ATM|cash/i.test(sms)) return 'Cash';
    return 'Bank';
  }
  
  // Smart categorization
  private static categorizeTransaction(merchant: string, amount: number): CategoryType {
    const merchantLower = merchant.toLowerCase();
    
    if (/swiggy|zomato|dominos|pizza|restaurant|food|cafe|starbucks|kfc|mcdonalds/i.test(merchantLower)) {
      return 'Food';
    }
    
    if (/uber|ola|taxi|petrol|fuel|parking|metro|transport/i.test(merchantLower)) {
      return 'Transport';
    }
    
    if (/amazon|flipkart|myntra|shop|store|mall|market/i.test(merchantLower)) {
      return 'Shopping';
    }
    
    if (/atm|cash|withdraw/i.test(merchantLower)) {
      return 'ATM/Cash';
    }
    
    if (amount <= 500) return 'Food';
    if (amount >= 2000 && amount % 500 === 0) return 'ATM/Cash';
    
    return 'Others';
  }
  
  // Calculate parsing confidence
  private static calculateConfidence(sms: string, amount: number | null, type: TransactionType | null, merchant: string | null): number {
    let confidence = 0;
    
    if (amount) confidence += 0.4;
    if (type) confidence += 0.3;
    if (merchant && merchant !== 'Unknown Merchant') confidence += 0.3;
    
    if (/REF|UTR|TXN/i.test(sms)) confidence += 0.05;
    if (/A\/c|account/i.test(sms)) confidence += 0.05;
    
    return Math.min(confidence, 1.0);
  }

  // Generate privacy report
  private static generatePrivacyReport(originalSMS: string, maskedPattern: string): string {
    const protections = [];
    
    if (/A\/c\s*\w*\d{4,}/i.test(originalSMS)) protections.push('Account numbers');
    if (/\*\d{4}|\b\d{4}\s*\d{4}\s*\d{4}\s*\d{4}\b/.test(originalSMS)) protections.push('Card numbers');
    if (/REF|UTR|TXN\s*:?\s*\w*\d+/i.test(originalSMS)) protections.push('Reference numbers');
    if (/\b\d{8,}\b/.test(originalSMS)) protections.push('Long numbers');
    if (/\b[\w.]+@[\w.]+/.test(originalSMS)) protections.push('UPI IDs');
    
    return protections.length > 0 
      ? `🔐 Protected: ${protections.join(', ')} were masked`
      : '🔐 No sensitive patterns detected';
  }
}
