import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, TouchableOpacity, View, ViewStyle, useColorScheme } from 'react-native';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
    icon?: keyof typeof Ionicons.glyphMap;
    rightIcon?: keyof typeof Ionicons.glyphMap;
    onRightIconPress?: () => void;
    containerStyle?: ViewStyle;
    isPassword?: boolean;
}

export function Input({
    label,
    error,
    icon,
    rightIcon,
    onRightIconPress,
    containerStyle,
    style,
    isPassword,
    secureTextEntry,
    ...props
}: InputProps) {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'dark'];
    const [isFocused, setIsFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const isSecure = isPassword && !showPassword;

    return (
        <View style={[styles.container, containerStyle]}>
            {label && <Text style={[styles.label, { color: theme.text }]}>{label}</Text>}
            <View
                style={[
                    styles.inputContainer,
                    {
                        backgroundColor: theme.surface,
                        borderColor: error
                            ? theme.error
                            : isFocused
                                ? theme.primary
                                : theme.border,
                        borderWidth: isFocused ? 2 : 1,
                    },
                ]}>
                {icon && (
                    <Ionicons
                        name={icon}
                        size={20}
                        color={isFocused ? theme.primary : theme.icon}
                        style={styles.icon}
                    />
                )}
                <TextInput
                    style={[
                        styles.input,
                        { color: theme.text },
                        icon ? { paddingLeft: 40 } : {},
                        (rightIcon || isPassword) ? { paddingRight: 40 } : {},
                        style,
                    ]}
                    placeholderTextColor={theme.muted}
                    selectionColor={theme.primary}
                    secureTextEntry={isSecure || secureTextEntry}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    {...props}
                />
                {isPassword ? (
                    <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                        style={styles.rightIcon}>
                        <Ionicons
                            name={showPassword ? 'eye-off' : 'eye'}
                            size={20}
                            color={theme.icon}
                        />
                    </TouchableOpacity>
                ) : rightIcon ? (
                    <TouchableOpacity onPress={onRightIconPress} style={styles.rightIcon}>
                        <Ionicons name={rightIcon} size={20} color={theme.icon} />
                    </TouchableOpacity>
                ) : null}
            </View>
            {error && <Text style={[styles.error, { color: theme.error }]}>{error}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.md,
        width: '100%',
    },
    label: {
        ...Typography.small,
        fontWeight: '500',
        marginBottom: Spacing.xs,
        marginLeft: Spacing.xs,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: BorderRadius.md,
        height: 56,
        overflow: 'hidden',
    },
    input: {
        flex: 1,
        height: '100%',
        paddingHorizontal: Spacing.md,
        ...Typography.body,
    },
    icon: {
        position: 'absolute',
        left: Spacing.md,
        zIndex: 1,
    },
    rightIcon: {
        position: 'absolute',
        right: Spacing.md,
        zIndex: 1,
        padding: Spacing.xs,
    },
    error: {
        ...Typography.caption,
        marginTop: Spacing.xs,
        marginLeft: Spacing.xs,
    },
});
