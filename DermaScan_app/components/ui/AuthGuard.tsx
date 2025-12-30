// components/ui/AuthGuard.tsx
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '../themed-text';
import { ThemedView } from '../themed-view';
import { useAuth } from '../../hooks/useAuth';

interface AuthGuardProps {
  children: React.ReactNode;
}

export default function AuthGuard({ children }: AuthGuardProps) {
  const { isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Use navigate with type assertion to bypass TypeScript error
      router.navigate('/login' as any);
    }
  }, [isLoading, isAuthenticated]);

  // Show loading screen while checking authentication
  if (isLoading) {
    return (
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.loadingContainer}
      >
        <ThemedView style={styles.loadingContent}>
          <Ionicons name="wallet" size={80} color="white" />
          <ThemedText type="title" style={styles.loadingTitle}>
            Smart Expense
          </ThemedText>
          <ThemedText type="default" style={styles.loadingText}>
            Loading your account...
          </ThemedText>
        </ThemedView>
      </LinearGradient>
    );
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <LinearGradient
        colors={['#667eea', '#764ba2']}
        style={styles.loadingContainer}
      >
        <ThemedView style={styles.loadingContent}>
          <Ionicons name="lock-closed" size={80} color="white" />
          <ThemedText type="title" style={styles.loadingTitle}>
            Authentication Required
          </ThemedText>
          <ThemedText type="default" style={styles.loadingText}>
            Redirecting to login...
          </ThemedText>
        </ThemedView>
      </LinearGradient>
    );
  }

  // Show the protected content if authenticated
  return <>{children}</>;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 40,
    borderRadius: 20,
  },
  loadingTitle: {
    color: 'white',
    marginTop: 20,
    textAlign: 'center',
  },
  loadingText: {
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 10,
    textAlign: 'center',
  },
});
