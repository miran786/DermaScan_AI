import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View, useColorScheme } from 'react-native';

interface BadgeProps {
    label: string;
    variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
}

export function Badge({ label, variant = 'default' }: BadgeProps) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'dark'];

    const getColors = () => {
        switch (variant) {
            case 'success': return { bg: theme.success + '20', text: theme.success };
            case 'warning': return { bg: theme.warning + '20', text: theme.warning };
            case 'error': return { bg: theme.error + '20', text: theme.error };
            case 'info': return { bg: theme.info + '20', text: theme.info };
            default: return { bg: theme.muted + '20', text: theme.textSecondary };
        }
    };

    const { bg, text } = getColors();

    return (
        <View style={[styles.container, { backgroundColor: bg }]}>
            <Text style={[styles.text, { color: text }]}>{label}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: 2,
        borderRadius: BorderRadius.full,
        alignSelf: 'flex-start',
    },
    text: {
        ...Typography.caption,
        fontWeight: '600',
    },
});
