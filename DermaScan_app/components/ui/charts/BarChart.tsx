// components/ui/charts/BarChartGifted.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { ThemedText } from '../../themed-text';
import { ThemedView } from '../../themed-view';
import { MonthlySpending } from '../../../utils/chartHelpers';

interface ExpenseBarChartProps {
  data: MonthlySpending[];
  title: string;
}

export default function ExpenseBarChartGifted({ data, title }: ExpenseBarChartProps) {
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

  const chartData = data.map((item, index) => ({
    value: item.amount,
    label: item.month,
    frontColor: `rgba(255, 107, 107, ${0.7 + index * 0.05})`, // Gradient effect
    spacing: 6,
    labelWidth: 50,
    labelTextStyle: { color: '#333', fontSize: 12 },
  }));

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle" style={styles.title}>{title}</ThemedText>
      
      <View style={styles.chartContainer}>
        <BarChart
          data={chartData}
          barWidth={35}
          spacing={20}
          roundedTop={true}
          roundedBottom={false}
          hideRules={false}
          xAxisThickness={1}
          yAxisThickness={1}
          yAxisTextStyle={{ color: '#333' }}
          yAxisLabelPrefix="₹"
          noOfSections={4}
          maxValue={Math.max(...data.map(d => d.amount)) * 1.2}
          height={200}
          showGradient={true}
          gradientColor={'rgba(255, 107, 107, 0.2)'}
        />
      </View>

      <View style={styles.insights}>
        <ThemedText type="default" style={styles.insightText}>
          📈 Monthly spending trends for the last 6 months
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
  chartContainer: {
    alignItems: 'center',
    paddingVertical: 10,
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
    backgroundColor: 'rgba(255, 107, 107, 0.1)',
    borderRadius: 8,
    alignItems: 'center',
  },
  insightText: {
    fontSize: 12,
    color: '#FF6B6B',
  },
});
