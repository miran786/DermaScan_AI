import React from 'react';
import { Box, Typography, Paper, Chip } from '@mui/material';
import { WarningAmber, People, WaterDrop, Air, ChildCare } from '@mui/icons-material';

const RiskFactors = ({ riskFactors = [] }) => {
    // Default mock data if none provided
    const displayRiskFactors = riskFactors.length > 0 ? riskFactors : [
        {
            icon: People,
            title: 'Family History',
            description: 'Personal or family history of eczema, allergies, or asthma',
            risk: 'high',
        },
        {
            icon: ChildCare,
            title: 'Age',
            description: 'More common in infants and young children',
            risk: 'high',
        },
        {
            icon: Air,
            title: 'Environmental Factors',
            description: 'Dry climate, pollution, or irritants in the environment',
            risk: 'medium',
        },
        {
            icon: WaterDrop,
            title: 'Skin Barrier Dysfunction',
            description: 'Compromised skin barrier allowing moisture loss',
            risk: 'high',
        },
    ];

    const getRiskColor = (risk) => {
        switch (risk?.toLowerCase()) {
            case 'high': return 'error';
            case 'medium': return 'warning';
            case 'low': return 'success';
            default: return 'default';
        }
    };

    return (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'grey.200' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
                <WarningAmber sx={{ color: 'warning.main' }} />
                <Typography variant="h6" fontWeight="bold" color="text.primary">
                    Risk Factors
                </Typography>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {displayRiskFactors.map((factor, index) => {
                    const Icon = factor.icon || WarningAmber; // Fallback icon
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
                                borderColor: 'grey.200',
                                '&:hover': { borderColor: 'grey.300', bgcolor: 'grey.50' },
                                transition: 'all 0.2s'
                            }}
                        >
                            <Box sx={{ p: 1, bgcolor: 'warning.light', borderRadius: 1, display: 'flex' }}>
                                <Icon sx={{ color: 'warning.main', fontSize: 20 }} />
                            </Box>
                            <Box sx={{ flex: 1 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                                    <Typography variant="subtitle2" fontWeight="bold" color="text.primary">
                                        {factor.title}
                                    </Typography>
                                    <Chip
                                        label={`${factor.risk} risk`}
                                        size="small"
                                        color={getRiskColor(factor.risk)}
                                        variant="outlined" // Using outlined for cleaner look
                                        sx={{ height: 20, fontSize: '0.7rem', textTransform: 'capitalize' }}
                                    />
                                </Box>
                                <Typography variant="body2" color="text.primary">
                                    {factor.description}
                                </Typography>
                            </Box>
                        </Paper>
                    );
                })}
            </Box>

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
                    Prevention Tips
                </Typography>
                <Box component="ul" sx={{ m: 0, pl: 2, color: 'text.primary' }}>
                    <Typography component="li" variant="body2">Moisturize skin regularly, especially after bathing</Typography>
                    <Typography component="li" variant="body2">Avoid known triggers and irritants</Typography>
                    <Typography component="li" variant="body2">Use mild, fragrance-free soaps and detergents</Typography>
                    <Typography component="li" variant="body2">Keep nails short to prevent scratching damage</Typography>
                </Box>
            </Paper>
        </Paper>
    );
};

export default RiskFactors;
