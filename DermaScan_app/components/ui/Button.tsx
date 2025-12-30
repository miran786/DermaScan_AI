import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TextStyle, TouchableOpacity, TouchableOpacityProps, View, ViewStyle, useColorScheme } from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'link' | 'destructive';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends TouchableOpacityProps {
    title: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    fullWidth?: boolean;
    icon?: keyof typeof Ionicons.glyphMap;
    iconPosition?: 'left' | 'right';
    style?: ViewStyle;
    textStyle?: TextStyle;
}

export function Button({
    title,
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = false,
    icon,
    iconPosition = 'left',
    style,
    textStyle,
    disabled,
    ...props
}: ButtonProps) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'dark'];

    const getBackgroundColor = () => {
        if (disabled) return theme.muted;
        switch (variant) {
            case 'primary': return theme.primary;
            case 'secondary': return theme.secondary;
            case 'destructive': return theme.error;
            case 'outline': return 'transparent';
            case 'ghost': return 'transparent';
            case 'link': return 'transparent';
            default: return theme.primary;
        }
    };

    const getTextColor = () => {
        if (disabled) return theme.textSecondary;
        switch (variant) {
            case 'primary': return theme.primaryForeground;
            case 'secondary': return theme.secondaryForeground;
            case 'destructive': return '#FFFFFF';
            case 'outline': return theme.primary;
            case 'ghost': return theme.text;
            case 'link': return theme.primary;
            default: return '#FFFFFF';
        }
    };

    const getBorderColor = () => {
        if (variant === 'outline') return theme.border;
        return 'transparent';
    };

    const getPadding = () => {
        switch (size) {
            case 'sm': return { paddingVertical: Spacing.xs, paddingHorizontal: Spacing.md };
            case 'lg': return { paddingVertical: Spacing.md, paddingHorizontal: Spacing.xl };
            default: return { paddingVertical: Spacing.sm + 4, paddingHorizontal: Spacing.lg }; // md
        }
    };

    const getFontSize = () => {
        switch (size) {
            case 'sm': return Typography.small;
            case 'lg': return Typography.h3;
            default: return Typography.bodyBold;
        }
    };

    const iconSize = size === 'sm' ? 16 : size === 'lg' ? 24 : 20;

    return (
        <TouchableOpacity
            style={[
                styles.button,
                getPadding(),
                {
                    backgroundColor: getBackgroundColor(),
                    borderColor: getBorderColor(),
                    borderWidth: variant === 'outline' ? 1 : 0,
                    width: fullWidth ? '100%' : 'auto',
                    opacity: disabled ? 0.7 : 1,
                },
                style,
            ]}
            disabled={disabled || loading}
            activeOpacity={0.8}
            {...props}>
            {loading ? (
                <ActivityIndicator color={getTextColor()} size="small" />
            ) : (
                <View style={styles.content}>
                    {icon && iconPosition === 'left' && (
                        <Ionicons name={icon} size={iconSize} color={getTextColor()} style={{ marginRight: Spacing.sm }} />
                    )}
                    <Text style={[styles.text, getFontSize(), { color: getTextColor() }, variant === 'link' && styles.linkText, textStyle]}>
                        {title}
                    </Text>
                    {icon && iconPosition === 'right' && (
                        <Ionicons name={icon} size={iconSize} color={getTextColor()} style={{ marginLeft: Spacing.sm }} />
                    )}
                </View>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        textAlign: 'center',
    },
    linkText: {
        textDecorationLine: 'underline',
    },
});
