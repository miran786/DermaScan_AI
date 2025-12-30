import { Colors, Typography } from '@/constants/theme';
import React from 'react';
import { Image, StyleSheet, Text, View, useColorScheme } from 'react-native';

interface AvatarProps {
    uri?: string | null;
    initials?: string;
    size?: number;
}

export function Avatar({ uri, initials, size = 40 }: AvatarProps) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'dark'];

    const borderRadius = size / 2;
    const fontSize = size * 0.4;

    if (uri) {
        return (
            <Image
                source={{ uri }}
                style={{ width: size, height: size, borderRadius }}
            />
        );
    }

    return (
        <View
            style={[
                styles.container,
                {
                    width: size,
                    height: size,
                    borderRadius,
                    backgroundColor: theme.primary,
                },
            ]}>
            <Text style={[styles.text, { fontSize, color: theme.primaryForeground }]}>
                {initials?.slice(0, 2).toUpperCase() || '?'}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    text: {
        ...Typography.bodyBold,
    },
});
