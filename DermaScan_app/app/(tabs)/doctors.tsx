import { Container } from '@/components/ui/Container';
import { BorderRadius, Colors, Spacing, Typography } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View, useColorScheme } from 'react-native';

const DOCTORS = [
    {
        id: '1',
        name: 'Mr. Alex Santoni',
        specialty: 'Dermatologist',
        rating: 4.9,
        experience: '14+',
        price: 150,
        success: '160+',
        image: 'https://i.pravatar.cc/150?u=alex', // Placeholder
    },
    {
        id: '2',
        name: 'Dr. John Doe',
        specialty: 'Skin Specialist',
        rating: 5.0,
        experience: '10+',
        price: 100,
        success: '150+',
        image: 'https://i.pravatar.cc/150?u=john', // Placeholder
    },
    {
        id: '3',
        name: 'Dr. David Moses',
        specialty: 'Dermatologist',
        rating: 4.7,
        experience: '8+',
        price: 120,
        success: '100+',
        image: 'https://i.pravatar.cc/150?u=david', // Placeholder
    },
];

export default function DoctorsScreen() {
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'light'];

    const renderDoctorCard = ({ item }: { item: any }) => (
        <View style={[styles.doctorCard, { backgroundColor: theme.surface }]}>
            <View style={styles.cardTop}>
                <View>
                    <Text style={[styles.doctorName, { color: theme.text }]}>{item.name}</Text>
                    <Text style={[styles.doctorSpecialty, { color: theme.textSecondary }]}>{item.specialty}</Text>
                </View>
                <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={12} color={theme.text} />
                    <Text style={styles.ratingText}>{item.rating}</Text>
                </View>
            </View>

            <View style={styles.cardMiddle}>
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{item.experience} Years of{'\n'}Experience</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={[styles.statValue, { color: theme.text }]}>${item.price}</Text>
                        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Per Visit</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={[styles.statValue, { color: theme.text }]}>{item.success}</Text>
                        <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Success Story</Text>
                    </View>
                </View>
                {/* Image would go here, absolute positioned or flexed */}
                <View style={styles.doctorImagePlaceholder}>
                    <Ionicons name="person" size={40} color={theme.textSecondary} />
                </View>
            </View>

            <View style={styles.cardBottom}>
                <Text style={[styles.bookText, { color: theme.text }]}>Book an appointment</Text>
                <TouchableOpacity style={[styles.bookButton, { backgroundColor: theme.primary }]}>
                    <Ionicons name="chevron-forward" size={20} color={theme.primaryForeground} />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <Container useSafeArea={true} style={{ backgroundColor: theme.background }}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.text} />
                </TouchableOpacity>
                <View style={styles.headerActions}>
                    <TouchableOpacity style={styles.iconButton}>
                        <Ionicons name="notifications-outline" size={24} color={theme.text} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconButton}>
                        <Ionicons name="search-outline" size={24} color={theme.text} />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.titleSection}>
                <Text style={[styles.pageTitle, { color: theme.text }]}>Choose your{'\n'}doctor</Text>
                <TouchableOpacity style={styles.filterButton}>
                    <Ionicons name="options-outline" size={20} color={theme.text} />
                </TouchableOpacity>
            </View>

            <View style={styles.tagsRow}>
                <View style={[styles.tag, { backgroundColor: theme.primary }]}>
                    <Text style={[styles.tagText, { color: theme.primaryForeground }]}>× Near My House</Text>
                </View>
                <View style={[styles.tag, { backgroundColor: theme.primary }]}>
                    <Text style={[styles.tagText, { color: theme.primaryForeground }]}>× Dermatologist</Text>
                </View>
            </View>

            <FlatList
                data={DOCTORS}
                renderItem={renderDoctorCard}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />
        </Container>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.lg,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerActions: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    iconButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    titleSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.md,
    },
    pageTitle: {
        ...Typography.h1,
    },
    filterButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    tagsRow: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.lg,
        marginBottom: Spacing.xl,
        gap: Spacing.sm,
    },
    tag: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: BorderRadius.full,
    },
    tagText: {
        ...Typography.caption,
        fontWeight: '600',
    },
    listContent: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: 100,
    },
    doctorCard: {
        borderRadius: BorderRadius.xl,
        padding: Spacing.lg,
        marginBottom: Spacing.lg,
    },
    cardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: Spacing.lg,
    },
    doctorName: {
        ...Typography.h3,
        marginBottom: 4,
    },
    doctorSpecialty: {
        ...Typography.caption,
    },
    ratingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: BorderRadius.full,
        gap: 4,
    },
    ratingText: {
        ...Typography.caption,
        fontWeight: 'bold',
    },
    cardMiddle: {
        flexDirection: 'row',
        marginBottom: Spacing.lg,
        position: 'relative',
    },
    statsRow: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingRight: 60, // Space for image
    },
    statItem: {
        justifyContent: 'center',
    },
    statValue: {
        ...Typography.h3,
        marginBottom: 4,
    },
    statLabel: {
        ...Typography.caption,
        fontSize: 10,
    },
    doctorImagePlaceholder: {
        position: 'absolute',
        right: 0,
        bottom: 0,
        width: 50,
        height: 50,
        backgroundColor: '#eee',
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardBottom: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#F8F9F7', // Light bg for footer
        marginHorizontal: -Spacing.lg,
        marginBottom: -Spacing.lg,
        padding: Spacing.md,
        paddingHorizontal: Spacing.lg,
        borderBottomLeftRadius: BorderRadius.xl,
        borderBottomRightRadius: BorderRadius.xl,
    },
    bookText: {
        ...Typography.bodyBold,
    },
    bookButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
