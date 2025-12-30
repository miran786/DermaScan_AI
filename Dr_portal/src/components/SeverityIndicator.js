import React from 'react';
import { Box, Typography, LinearProgress, Paper } from '@mui/material';
import { CheckCircle, WarningAmber, ErrorOutline, HelpOutline } from '@mui/icons-material';

const SeverityIndicator = ({ severity, score }) => {
    const getSeverityColor = (sev) => {
        switch (sev?.toLowerCase()) {
            case 'mild':
                return {
                    bg: 'success.light', // green-50 equivalent-ish
                    border: 'success.main',
                    text: 'success.dark',
                    bar: 'success',
                    icon: CheckCircle,
                    iconColor: 'success.main',
                };
            case 'moderate':
                return {
                    bg: 'warning.light', // yellow-50
                    border: 'warning.main',
                    text: 'warning.dark',
                    bar: 'warning',
                    icon: WarningAmber,
                    iconColor: 'warning.main',
                };
            case 'severe':
            case 'high': // Handling 'high' as severe based on previous context
                return {
                    bg: 'error.light', // red-50
                    border: 'error.main',
                    text: 'error.dark',
                    bar: 'error',
                    icon: ErrorOutline,
                    iconColor: 'error.main',
                };
            default:
                return {
                    bg: 'grey.50',
                    border: 'grey.300',
                    text: 'text.primary',
                    bar: 'primary',
                    icon: HelpOutline,
                    iconColor: 'text.secondary',
                };
        }
    };

    const colors = getSeverityColor(severity);
    const Icon = colors.icon;
    // Ensure score is 1-10
    const normalizedScore = score > 10 ? 10 : score < 0 ? 0 : score;
    const percentage = (normalizedScore / 10) * 100;

    return (
        <Paper
            elevation={0}
            sx={{
                p: 3,
                borderRadius: 2,
                border: '1px solid',
                borderColor: colors.border,
                bgcolor: colors.bg,
                // opacity: 0.9 - Removed for better visibility
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Icon sx={{ color: colors.iconColor }} />
                <Typography variant="h6" sx={{ color: colors.text, fontWeight: 'bold' }}>
                    Severity Assessment
                </Typography>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {/* Severity Level */}
                <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Typography variant="body2" color="text.primary" fontWeight="medium">Severity Level</Typography>
                        <Typography variant="body2" sx={{ color: colors.text, fontWeight: 'bold', textTransform: 'capitalize' }}>
                            {severity}
                        </Typography>
                    </Box>

                    {/* Progress Bar */}
                    <LinearProgress
                        variant="determinate"
                        value={percentage}
                        color={colors.bar}
                        sx={{ height: 12, borderRadius: 6, bgcolor: 'grey.300' }}
                    />

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                        <Typography variant="caption" color="text.primary">Mild</Typography>
                        <Typography variant="caption" color="text.primary">Moderate</Typography>
                        <Typography variant="caption" color="text.primary">Severe</Typography>
                    </Box>
                </Box>

                {/* Score */}
                <Paper
                    elevation={0}
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        p: 2,
                        bgcolor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'grey.300',
                        borderRadius: 2
                    }}
                >
                    <Typography variant="body2" color="text.primary" fontWeight="medium">Severity Score</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Typography variant="h5" sx={{ color: colors.text, fontWeight: 'bold' }}>
                            {normalizedScore}
                        </Typography>
                        <Typography variant="body2" color="text.primary" fontWeight="medium">/ 10</Typography>
                    </Box>
                </Paper>

                {/* Description */}
                <Paper
                    elevation={0}
                    sx={{
                        p: 2,
                        bgcolor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'grey.300',
                        borderRadius: 2
                    }}
                >
                    <Typography variant="body2" color="text.primary">
                        {severity?.toLowerCase() === 'mild' &&
                            'The condition shows mild symptoms and may respond well to over-the-counter treatments and self-care measures.'}
                        {severity?.toLowerCase() === 'moderate' &&
                            'The condition shows moderate symptoms that may require prescription medications and regular monitoring by a healthcare provider.'}
                        {(severity?.toLowerCase() === 'severe' || severity?.toLowerCase() === 'high') &&
                            'The condition shows severe symptoms that require immediate medical attention and specialized treatment from a healthcare professional.'}
                    </Typography>
                </Paper>
            </Box>
        </Paper>
    );
};

export default SeverityIndicator;
