import { Colors, Spacing, Typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View, useColorScheme } from 'react-native';
import { Button } from './Button';

interface EmptyStateProps {
    icon?: keyof typeof Ionicons.glyphMap;
    title: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
}

export function EmptyState({ icon = 'document-text-outline', title, description, actionLabel, onAction }: EmptyStateProps) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'dark'];

    return (
        <View style={styles.container}>
            <View style={[styles.iconContainer, { backgroundColor: theme.surfaceHighlight }]}>
                <Ionicons name={icon} size={48} color={theme.primary} />
            </View>
            <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
            {description && (
                <Text style={[styles.description, { color: theme.textSecondary }]}>{description}</Text>
            )}
            {actionLabel && onAction && (
                <Button
                    title={actionLabel}
                    onPress={onAction}
                    style={styles.button}
                    variant="secondary"
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: Spacing.xl,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.lg,
    },
    title: {
        ...Typography.h3,
        textAlign: 'center',
        marginBottom: Spacing.sm,
    },
    description: {
        ...Typography.body,
        textAlign: 'center',
        marginBottom: Spacing.xl,
    },
    button: {
        minWidth: 150,
    },
});
