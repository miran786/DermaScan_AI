import { Container } from '@/components/ui/Container';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { FIREBASE_DB } from '@/firebaseConfig';
import { useAuth } from '@/hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, limit, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, useColorScheme } from 'react-native';

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];
  const [recentScans, setRecentScans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(FIREBASE_DB, 'scans'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'desc'),
      limit(5)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const scans = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setRecentScans(scans);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching recent scans:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const renderScanCard = ({ item }: { item: any }) => (
    <View style={[styles.scanCard, { backgroundColor: theme.surface }]}>
      <View style={styles.scanIconContainer}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.scanThumbnail} />
        ) : (
          <Ionicons name="image-outline" size={24} color={theme.textSecondary} />
        )}
      </View>
      <View style={styles.scanInfo}>
        <Text style={[styles.scanDate, { color: theme.text }]}>
          {item.timestamp ? new Date(item.timestamp.toDate()).toLocaleDateString() : 'Unknown Date'}
        </Text>
        <Text style={[styles.scanStatus, { color: item.status === 'Analyzed' ? theme.success : theme.warning }]}>
          {item.status || 'Pending'}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
    </View>
  );

  return (
    <Container useSafeArea={true} style={{ backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.textSecondary }]}>Welcome back,</Text>
            <Text style={[styles.userName, { color: theme.text }]}>{user?.displayName || 'Patient'}</Text>
          </View>
          <View style={styles.headerIcon}>
            <Ionicons name="notifications-outline" size={24} color={theme.text} />
          </View>
        </View>

        {/* Start Scan Card */}
        <TouchableOpacity
          style={[styles.heroCard, { backgroundColor: theme.primary }]}
          onPress={() => router.push('/modal')}
          activeOpacity={0.9}
        >
          <View style={styles.heroContent}>
            <View style={styles.heroTextContainer}>
              <Text style={[styles.heroTitle, { color: theme.primaryForeground }]}>Analyze your{'\n'}skin now</Text>
              <Text style={[styles.heroSubtitle, { color: theme.primaryForeground }]}>Get instant AI insights</Text>
              <View style={[styles.heroButton, { backgroundColor: theme.surface }]}>
                <Text style={[styles.heroButtonText, { color: theme.text }]}>Start Scan</Text>
                <Ionicons name="arrow-forward" size={16} color={theme.text} />
              </View>
            </View>
            <View style={styles.heroIcon}>
              <Ionicons name="scan-circle" size={100} color={theme.primaryForeground} style={{ opacity: 0.8 }} />
            </View>
          </View>
        </TouchableOpacity>

        {/* Daily Tip */}
        <View style={[styles.tipCard, { backgroundColor: theme.secondary }]}>
          <View style={styles.tipIcon}>
            <Ionicons name="bulb" size={24} color={theme.secondaryForeground} />
          </View>
          <View style={styles.tipContent}>
            <Text style={[styles.tipTitle, { color: theme.secondaryForeground }]}>Daily Tip</Text>
            <Text style={[styles.tipText, { color: theme.secondaryForeground }]}>
              Stay hydrated! Drinking water helps maintain skin elasticity and reduces dryness.
            </Text>
          </View>
        </View>

        {/* Recent Scans */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Activity</Text>
          <TouchableOpacity>
            <Text style={[styles.seeAll, { color: theme.primary }]}>See All</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator size="small" color={theme.primary} />
        ) : recentScans.length > 0 ? (
          <View style={styles.scansList}>
            {recentScans.map((scan) => (
              <React.Fragment key={scan.id}>
                {renderScanCard({ item: scan })}
              </React.Fragment>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No scans yet. Start your first scan above!</Text>
          </View>
        )}

      </ScrollView>
    </Container>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  greeting: {
    ...Typography.body,
  },
  userName: {
    ...Typography.h2,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    height: 180,
    overflow: 'hidden',
  },
  heroContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: '100%',
  },
  heroTextContainer: {
    justifyContent: 'space-between',
    flex: 1,
  },
  heroTitle: {
    ...Typography.h2,
    lineHeight: 28,
  },
  heroSubtitle: {
    ...Typography.body,
    opacity: 0.8,
    marginBottom: Spacing.sm,
  },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
  heroButtonText: {
    ...Typography.caption,
    fontWeight: 'bold',
  },
  heroIcon: {
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: -20,
  },
  tipCard: {
    flexDirection: 'row',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
    alignItems: 'flex-start',
  },
  tipIcon: {
    marginRight: Spacing.md,
    marginTop: 2,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    ...Typography.bodyBold,
    marginBottom: 2,
  },
  tipText: {
    ...Typography.caption,
    lineHeight: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
  },
  seeAll: {
    ...Typography.caption,
    fontWeight: 'bold',
  },
  scansList: {
    gap: Spacing.sm,
  },
  scanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
  scanIconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: Spacing.md,
  },
  scanThumbnail: {
    width: '100%',
    height: '100%',
  },
  scanInfo: {
    flex: 1,
  },
  scanDate: {
    ...Typography.bodyBold,
  },
  scanStatus: {
    ...Typography.caption,
  },
  emptyState: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.body,
    textAlign: 'center',
  },
});