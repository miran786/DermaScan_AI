import { Colors, Spacing, Typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface HeaderProps {
    title?: string;
    showBack?: boolean;
    rightAction?: React.ReactNode;
    transparent?: boolean;
}

export function Header({ title, showBack = false, rightAction, transparent = false }: HeaderProps) {
    const router = useRouter();
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'dark'];

    return (
        <SafeAreaView edges={['top']} style={[styles.safeArea, !transparent && { backgroundColor: theme.background }]}>
            <View style={[styles.container, !transparent && { borderBottomColor: theme.border, borderBottomWidth: 1 }]}>
                <View style={styles.left}>
                    {showBack && (
                        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={24} color={theme.text} />
                        </TouchableOpacity>
                    )}
                </View>

                <View style={styles.center}>
                    {title && <Text style={[styles.title, { color: theme.text }]}>{title}</Text>}
                </View>

                <View style={styles.right}>
                    {rightAction}
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        zIndex: 10,
    },
    container: {
        height: 56,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.md,
    },
    left: {
        width: 40,
        alignItems: 'flex-start',
    },
    center: {
        flex: 1,
        alignItems: 'center',
    },
    right: {
        width: 40,
        alignItems: 'flex-end',
    },
    backButton: {
        padding: Spacing.xs,
        marginLeft: -Spacing.xs,
    },
    title: {
        ...Typography.h3,
        textAlign: 'center',
    },
});
