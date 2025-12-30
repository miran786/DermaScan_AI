import { Colors, Spacing } from '@/constants/theme';
import React from 'react';
import { StyleSheet, View, ViewProps, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ContainerProps extends ViewProps {
    children: React.ReactNode;
    useSafeArea?: boolean;
    centered?: boolean;
}

export function Container({
    children,
    useSafeArea = true,
    centered = false,
    style,
    ...props
}: ContainerProps) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'dark'];

    const Wrapper = useSafeArea ? SafeAreaView : View;

    return (
        <Wrapper
            style={[
                styles.container,
                { backgroundColor: theme.background },
                centered && styles.centered,
                style,
            ]}
            {...props}>
            <View style={styles.content}>{children}</View>
        </Wrapper>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: Spacing.lg,
    },
    centered: {
        justifyContent: 'center',
        alignItems: 'center',
    },
});
