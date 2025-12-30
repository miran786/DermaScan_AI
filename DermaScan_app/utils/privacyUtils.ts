// utils/privacyUtils.ts - Privacy Protection Utilities
import CryptoJS from 'crypto-js';

export class PrivacyUtils {
  
  // 🔐 Create hash of SMS for duplicate detection (irreversible)
  static createSMSHash(sms: string): string {
    return CryptoJS.SHA256(sms.trim().toLowerCase()).toString().substring(0, 16);
  }
  
  // 🔐 Create masked SMS pattern for storage (removes sensitive data)
  static createMaskedSMSPattern(sms: string): string {
    let masked = sms;
    
    // Mask account numbers (keep only last 4 digits)
    masked = masked.replace(/A\/c\s*\w*(\d{4,})/gi, (match, digits) => {
      const lastFour = digits.slice(-4);
      return `A/c XXXX${lastFour}`;
    });
    
    // Mask card numbers (keep only last 4 digits)
    masked = masked.replace(/\*(\d{4})/g, '*XXXX');
    masked = masked.replace(/\b\d{4}\s*\d{4}\s*\d{4}\s*(\d{4})\b/g, 'XXXX-XXXX-XXXX-$1');
    
    // Mask reference numbers (keep pattern but mask digits)
    masked = masked.replace(/REF\s*:?\s*(\w*\d+)/gi, 'REF:XXXX');
    masked = masked.replace(/UTR\s*:?\s*(\w*\d+)/gi, 'UTR:XXXX');
    masked = masked.replace(/TXN\s*:?\s*(\w*\d+)/gi, 'TXN:XXXX');
    
    // Mask long numbers (potential phone/account numbers)
    masked = masked.replace(/\b\d{10,}\b/g, 'XXXXXXXXXX');
    
    // Mask UPI IDs (keep structure but mask details)
    masked = masked.replace(/\b\w+@\w+/g, 'user@bank');
    
    return masked;
  }
  
  // 🔐 Extract bank code safely (no sensitive info)
  static extractBankCode(sms: string): string | undefined {
    const bankPatterns = {
      'SBI': /SBI|State Bank/i,
      'HDFC': /HDFC/i,
      'ICICI': /ICICI/i,
      'AXIS': /AXIS/i,
      'KOTAK': /KOTAK/i,
      'PNB': /PNB|Punjab National/i,
      'BOI': /Bank of India/i,
      'CANARA': /CANARA/i,
    };
    
    for (const [code, pattern] of Object.entries(bankPatterns)) {
      if (pattern.test(sms)) {
        return code;
      }
    }
    
    // UPI Apps
    if (/PhonePe/i.test(sms)) return 'PHONEPE';
    if (/Google Pay|GPay/i.test(sms)) return 'GPAY';
    if (/Paytm/i.test(sms)) return 'PAYTM';
    if (/Amazon Pay/i.test(sms)) return 'AMAZONPAY';
    
    return undefined;
  }
  
  // 🔐 Create masked reference (safe to store)
  static createMaskedReference(sms: string): string | undefined {
    const refMatches = sms.match(/REF\s*:?\s*(\w*\d+)/gi);
    if (refMatches) {
      return 'REF-XXXX'; // Just indicate there was a reference
    }
    
    const utrMatches = sms.match(/UTR\s*:?\s*(\w*\d+)/gi);
    if (utrMatches) {
      return 'UTR-XXXX';
    }
    
    return undefined;
  }
  
  // 🔐 Detect if SMS contains sensitive info (for warnings)
  static containsSensitiveInfo(sms: string): {
    hasAccountNumber: boolean;
    hasCardNumber: boolean;
    hasReference: boolean;
    hasUPI: boolean;
  } {
    return {
      hasAccountNumber: /A\/c\s*\w*\d{4,}/i.test(sms),
      hasCardNumber: /\*\d{4}|\b\d{4}\s*\d{4}\s*\d{4}\s*\d{4}\b/.test(sms),
      hasReference: /REF|UTR|TXN\s*:?\s*\w*\d+/i.test(sms),
      hasUPI: /\w+@\w+/.test(sms)
    };
  }
  
  // 🔐 Generate privacy report
  static generatePrivacyReport(originalSMS: string, maskedPattern: string): string {
    const sensitive = this.containsSensitiveInfo(originalSMS);
    const protections = [];
    
    if (sensitive.hasAccountNumber) protections.push('Account numbers masked');
    if (sensitive.hasCardNumber) protections.push('Card numbers masked');
    if (sensitive.hasReference) protections.push('Reference numbers masked');
    if (sensitive.hasUPI) protections.push('UPI IDs masked');
    
    return protections.length > 0 
      ? `🔐 Protected: ${protections.join(', ')}`
      : '🔐 No sensitive data detected';
  }
}
