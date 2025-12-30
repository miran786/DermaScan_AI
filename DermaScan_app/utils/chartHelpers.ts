// utils/chartHelpers.ts
import { Transaction, CategoryType } from '../types';

export interface CategoryData {
  name: string;
  population: number;
  color: string;
  legendFontColor: string;
  legendFontSize: number;
}

export interface DailySpending {
  date: string;
  amount: number;
}

export interface MonthlySpending {
  month: string;
  amount: number;
}

// Category colors for consistent theming
export const CATEGORY_COLORS: { [key in CategoryType]: string } = {
  'Food': '#FF6B6B',
  'Transport': '#4ECDC4', 
  'Shopping': '#45B7D1',
  'ATM/Cash': '#96CEB4',
  'Others': '#FFEAA7'
};

// Safe date parsing function
const parseTransactionDate = (transaction: Transaction): Date => {
  try {
    // Try timestamp first
    if (transaction.timestamp) {
      const date = new Date(transaction.timestamp);
      if (!isNaN(date.getTime())) {
        return date;
      }
    }
    
    // Try createdAt
    if (transaction.createdAt) {
      const date = new Date(transaction.createdAt);
      if (!isNaN(date.getTime())) {
        return date;
      }
    }
    
    // Try parsing the date field (from SMS)
    if (transaction.date) {
      // Handle different date formats
      let dateStr = transaction.date;
      
      // Convert DD-MMM-YY to proper format
      if (dateStr.includes('-')) {
        const parts = dateStr.split('-');
        if (parts.length === 3) {
          const day = parts[0].padStart(2, '0');
          const month = parts[1];
          let year = parts[2];
          
          // Convert 2-digit year to 4-digit
          if (year.length === 2) {
            const currentYear = new Date().getFullYear();
            const century = Math.floor(currentYear / 100) * 100;
            year = (parseInt(year) + century).toString();
          }
          
          // Convert month abbreviation to number
          const monthMap: { [key: string]: string } = {
            'Jan': '01', 'Feb': '02', 'Mar': '03', 'Apr': '04',
            'May': '05', 'Jun': '06', 'Jul': '07', 'Aug': '08',
            'Sep': '09', 'Oct': '10', 'Nov': '11', 'Dec': '12'
          };
          
          const monthNum = monthMap[month] || '01';
          dateStr = `${year}-${monthNum}-${day}`;
        }
      }
      
      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) {
        return date;
      }
    }
    
    // Fallback to current date
    console.warn('Could not parse transaction date, using current date');
    return new Date();
  } catch (error) {
    console.warn('Error parsing transaction date:', error);
    return new Date();
  }
};

// Get spending by category for pie chart
export const getCategorySpending = (transactions: Transaction[]): CategoryData[] => {
  const categoryTotals: { [key in CategoryType]?: number } = {};
  
  transactions.forEach(transaction => {
    if (transaction.type === 'debit') {
      categoryTotals[transaction.category] = (categoryTotals[transaction.category] || 0) + transaction.amount;
    }
  });

  return Object.entries(categoryTotals).map(([category, amount]) => ({
    name: category,
    population: amount || 0,
    color: CATEGORY_COLORS[category as CategoryType],
    legendFontColor: '#333',
    legendFontSize: 12,
  }));
};

// Get daily spending for line chart (last 7 days)
export const getDailySpending = (transactions: Transaction[]): DailySpending[] => {
  const dailyTotals: { [date: string]: number } = {};
  
  // Get last 7 days
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    return date.toISOString().split('T')[0];
  }).reverse();

  // Initialize with zeros
  last7Days.forEach(date => {
    dailyTotals[date] = 0;
  });

  transactions.forEach(transaction => {
    if (transaction.type === 'debit') {
      try {
        const transactionDate = parseTransactionDate(transaction);
        const transactionDateStr = transactionDate.toISOString().split('T')[0];
        
        if (dailyTotals.hasOwnProperty(transactionDateStr)) {
          dailyTotals[transactionDateStr] += transaction.amount;
        }
      } catch (error) {
        console.warn('Error processing transaction for daily spending:', error);
      }
    }
  });

  return last7Days.map(date => ({
    date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
    amount: dailyTotals[date] || 0
  }));
};

// Get monthly spending for bar chart (last 6 months)
export const getMonthlySpending = (transactions: Transaction[]): MonthlySpending[] => {
  const monthlyTotals: { [month: string]: number } = {};
  
  // Get last 6 months
  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    return date.toISOString().substring(0, 7); // YYYY-MM format
  }).reverse();

  // Initialize with zeros
  last6Months.forEach(month => {
    monthlyTotals[month] = 0;
  });

  transactions.forEach(transaction => {
    if (transaction.type === 'debit') {
      try {
        const transactionDate = parseTransactionDate(transaction);
        const transactionMonth = transactionDate.toISOString().substring(0, 7);
        
        if (monthlyTotals.hasOwnProperty(transactionMonth)) {
          monthlyTotals[transactionMonth] += transaction.amount;
        }
      } catch (error) {
        console.warn('Error processing transaction for monthly spending:', error);
      }
    }
  });

  return last6Months.map(month => ({
    month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short' }),
    amount: monthlyTotals[month] || 0
  }));
};

// Calculate insights
export const calculateInsights = (transactions: Transaction[]) => {
  const debits = transactions.filter(t => t.type === 'debit');
  const credits = transactions.filter(t => t.type === 'credit');
  
  const totalSpent = debits.reduce((sum, t) => sum + t.amount, 0);
  const totalReceived = credits.reduce((sum, t) => sum + t.amount, 0);
  const netBalance = totalReceived - totalSpent;
  
  // Average daily spending (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const recent30DayDebits = debits.filter(t => {
    try {
      const transactionDate = parseTransactionDate(t);
      return transactionDate >= thirtyDaysAgo;
    } catch {
      return false;
    }
  });
  
  const avgDailySpending = recent30DayDebits.reduce((sum, t) => sum + t.amount, 0) / 30;
  
  // Most spent category
  const categorySpending = getCategorySpending(transactions);
  const topCategory = categorySpending.reduce((max, cat) => 
    cat.population > max.population ? cat : max, 
    { name: 'Others', population: 0 }
  );

  return {
    totalSpent,
    totalReceived,
    netBalance,
    avgDailySpending,
    topCategory: topCategory.name,
    topCategoryAmount: topCategory.population,
    transactionCount: transactions.length
  };
};
