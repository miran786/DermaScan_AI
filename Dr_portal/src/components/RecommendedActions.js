import React from 'react';
import { Box, Typography, Paper, Chip } from '@mui/material';
import { CalendarToday, Phone, Description, ShoppingBag, WarningAmber } from '@mui/icons-material';

const RecommendedActions = ({ severity }) => {
    const getActions = (sev) => {
        switch (sev?.toLowerCase()) {
            case 'severe':
            case 'high':
                return [
                    {
                        icon: Phone,
                        title: 'Seek Immediate Medical Attention',
                        description: 'Contact a dermatologist or healthcare provider as soon as possible',
                        priority: 'urgent',
                        color: 'error',
                    },
                    {
                        icon: WarningAmber,
                        title: 'Avoid Scratching',
                        description: 'Keep affected area clean and avoid scratching to prevent infection',
                        priority: 'high',
                        color: 'warning',
                    },
                    {
                        icon: Description,
                        title: 'Document Symptoms',
                        description: 'Take photos and note any changes to share with your healthcare provider',
                        priority: 'medium',
                        color: 'info',
                    },
                ];
            case 'moderate':
                return [
                    {
                        icon: CalendarToday,
                        title: 'Schedule Dermatologist Appointment',
                        description: 'Book a consultation within the next 1-2 weeks',
                        priority: 'high',
                        color: 'warning',
                    },
                    {
                        icon: ShoppingBag,
                        title: 'Start Basic Care',
                        description: 'Use gentle, fragrance-free moisturizers and avoid known irritants',
                        priority: 'medium',
                        color: 'info',
                    },
                    {
                        icon: Description,
                        title: 'Track Triggers',
                        description: 'Keep a diary of potential triggers and symptom patterns',
                        priority: 'medium',
                        color: 'info',
                    },
                ];
            case 'mild':
                return [
                    {
                        icon: ShoppingBag,
                        title: 'Try Over-the-Counter Treatment',
                        description: 'Use moisturizers and mild hydrocortisone cream as needed',
                        priority: 'medium',
                        color: 'info',
                    },
                    {
                        icon: CalendarToday,
                        title: 'Monitor Condition',
                        description: 'Track symptoms for 1-2 weeks; see doctor if no improvement',
                        priority: 'medium',
                        color: 'info',
                    },
                    {
                        icon: Description,
                        title: 'Lifestyle Adjustments',
                        description: 'Identify and avoid potential triggers like harsh soaps or allergens',
                        priority: 'low',
                        color: 'success',
                    },
                ];
            default:
                return [];
        }
    };

    const actions = getActions(severity);

    const getColorSx = (color) => {
        switch (color) {
            case 'error':
            case 'red':
                return { bg: 'error.light', border: 'error.main', icon: 'error.main', badge: 'error' };
            case 'warning':
            case 'orange':
                return { bg: 'warning.light', border: 'warning.main', icon: 'warning.main', badge: 'warning' };
            case 'info':
            case 'blue':
                return { bg: 'info.light', border: 'info.main', icon: 'info.main', badge: 'info' };
            case 'success':
            case 'green':
                return { bg: 'success.light', border: 'success.main', icon: 'success.main', badge: 'success' };
            default:
                return { bg: 'grey.50', border: 'grey.300', icon: 'text.primary', badge: 'default' };
        }
    };

    return (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'grey.200' }}>
            <Typography variant="h6" fontWeight="bold" color="text.primary" gutterBottom>
                Recommended Next Steps
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {actions.map((action, index) => {
                    const Icon = action.icon;
                    const colors = getColorSx(action.color);

                    return (
                        <Paper
                            key={index}
                            elevation={0}
                            sx={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                gap: 2,
                                p: 2,
                                borderRadius: 2,
                                border: '1px solid',
                                borderColor: colors.border,
                                bgcolor: colors.bg,
                                // opacity: 0.8 - Removed
                            }}
                        >
                            <Box sx={{ p: 1, bgcolor: 'background.paper', borderRadius: 1, display: 'flex' }}>
                                <Icon sx={{ color: colors.icon }} />
                            </Box>
                            <Box sx={{ flex: 1 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                    <Typography variant="subtitle1" fontWeight="bold" color="text.primary">
                                        {action.title}
                                    </Typography>
                                    <Chip
                                        label={action.priority}
                                        size="small"
                                        color={colors.badge}
                                        sx={{ height: 20, fontSize: '0.7rem', textTransform: 'capitalize' }}
                                    />
                                </Box>
                                <Typography variant="body2" color="text.primary">
                                    {action.description}
                                </Typography>
                            </Box>
                        </Paper>
                    );
                })}
            </Box>

            {(severity?.toLowerCase() === 'severe' || severity?.toLowerCase() === 'high') && (
                <Paper
                    elevation={0}
                    sx={{
                        mt: 2,
                        p: 2,
                        bgcolor: 'error.light',
                        border: '1px solid',
                        borderColor: 'error.main',
                        borderRadius: 2
                    }}
                >
                    <Typography variant="body2" sx={{ color: 'text.primary' }}>
                        <strong>⚠️ Important:</strong> If you experience severe pain, signs of infection (pus,
                        warmth, spreading redness), fever, or rapid worsening of symptoms, seek emergency medical care.
                    </Typography>
                </Paper>
            )}
        </Paper>
    );
};

export default RecommendedActions;
