import React from 'react';
import { Box, Typography, Paper, Chip } from '@mui/material';
import { Check, RadioButtonUnchecked } from '@mui/icons-material';

const SymptomsList = ({ symptoms = [] }) => {
    // Default mock data if none provided, or use provided list
    const displaySymptoms = symptoms.length > 0 ? symptoms : [
        { name: 'Dry, cracked skin', severity: 'high', present: true },
        { name: 'Itching (especially at night)', severity: 'high', present: true },
        { name: 'Red to brownish-gray patches', severity: 'high', present: true },
        { name: 'Small, raised bumps', severity: 'medium', present: true },
        { name: 'Thickened, scaly skin', severity: 'medium', present: false },
        { name: 'Raw, sensitive, swollen skin', severity: 'medium', present: true },
        { name: 'Oozing or crusting', severity: 'low', present: false },
    ];

    const getSeverityColor = (severity) => {
        switch (severity?.toLowerCase()) {
            case 'high': return 'error';
            case 'medium': return 'warning';
            default: return 'success';
        }
    };

    return (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'grey.200' }}>
            <Typography variant="h6" fontWeight="bold" color="text.primary" gutterBottom>
                Common Symptoms
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {displaySymptoms.map((symptom, index) => (
                    <Paper
                        key={index}
                        elevation={0}
                        sx={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 2,
                            p: 1.5,
                            borderRadius: 2,
                            border: '1px solid',
                            borderColor: symptom.present ? 'primary.main' : 'grey.200',
                            bgcolor: symptom.present ? 'primary.light' : 'grey.50',
                            // opacity: symptom.present ? 0.9 : 1, - Removed
                            transition: 'all 0.2s'
                        }}
                    >
                        <Box sx={{ mt: 0.5 }}>
                            {symptom.present ? (
                                <Check sx={{ color: 'primary.main', fontSize: 20 }} />
                            ) : (
                                <RadioButtonUnchecked sx={{ color: 'text.disabled', fontSize: 20 }} />
                            )}
                        </Box>
                        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Typography
                                variant="body2"
                                sx={{
                                    color: symptom.present ? 'text.primary' : 'text.primary', // Always primary for visibility
                                    fontWeight: symptom.present ? 'bold' : 'regular'
                                }}
                            >
                                {symptom.name}
                            </Typography>
                            <Chip
                                label={symptom.severity}
                                size="small"
                                color={getSeverityColor(symptom.severity)}
                                variant={symptom.present ? 'filled' : 'outlined'}
                                sx={{ height: 20, fontSize: '0.7rem', textTransform: 'capitalize' }}
                            />
                        </Box>
                    </Paper>
                ))}
            </Box>

            <Paper
                elevation={0}
                sx={{
                    mt: 2,
                    p: 1.5,
                    bgcolor: 'grey.50',
                    border: '1px solid',
                    borderColor: 'grey.200',
                    borderRadius: 2
                }}
            >
                <Typography variant="body2" color="text.secondary">
                    <Box component="span" sx={{ color: 'primary.main', mr: 1 }}>●</Box>
                    Highlighted symptoms are detected in the uploaded image
                </Typography>
            </Paper>
        </Paper>
    );
};

export default SymptomsList;
