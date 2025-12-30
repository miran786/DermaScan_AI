import React from 'react';
import { Box, Typography, Paper, Grid } from '@mui/material';
import { ErrorOutline } from '@mui/icons-material';

const SimilarConditions = ({ conditions = [] }) => {
    // Default mock data
    const displayConditions = conditions.length > 0 ? conditions : [
        {
            name: 'Psoriasis',
            similarity: 85,
            keyDifferences: 'Psoriasis usually has thicker, more defined plaques with silvery scales',
            prevalence: '2-3%',
        },
        {
            name: 'Contact Dermatitis',
            similarity: 72,
            keyDifferences: 'Reaction to specific irritants or allergens, localized to contact area',
            prevalence: '15-20%',
        },
        {
            name: 'Seborrheic Dermatitis',
            similarity: 68,
            keyDifferences: 'Typically affects scalp, face, and oily areas with yellowish scales',
            prevalence: '3-5%',
        },
        {
            name: 'Fungal Infection (Ringworm)',
            similarity: 45,
            keyDifferences: 'Ring-shaped patches with clear center, caused by fungus',
            prevalence: '10-20%',
        },
    ];

    return (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'grey.200' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <ErrorOutline sx={{ color: '#9333ea' }} /> {/* Purple */}
                <Typography variant="h6" fontWeight="bold" color="text.primary">
                    Similar Conditions to Consider
                </Typography>
            </Box>

            <Typography variant="body2" color="text.primary" sx={{ mb: 3 }}>
                These conditions may have similar visual characteristics. A healthcare professional can provide
                accurate differential diagnosis.
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {displayConditions.map((condition, index) => (
                    <Paper
                        key={index}
                        elevation={0}
                        sx={{
                            p: 2.5,
                            borderRadius: 2,
                            border: '1px solid',
                            borderColor: 'grey.200',
                            '&:hover': { borderColor: '#d8b4fe' }, // Light purple hover
                            transition: 'all 0.2s'
                        }}
                    >
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                            <Typography variant="subtitle1" fontWeight="bold" color="text.primary">
                                {condition.name}
                            </Typography>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="body2" color="text.primary">Similarity:</Typography>
                                <Typography variant="body2" sx={{ color: '#9333ea', fontWeight: 'bold' }}>
                                    {condition.similarity}%
                                </Typography>
                            </Box>
                        </Box>

                        {/* Similarity Bar */}
                        <Box sx={{ width: '100%', bgcolor: 'grey.200', borderRadius: 1, height: 8, mb: 2 }}>
                            <Box
                                sx={{
                                    height: 8,
                                    borderRadius: 1,
                                    bgcolor: '#9333ea',
                                    width: `${condition.similarity}%`,
                                    transition: 'width 0.5s ease-in-out'
                                }}
                            />
                        </Box>

                        <Grid container spacing={2}>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ p: 1.5, bgcolor: 'grey.50', borderRadius: 2 }}>
                                    <Typography variant="caption" color="text.primary" display="block" sx={{ mb: 0.5 }}>
                                        Key Difference
                                    </Typography>
                                    <Typography variant="body2" color="text.primary">
                                        {condition.keyDifferences}
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <Box sx={{ p: 1.5, bgcolor: 'grey.50', borderRadius: 2 }}>
                                    <Typography variant="caption" color="text.primary" display="block" sx={{ mb: 0.5 }}>
                                        Prevalence
                                    </Typography>
                                    <Typography variant="body2" color="text.primary">
                                        {condition.prevalence} of population
                                    </Typography>
                                </Box>
                            </Grid>
                        </Grid>
                    </Paper>
                ))}
            </Box>

            <Paper
                elevation={0}
                sx={{
                    mt: 3,
                    p: 2,
                    bgcolor: '#f3e8ff', // Purple 50
                    border: '1px solid',
                    borderColor: '#d8b4fe', // Purple 200
                    borderRadius: 2,
                    // opacity: 0.7 - Removed
                }}
            >
                <Typography variant="body2" sx={{ color: 'text.primary' }}> {/* Purple 800 */}
                    <strong>Note:</strong> Accurate diagnosis requires professional medical evaluation.
                    Visual similarity doesn't confirm a specific condition. Consider scheduling an appointment
                    with a dermatologist for proper diagnosis and treatment plan.
                </Typography>
            </Paper>
        </Paper>
    );
};

export default SimilarConditions;
