export type CategoryType = 'Food' | 'Transport' | 'Shopping' | 'Health' | 'Education' | 'Entertainment' | 'Other';

export type PaymentMethodType = 'Cash' | 'Card' | 'UPI' | 'Bank Transfer';

export type TransactionType = 'credit' | 'debit';

export interface Transaction {
  id: string;
  amount: number;
  category: CategoryType;
  date: Date;
  description: string;
  type: TransactionType;
  paymentMethod: PaymentMethodType;
  merchantName?: string;
  timestamp?: number;
  createdAt?: number;
}

export interface ParsedTransaction extends Transaction {
  originalSms?: string;
  confidenceScore?: number;
}

export type PrivacyStatus = 'secure' | 'processing' | 'exposed';

export interface FirebaseTransaction extends Transaction {
  userId: string;
  synced: boolean;
}