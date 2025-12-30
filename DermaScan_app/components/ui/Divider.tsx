import { Colors, Spacing } from '@/constants/theme';
import React from 'react';
import { View, ViewStyle, useColorScheme } from 'react-native';

interface DividerProps {
    orientation?: 'horizontal' | 'vertical';
    spacing?: number;
    style?: ViewStyle;
}

export function Divider({ orientation = 'horizontal', spacing = Spacing.md, style }: DividerProps) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'dark'];

    const dividerStyle =
        orientation === 'horizontal'
            ? {
                height: 1,
                width: '100%' as const,
                marginVertical: spacing,
            }
            : {
                width: 1,
                height: '100%' as const,
                marginHorizontal: spacing,
            };

    return (
        <View
            style={[
                dividerStyle,
                { backgroundColor: theme.border },
                style,
            ]}
        />
    );
}
