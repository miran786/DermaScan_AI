// components/ui/charts/MiniChart.tsx
import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { ThemedText } from '../../themed-text';
import { ThemedView } from '../../themed-view';

const screenWidth = Dimensions.get('window').width;

interface MiniChartProps {
  title: string;
  value: string;
  data: number[];
  labels: string[];
  color: string;
  backgroundColor: string;
  icon?: string;
}

export default function MiniChart({ 
  title, 
  value, 
  data, 
  labels, 
  color, 
  backgroundColor,
  icon 
}: MiniChartProps) {
  const chartData = {
    labels: labels.slice(-7), // Last 7 data points
    datasets: [
      {
        data: data.slice(-7),
        color: () => color,
        strokeWidth: 2,
      },
    ],
  };

  const chartConfig = {
    backgroundColor: 'transparent',
    backgroundGradientFrom: 'transparent',
    backgroundGradientTo: 'transparent',
    decimalPlaces: 0,
    color: () => color,
    labelColor: () => 'transparent', // Hide labels for mini chart
    style: {
      borderRadius: 8,
    },
    propsForDots: {
      r: '3',
      strokeWidth: '1',
      stroke: color,
    },
    withHorizontalLabels: false,
    withVerticalLabels: false,
  };

  return (
    <ThemedView style={[styles.container, { backgroundColor }]}>
      <View style={styles.header}>
        <View style={styles.titleSection}>
          <ThemedText type="default" style={styles.title}>
            {title}
          </ThemedText>
          <ThemedText type="defaultSemiBold" style={[styles.value, { color }]}>
            {value}
          </ThemedText>
        </View>
        
        <View style={styles.chartSection}>
          <LineChart
            data={chartData}
            width={100}
            height={60}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
            withDots={false}
            withShadow={false}
            transparent={true}
          />
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    padding: 12,
    margin: 4,
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    flex: 1,
    minWidth: 160,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleSection: {
    flex: 1,
  },
  title: {
    fontSize: 12,
    opacity: 0.8,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  chartSection: {
    alignItems: 'flex-end',
  },
  chart: {
    borderRadius: 8,
  },
});
