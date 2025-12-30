import React from 'react';
import { Box, Typography, Paper, Grid, Chip } from '@mui/material';
import { Medication, WaterDrop, Lightbulb, MedicalServices } from '@mui/icons-material';

const TreatmentOptions = ({ treatments = [] }) => {
    // Default mock data
    const displayTreatments = treatments.length > 0 ? treatments : [
        {
            category: 'Topical Treatments',
            icon: WaterDrop,
            color: 'blue',
            options: [
                { name: 'Moisturizers and emollients', effectiveness: 'Essential', prescription: false },
                { name: 'Topical corticosteroids', effectiveness: 'High', prescription: true },
                { name: 'Calcineurin inhibitors', effectiveness: 'High', prescription: true },
                { name: 'PDE4 inhibitors', effectiveness: 'Medium', prescription: true },
            ],
        },
        {
            category: 'Oral Medications',
            icon: Medication,
            color: 'purple',
            options: [
                { name: 'Antihistamines', effectiveness: 'Medium', prescription: false },
                { name: 'Antibiotics (if infected)', effectiveness: 'High', prescription: true },
                { name: 'Immunosuppressants', effectiveness: 'High', prescription: true },
                { name: 'Biologics (severe cases)', effectiveness: 'Very High', prescription: true },
            ],
        },
        {
            category: 'Lifestyle & Home Remedies',
            icon: Lightbulb,
            color: 'green',
            options: [
                { name: 'Daily moisturizing routine', effectiveness: 'High', prescription: false },
                { name: 'Avoid triggers (stress, allergens)', effectiveness: 'High', prescription: false },
                { name: 'Lukewarm baths with oatmeal', effectiveness: 'Medium', prescription: false },
                { name: 'Humidifier use in dry climates', effectiveness: 'Medium', prescription: false },
            ],
        },
        {
            category: 'Advanced Therapies',
            icon: MedicalServices,
            color: 'orange',
            options: [
                { name: 'Phototherapy (light therapy)', effectiveness: 'High', prescription: true },
                { name: 'Wet wrap therapy', effectiveness: 'High', prescription: false },
                { name: 'Behavioral therapy for itch', effectiveness: 'Medium', prescription: false },
            ],
        },
    ];

    const getColorSx = (color) => {
        switch (color) {
            case 'blue': return { bg: 'info.light', border: 'info.main', icon: 'info.main', text: 'info.dark' };
            case 'purple': return { bg: '#f3e8ff', border: '#d8b4fe', icon: '#9333ea', text: '#6b21a8' }; // Custom purple
            case 'green': return { bg: 'success.light', border: 'success.main', icon: 'success.main', text: 'success.dark' };
            case 'orange': return { bg: 'warning.light', border: 'warning.main', icon: 'warning.main', text: 'warning.dark' };
            default: return { bg: 'grey.50', border: 'grey.200', icon: 'text.primary', text: 'text.primary' };
        }
    };

    const getEffectivenessColor = (eff) => {
        switch (eff) {
            case 'Very High': return 'success';
            case 'High': return 'info';
            case 'Medium': return 'warning';
            case 'Essential': return 'primary';
            default: return 'default';
        }
    };

    return (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'grey.200' }}>
            <Typography variant="h6" fontWeight="bold" color="text.primary" gutterBottom sx={{ mb: 3 }}>
                Treatment Options
            </Typography>

            <Grid container spacing={3}>
                {displayTreatments.map((treatment, index) => {
                    const Icon = treatment.icon || MedicalServices;
                    const colors = getColorSx(treatment.color);

                    return (
                        <Grid item xs={12} lg={6} key={index}>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 2.5,
                                    borderRadius: 2,
                                    border: '1px solid',
                                    borderColor: colors.border,
                                    bgcolor: colors.bg,
                                    height: '100%',
                                    // opacity: 0.8 - Removed
                                }}
                            >
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                                    <Icon sx={{ color: colors.icon }} />
                                    <Typography variant="subtitle1" fontWeight="bold" sx={{ color: colors.text }}>
                                        {treatment.category}
                                    </Typography>
                                </Box>

                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                    {treatment.options.map((option, optIndex) => (
                                        <Paper
                                            key={optIndex}
                                            elevation={0}
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                p: 1.5,
                                                bgcolor: 'background.paper',
                                                border: '1px solid',
                                                borderColor: 'grey.200',
                                                borderRadius: 1.5
                                            }}
                                        >
                                            <Box>
                                                <Typography variant="body2" color="text.primary" fontWeight="medium">
                                                    {option.name}
                                                </Typography>
                                                {option.prescription && (
                                                    <Typography variant="caption" color="text.primary">
                                                        Requires prescription
                                                    </Typography>
                                                )}
                                            </Box>
                                            <Chip
                                                label={option.effectiveness}
                                                size="small"
                                                color={getEffectivenessColor(option.effectiveness)}
                                                variant="outlined" // Outlined for cleaner look inside card
                                                sx={{ height: 20, fontSize: '0.7rem' }}
                                            />
                                        </Paper>
                                    ))}
                                </Box>
                            </Paper>
                        </Grid>
                    );
                })}
            </Grid>

            <Paper
                elevation={0}
                sx={{
                    mt: 3,
                    p: 2,
                    bgcolor: 'warning.light',
                    border: '1px solid',
                    borderColor: 'warning.main',
                    borderRadius: 2,
                    // opacity: 0.7 - Removed
                }}
            >
                <Typography variant="subtitle2" sx={{ color: 'text.primary', mb: 1, fontWeight: 'bold' }}>
                    Important Notes
                </Typography>
                <Box component="ul" sx={{ m: 0, pl: 2, color: 'text.primary' }}>
                    <Typography component="li" variant="body2">Always consult with a dermatologist before starting any treatment</Typography>
                    <Typography component="li" variant="body2">Treatment effectiveness varies by individual and severity</Typography>
                    <Typography component="li" variant="body2">Combination therapy often provides best results</Typography>
                    <Typography component="li" variant="body2">Long-term management typically requires ongoing care</Typography>
                </Box>
            </Paper>
        </Paper>
    );
};

export default TreatmentOptions;
