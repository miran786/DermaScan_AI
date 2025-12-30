// components/ui/charts/LineChart.tsx
import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { ThemedText } from '../../themed-text';
import { ThemedView } from '../../themed-view';
import { DailySpending } from '../../../utils/chartHelpers';

const screenWidth = Dimensions.get('window').width;

interface ExpenseLineChartProps {
  data: DailySpending[];
  title: string;
}

export default function ExpenseLineChart({ data, title }: ExpenseLineChartProps) {
  if (data.length === 0) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText type="subtitle" style={styles.title}>{title}</ThemedText>
        <View style={styles.emptyState}>
          <ThemedText type="default" style={styles.emptyText}>
            No spending data available
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  const chartData = {
    labels: data.map(item => item.date),
    datasets: [
      {
        data: data.map(item => item.amount),
        color: (opacity = 1) => `rgba(102, 126, 234, ${opacity})`, // Blue color
        strokeWidth: 3,
      },
    ],
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(102, 126, 234, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#667eea',
    },
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>{title}</ThemedText>
      
      <LineChart
        data={chartData}
        width={screenWidth - 60}
        height={220}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
        formatYLabel={(value) => `₹${parseInt(value)}`}
      />

      <View style={styles.insights}>
        <ThemedText type="default" style={styles.insightText}>
          📊 Showing spending patterns for the last 7 days
        </ThemedText>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    margin: 10,
    borderRadius: 12,
    elevation: 3,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  emptyState: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    opacity: 0.6,
  },
  insights: {
    marginTop: 10,
    padding: 10,
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    borderRadius: 8,
    alignItems: 'center',
  },
  insightText: {
    fontSize: 12,
    color: '#667eea',
  },
});
