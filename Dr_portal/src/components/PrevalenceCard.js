import React from 'react';
import { Box, Typography, Paper, Grid } from '@mui/material';
import { Public, TrendingUp, BarChart, People } from '@mui/icons-material';

const PrevalenceCard = ({ prevalence, affectedPopulation }) => {
    const getPrevalenceLevel = (prev) => {
        switch (prev?.toLowerCase()) {
            case 'very common':
                return { level: 'Very Common', color: 'error.main', percentage: 90 };
            case 'common':
                return { level: 'Common', color: 'warning.main', percentage: 70 };
            case 'uncommon':
                return { level: 'Uncommon', color: 'info.main', percentage: 40 }; // Yellow-ish in original, using info/blue for distinction or custom
            case 'rare':
                return { level: 'Rare', color: 'success.main', percentage: 15 };
            default:
                return { level: 'Unknown', color: 'text.secondary', percentage: 50 };
        }
    };

    const prevData = getPrevalenceLevel(prevalence);

    return (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'grey.200' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <Public sx={{ color: 'primary.main' }} />
                <Typography variant="h6" fontWeight="bold" color="text.primary">
                    Prevalence & Statistics
                </Typography>
            </Box>

            <Grid container spacing={3}>
                {/* Prevalence Level */}
                <Grid item xs={12} md={6}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Paper
                            elevation={0}
                            sx={{
                                p: 2,
                                bgcolor: 'primary.light', // blue-50
                                borderColor: 'primary.main',
                                borderRadius: 2,
                                // opacity: 0.8 - Removed
                            }}
                        >
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                <Typography variant="body2" color="text.primary" fontWeight="medium">Prevalence Level</Typography>
                                <Typography variant="body2" sx={{ color: prevData.color, fontWeight: 'bold' }}>
                                    {prevData.level}
                                </Typography>
                            </Box>
                            <Box sx={{ width: '100%', bgcolor: 'grey.300', borderRadius: 1, height: 8 }}>
                                <Box
                                    sx={{
                                        height: 8,
                                        borderRadius: 1,
                                        bgcolor: 'primary.main',
                                        width: `${prevData.percentage}%`,
                                        transition: 'width 0.5s ease-in-out'
                                    }}
                                />
                            </Box>
                        </Paper>

                        <Paper
                            elevation={0}
                            sx={{
                                p: 2,
                                bgcolor: 'grey.50',
                                border: '1px solid',
                                borderColor: 'grey.200',
                                borderRadius: 2
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <People sx={{ fontSize: 20, color: 'text.secondary' }} />
                                <Typography variant="body2" color="text.primary">Affected Population</Typography>
                            </Box>
                            <Typography variant="body1" color="text.primary" fontWeight="medium">
                                {affectedPopulation} of global population
                            </Typography>
                        </Paper>
                    </Box>
                </Grid>

                {/* Statistics */}
                <Grid item xs={12} md={6}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, bgcolor: 'grey.50', borderRadius: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <TrendingUp sx={{ fontSize: 18, color: 'secondary.main' }} />
                                <Typography variant="body2" color="text.primary">Annual Cases</Typography>
                            </Box>
                            <Typography variant="body2" color="text.primary" fontWeight="medium">~30 million (India)</Typography>
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, bgcolor: 'grey.50', borderRadius: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <BarChart sx={{ fontSize: 18, color: 'success.main' }} />
                                <Typography variant="body2" color="text.primary">Age of Onset</Typography>
                            </Box>
                            <Typography variant="body2" color="text.primary" fontWeight="medium">Usually before age 5</Typography>
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, bgcolor: 'grey.50', borderRadius: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <People sx={{ fontSize: 18, color: 'primary.main' }} />
                                <Typography variant="body2" color="text.primary">Gender Distribution</Typography>
                            </Box>
                            <Typography variant="body2" color="text.primary" fontWeight="medium">Equal in both sexes</Typography>
                        </Box>
                    </Box>
                </Grid>
            </Grid>

            {/* Additional Information */}
            <Paper
                elevation={0}
                sx={{
                    mt: 3,
                    p: 2,
                    bgcolor: 'info.light', // blue-50
                    border: '1px solid',
                    borderColor: 'info.main',
                    borderRadius: 2,
                    // opacity: 0.7 - Removed
                }}
            >
                <Typography variant="subtitle2" sx={{ color: 'info.dark', mb: 1, fontWeight: 'bold' }}>
                    Did You Know?
                </Typography>
                <Typography variant="body2" sx={{ color: 'info.dark' }}>
                    Eczema affects approximately 1 in 10 individuals during their lifetime. It's one of the most common
                    skin conditions, with prevalence increasing in developed countries over the past few decades.
                    About 60% of cases develop during the first year of life.
                </Typography>
            </Paper>
        </Paper>
    );
};

export default PrevalenceCard;
