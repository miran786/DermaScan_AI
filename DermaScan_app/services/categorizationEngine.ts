// services/categorizationEngine.ts
import { CategoryType } from '../types';

// Enhanced category data with keywords, patterns, and merchant learning
export interface CategoryRule {
  category: CategoryType;
  keywords: string[];
  merchants: string[];
  patterns: RegExp[];
  confidence: number;
  priority: number;
}

export interface MerchantLearning {
  merchant: string;
  category: CategoryType;
  confidence: number;
  frequency: number;
  lastSeen: string;
  userCorrected: boolean;
}

export interface TransactionPattern {
  id: string;
  merchantPattern: string;
  amountRange: { min: number; max: number };
  category: CategoryType;
  frequency: number;
  dayPattern?: number[]; // Days of week (0-6)
  confidence: number;
}

// Enhanced category rules with more intelligence
const ENHANCED_CATEGORY_RULES: CategoryRule[] = [
  // Food & Dining
  {
    category: 'Food',
    keywords: ['restaurant', 'food', 'cafe', 'pizza', 'burger', 'kitchen', 'dining', 'meal', 'eat', 'cook', 'chef', 'bakery', 'sweet', 'snack', 'lunch', 'dinner', 'breakfast'],
    merchants: ['swiggy', 'zomato', 'ubereats', 'dominos', 'pizzahut', 'kfc', 'mcdonalds', 'subway', 'starbucks', 'dunkin'],
    patterns: [
      /food|restaurant|cafe|dining|eat/i,
      /swiggy|zomato|uber.*eat/i,
      /pizza|burger|kitchen/i
    ],
    confidence: 0.9,
    priority: 1
  },
  
  // Transportation
  {
    category: 'Transport',
    keywords: ['uber', 'ola', 'taxi', 'auto', 'bus', 'metro', 'train', 'petrol', 'fuel', 'parking', 'toll', 'transport', 'cab', 'ride', 'travel'],
    merchants: ['uber', 'ola', 'rapido', 'namma yatri', 'indian oil', 'hp petrol', 'bharat petroleum'],
    patterns: [
      /uber|ola|taxi|cab|ride/i,
      /petrol|fuel|gas|diesel/i,
      /metro|bus|train|transport/i,
      /parking|toll/i
    ],
    confidence: 0.85,
    priority: 1
  },
  
  // Shopping
  {
    category: 'Shopping',
    keywords: ['amazon', 'flipkart', 'shop', 'store', 'mall', 'market', 'buy', 'purchase', 'retail', 'fashion', 'clothing', 'electronics', 'mobile', 'laptop'],
    merchants: ['amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'bigbasket', 'grofers', 'blinkit'],
    patterns: [
      /amazon|flipkart|myntra/i,
      /shop|store|mall|market/i,
      /electronics|mobile|laptop/i,
      /fashion|clothing|dress/i
    ],
    confidence: 0.8,
    priority: 2
  },
  
  // ATM/Cash
  {
    category: 'ATM/Cash',
    keywords: ['atm', 'cash', 'withdraw', 'withdrawal', 'bank', 'branch'],
    merchants: ['atm', 'bank of india', 'sbi', 'hdfc', 'icici', 'axis'],
    patterns: [
      /atm|cash|withdraw/i,
      /bank.*branch/i
    ],
    confidence: 0.95,
    priority: 1
  }
];

// Merchant learning database (in a real app, store in AsyncStorage or Firestore)
let merchantLearningDB: MerchantLearning[] = [];
let transactionPatterns: TransactionPattern[] = [];

export class SmartCategorizationEngine {
  
  // Main categorization function
  static categorizeTransaction(
    merchant: string, 
    amount: number, 
    description: string = '',
    userId: string
  ): { category: CategoryType; confidence: number; reason: string } {
    
    const merchantClean = merchant.toLowerCase().trim();
    const descriptionClean = description.toLowerCase().trim();
    const fullText = `${merchantClean} ${descriptionClean}`.toLowerCase();
    
    // Step 1: Check learned merchant patterns (highest priority)
    const learnedCategory = this.checkLearnedMerchants(merchantClean, userId);
    if (learnedCategory) {
      return {
        category: learnedCategory.category,
        confidence: learnedCategory.confidence,
        reason: `Learned from previous transactions with ${merchant}`
      };
    }
    
    // Step 2: Check transaction patterns
    const patternMatch = this.checkTransactionPatterns(merchantClean, amount);
    if (patternMatch) {
      return {
        category: patternMatch.category,
        confidence: patternMatch.confidence,
        reason: `Matches recurring transaction pattern`
      };
    }
    
    // Step 3: Enhanced rule-based matching
    const ruleMatches = this.matchCategoryRules(fullText, merchantClean);
    if (ruleMatches.length > 0) {
      // Sort by confidence and priority
      const bestMatch = ruleMatches.sort((a, b) => 
        (b.confidence * b.priority) - (a.confidence * a.priority)
      )[0];
      
      return {
        category: bestMatch.category,
        confidence: bestMatch.confidence,
        reason: `Matched keywords and merchant patterns`
      };
    }
    
    // Step 4: Fuzzy merchant matching
    const fuzzyMatch = this.fuzzyMerchantMatch(merchantClean);
    if (fuzzyMatch) {
      return {
        category: fuzzyMatch.category,
        confidence: fuzzyMatch.confidence,
        reason: `Similar to known merchant: ${fuzzyMatch.matchedMerchant}`
      };
    }
    
    // Step 5: Amount-based heuristics
    const amountCategory = this.categorizeByAmount(amount);
    if (amountCategory) {
      return {
        category: amountCategory.category,
        confidence: amountCategory.confidence,
        reason: `Amount-based categorization`
      };
    }
    
    // Default fallback
    return {
      category: 'Others',
      confidence: 0.3,
      reason: 'No matching patterns found'
    };
  }
  
  // Check learned merchant patterns
  private static checkLearnedMerchants(merchant: string, userId: string): MerchantLearning | null {
    const learned = merchantLearningDB.find(item => 
      item.merchant.toLowerCase().includes(merchant) || 
      merchant.includes(item.merchant.toLowerCase())
    );
    
    if (learned && learned.confidence > 0.7) {
      // Update frequency
      learned.frequency += 1;
      learned.lastSeen = new Date().toISOString();
      return learned;
    }
    
    return null;
  }
  
  // Check transaction patterns
// Fix in services/categorizationEngine.ts - Line 183-195

  // Check transaction patterns
  private static checkTransactionPatterns(merchant: string, amount: number): TransactionPattern | null {
    const pattern = transactionPatterns.find(pattern => {
      const merchantMatch = merchant.includes(pattern.merchantPattern.toLowerCase());
      const amountMatch = amount >= pattern.amountRange.min && amount <= pattern.amountRange.max;
      return merchantMatch && amountMatch && pattern.confidence > 0.6;
    });
    
    return pattern || null; // Convert undefined to null
  }

  
  // Enhanced rule matching
  private static matchCategoryRules(fullText: string, merchant: string): CategoryRule[] {
    const matches: CategoryRule[] = [];
    
    for (const rule of ENHANCED_CATEGORY_RULES) {
      let matchScore = 0;
      let totalChecks = 0;
      
      // Check keywords
      const keywordMatches = rule.keywords.filter(keyword => 
        fullText.includes(keyword.toLowerCase())
      ).length;
      matchScore += (keywordMatches / rule.keywords.length) * 0.4;
      totalChecks += 0.4;
      
      // Check merchants
      const merchantMatches = rule.merchants.filter(ruleMerchant => 
        merchant.includes(ruleMerchant.toLowerCase()) || 
        ruleMerchant.toLowerCase().includes(merchant)
      ).length;
      if (rule.merchants.length > 0) {
        matchScore += (merchantMatches / rule.merchants.length) * 0.4;
        totalChecks += 0.4;
      }
      
      // Check patterns
      const patternMatches = rule.patterns.filter(pattern => 
        pattern.test(fullText)
      ).length;
      if (rule.patterns.length > 0) {
        matchScore += (patternMatches / rule.patterns.length) * 0.2;
        totalChecks += 0.2;
      }
      
      const finalConfidence = (matchScore / totalChecks) * rule.confidence;
      
      if (finalConfidence > 0.3) {
        matches.push({
          ...rule,
          confidence: finalConfidence
        });
      }
    }
    
    return matches;
  }
  
  // Fuzzy string matching for similar merchants
  private static fuzzyMerchantMatch(merchant: string): { 
    category: CategoryType; 
    confidence: number; 
    matchedMerchant: string; 
  } | null {
    const knownMerchants = [
      ...ENHANCED_CATEGORY_RULES.flatMap(rule => 
        rule.merchants.map(m => ({ merchant: m, category: rule.category }))
      ),
      ...merchantLearningDB.map(m => ({ merchant: m.merchant, category: m.category }))
    ];
    
    for (const known of knownMerchants) {
      const similarity = this.calculateStringSimilarity(merchant, known.merchant);
      if (similarity > 0.7) {
        return {
          category: known.category,
          confidence: similarity * 0.8, // Reduce confidence for fuzzy matches
          matchedMerchant: known.merchant
        };
      }
    }
    
    return null;
  }
  
  // Simple string similarity calculation
  private static calculateStringSimilarity(str1: string, str2: string): number {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const distance = this.levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
  }
  
  // Levenshtein distance for fuzzy matching
  private static levenshteinDistance(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1).fill(null).map(() => 
      Array(str1.length + 1).fill(null)
    );
    
    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
    
    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,     // deletion
          matrix[j - 1][i] + 1,     // insertion
          matrix[j - 1][i - 1] + indicator // substitution
        );
      }
    }
    
    return matrix[str2.length][str1.length];
  }
  
  // Amount-based categorization heuristics
  private static categorizeByAmount(amount: number): { 
    category: CategoryType; 
    confidence: number; 
  } | null {
    // Small amounts often food/transport
    if (amount <= 500) {
      return { category: 'Food', confidence: 0.4 };
    }
    
    // Medium amounts often shopping
    if (amount <= 5000) {
      return { category: 'Shopping', confidence: 0.3 };
    }
    
    // Large round amounts often ATM
    if (amount >= 1000 && amount % 500 === 0) {
      return { category: 'ATM/Cash', confidence: 0.6 };
    }
    
    return null;
  }
  
  // Learn from user corrections
  static learnFromUserCorrection(
    merchant: string, 
    originalCategory: CategoryType,
    correctedCategory: CategoryType,
    confidence: number,
    userId: string
  ): void {
    const merchantClean = merchant.toLowerCase().trim();
    
    // Find existing learning entry
    const existingIndex = merchantLearningDB.findIndex(item => 
      item.merchant === merchantClean
    );
    
    if (existingIndex !== -1) {
      // Update existing entry
      const existing = merchantLearningDB[existingIndex];
      existing.category = correctedCategory;
      existing.confidence = Math.min(existing.confidence + 0.1, 0.95);
      existing.frequency += 1;
      existing.userCorrected = true;
      existing.lastSeen = new Date().toISOString();
    } else {
      // Create new learning entry
      merchantLearningDB.push({
        merchant: merchantClean,
        category: correctedCategory,
        confidence: Math.min(confidence + 0.2, 0.85),
        frequency: 1,
        lastSeen: new Date().toISOString(),
        userCorrected: true
      });
    }
    
    console.log(`Learned: ${merchant} → ${correctedCategory}`);
  }
  
  // Detect and learn transaction patterns
  static detectTransactionPattern(
    merchant: string,
    amount: number,
    category: CategoryType,
    timestamp: Date
  ): void {
    const merchantClean = merchant.toLowerCase().trim();
    const dayOfWeek = timestamp.getDay();
    
    // Find similar transactions
    const existingPattern = transactionPatterns.find(pattern =>
      pattern.merchantPattern === merchantClean &&
      Math.abs(amount - ((pattern.amountRange.min + pattern.amountRange.max) / 2)) < 100
    );
    
    if (existingPattern) {
      // Update existing pattern
      existingPattern.frequency += 1;
      existingPattern.confidence = Math.min(existingPattern.confidence + 0.05, 0.9);
      existingPattern.amountRange.min = Math.min(existingPattern.amountRange.min, amount * 0.9);
      existingPattern.amountRange.max = Math.max(existingPattern.amountRange.max, amount * 1.1);
      
      if (!existingPattern.dayPattern) {
        existingPattern.dayPattern = [];
      }
      if (!existingPattern.dayPattern.includes(dayOfWeek)) {
        existingPattern.dayPattern.push(dayOfWeek);
      }
    } else if (merchantLearningDB.find(m => m.merchant === merchantClean && m.frequency >= 2)) {
      // Create new pattern for recurring merchants
      transactionPatterns.push({
        id: `pattern_${Date.now()}`,
        merchantPattern: merchantClean,
        amountRange: { min: amount * 0.9, max: amount * 1.1 },
        category,
        frequency: 1,
        dayPattern: [dayOfWeek],
        confidence: 0.6
      });
    }
  }
  
  // Get learning statistics
  static getLearningStats() {
    return {
      totalMerchantsLearned: merchantLearningDB.length,
      patternsDetected: transactionPatterns.length,
      averageConfidence: merchantLearningDB.reduce((sum, item) => sum + item.confidence, 0) / merchantLearningDB.length || 0,
      mostFrequentMerchants: merchantLearningDB
        .sort((a, b) => b.frequency - a.frequency)
        .slice(0, 5)
        .map(item => ({ merchant: item.merchant, category: item.category, frequency: item.frequency }))
    };
  }
  
  // Export learning data (for backup/sync)
  static exportLearningData() {
    return {
      merchants: merchantLearningDB,
      patterns: transactionPatterns,
      exportDate: new Date().toISOString()
    };
  }
  
  // Import learning data (for restore/sync)
  static importLearningData(data: any) {
    if (data.merchants) {
      merchantLearningDB = [...merchantLearningDB, ...data.merchants];
      // Remove duplicates
      merchantLearningDB = merchantLearningDB.filter((item, index, self) => 
        index === self.findIndex(t => t.merchant === item.merchant)
      );
    }
    
    if (data.patterns) {
      transactionPatterns = [...transactionPatterns, ...data.patterns];
      // Remove duplicates
      transactionPatterns = transactionPatterns.filter((item, index, self) => 
        index === self.findIndex(t => t.merchantPattern === item.merchantPattern)
      );
    }
  }
}
