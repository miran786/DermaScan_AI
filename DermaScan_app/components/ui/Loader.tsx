import { Colors } from '@/constants/theme';
import React from 'react';
import { ActivityIndicator, StyleSheet, View, useColorScheme } from 'react-native';

interface LoaderProps {
    size?: 'small' | 'large';
    color?: string;
    overlay?: boolean;
}

export function Loader({ size = 'large', color, overlay = false }: LoaderProps) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'dark'];

    const indicatorColor = color || theme.primary;

    if (overlay) {
        return (
            <View style={[styles.overlay, { backgroundColor: theme.overlay }]}>
                <View style={[styles.container, { backgroundColor: theme.surface }]}>
                    <ActivityIndicator size={size} color={indicatorColor} />
                </View>
            </View>
        );
    }

    return (
        <View style={styles.centered}>
            <ActivityIndicator size={size} color={indicatorColor} />
        </View>
    );
}

const styles = StyleSheet.create({
    overlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
    },
    container: {
        padding: 20,
        borderRadius: 12,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
