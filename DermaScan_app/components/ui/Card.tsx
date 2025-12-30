import { BorderRadius, Colors, Shadows, Spacing } from '@/constants/theme';
import React from 'react';
import { Pressable, StyleSheet, View, ViewStyle, useColorScheme } from 'react-native';

interface CardProps {
    children: React.ReactNode;
    style?: ViewStyle;
    variant?: 'elevated' | 'outlined' | 'flat';
    onPress?: () => void;
}

export function Card({ children, style, variant = 'elevated', onPress }: CardProps) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'dark'];

    const getBackgroundColor = () => {
        return theme.surface;
    };

    const getBorderColor = () => {
        if (variant === 'outlined') return theme.border;
        return 'transparent';
    };

    const getShadow = () => {
        if (variant === 'elevated') return Shadows.sm;
        return {};
    };

    const Container = onPress ? Pressable : View;

    return (
        <Container
            onPress={onPress}
            style={({ pressed }: { pressed: boolean }) => [
                styles.card,
                {
                    backgroundColor: getBackgroundColor(),
                    borderColor: getBorderColor(),
                    borderWidth: variant === 'outlined' ? 1 : 0,
                    opacity: pressed && onPress ? 0.9 : 1,
                },
                getShadow(),
                style,
            ]}>
            {children}
        </Container>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        marginBottom: Spacing.md,
        overflow: 'hidden',
    },
});
