import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Container } from '@/components/ui/Container';
import { Header } from '@/components/ui/Header';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { FIREBASE_AUTH } from '@/firebaseConfig';
import { useAuth } from '@/hooks/useAuth';
import { signOut } from 'firebase/auth';
import React from 'react';
import { Alert, StyleSheet, Text, View, useColorScheme } from 'react-native';

export default function AccountScreen() {
  const { user } = useAuth();
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'dark'];

  const handleLogout = async () => {
    try {
      await signOut(FIREBASE_AUTH);
      // The redirect will be handled by the layout
    } catch (error) {
      console.error(error);
      Alert.alert('Logout Error', 'Something went wrong.');
    }
  };

  return (
    <Container useSafeArea={false}>
      <Header title="Account" />

      <View style={styles.content}>
        <Card style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Avatar
              initials={user?.email?.charAt(0)}
              size={80}
            />
          </View>
          <Text style={[styles.emailText, { color: theme.text }]}>{user?.email}</Text>
          <Text style={[styles.roleText, { color: theme.textSecondary }]}>Patient</Text>
        </Card>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>Settings</Text>
          <Card variant="flat" style={styles.menuCard}>
            <Button
              title="Notifications"
              variant="ghost"
              icon="notifications-outline"
              style={styles.menuItem}
              textStyle={styles.menuItemText}
              onPress={() => { }}
            />
            <Button
              title="Privacy & Security"
              variant="ghost"
              icon="shield-checkmark-outline"
              style={styles.menuItem}
              textStyle={styles.menuItemText}
              onPress={() => { }}
            />
            <Button
              title="Help & Support"
              variant="ghost"
              icon="help-circle-outline"
              style={styles.menuItem}
              textStyle={styles.menuItemText}
              onPress={() => { }}
            />
          </Card>
        </View>

        <View style={styles.actions}>
          <Button
            title="Logout"
            onPress={handleLogout}
            variant="destructive"
            icon="log-out-outline"
            fullWidth
          />
        </View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  avatarContainer: {
    marginBottom: Spacing.md,
  },
  emailText: {
    ...Typography.h3,
    marginBottom: Spacing.xs,
  },
  roleText: {
    ...Typography.body,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Spacing.md,
    marginLeft: Spacing.xs,
  },
  menuCard: {
    padding: 0,
  },
  menuItem: {
    justifyContent: 'flex-start',
    paddingHorizontal: Spacing.md,
  },
  menuItemText: {
    ...Typography.body,
    fontWeight: '500',
  },
  actions: {
    marginTop: 'auto',
  },
});