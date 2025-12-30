import AsyncStorage from '@react-native-async-storage/async-storage';
import { PrivacyStatus, Transaction } from '../types';

const TRANSACTIONS_KEY = 'transactions';
const PRIVACY_STATUS_KEY = 'privacy_status';

export const LocalStorageService = {
  async saveTransaction(transaction: Transaction): Promise<void> {
    try {
      const existing = await this.getTransactions();
      const updated = [...existing, transaction];
      await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving transaction:', error);
    }
  },

  async getTransactions(): Promise<Transaction[]> {
    try {
      const json = await AsyncStorage.getItem(TRANSACTIONS_KEY);
      return json ? JSON.parse(json) : [];
    } catch (error) {
      console.error('Error getting transactions:', error);
      return [];
    }
  },

  async clearTransactions(): Promise<void> {
    try {
      await AsyncStorage.removeItem(TRANSACTIONS_KEY);
    } catch (error) {
      console.error('Error clearing transactions:', error);
    }
  },

  async savePrivacyStatus(status: PrivacyStatus): Promise<void> {
    try {
      await AsyncStorage.setItem(PRIVACY_STATUS_KEY, status);
    } catch (error) {
      console.error('Error saving privacy status:', error);
    }
  },

  async getPrivacyStatus(): Promise<PrivacyStatus | null> {
    try {
      return (await AsyncStorage.getItem(PRIVACY_STATUS_KEY)) as PrivacyStatus | null;
    } catch (error) {
      console.error('Error getting privacy status:', error);
      return null;
    }
  }
};