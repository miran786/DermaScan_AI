import React from 'react';
import { Box, Typography, Paper, Grid, Chip, Alert } from '@mui/material';
import { WarningAmber, TrendingUp, Favorite, Shield, ErrorOutline } from '@mui/icons-material';
import SeverityIndicator from './SeverityIndicator';
import PrevalenceCard from './PrevalenceCard';
import SymptomsList from './SymptomsList';
import RiskFactors from './RiskFactors';
import TreatmentOptions from './TreatmentOptions';
import SimilarConditions from './SimilarConditions';
import RecommendedActions from './RecommendedActions';

const DiagnosticResults = ({ result }) => {
    if (!result) return null;

    const {
        prediction,
        confidence,
        severity,
        recommendation,
        prevalence,
        affected_population,
        symptoms,
        risk_factors,
        treatments,
        description,
        similar_conditions
    } = result;

    // Normalize confidence to percentage
    const confidencePercent = confidence > 1 ? confidence : confidence * 100;

    // Map severity to score (1-10) if not provided
    const getSeverityScore = (sev) => {
        switch (sev?.toLowerCase()) {
            case 'high': return 8;
            case 'moderate': return 5;
            case 'low': return 2;
            default: return 0;
        }
    };
    const severityScore = getSeverityScore(severity);

    // Transform simple string arrays to object arrays expected by components if needed
    // Assuming backend returns simple strings, we map them to objects with default values
    const formattedSymptoms = symptoms?.map(s => ({ name: s, severity: 'medium', present: true })) || [];
    const formattedRiskFactors = risk_factors?.map(r => ({ title: r, description: 'Associated risk factor', risk: 'medium' })) || [];

    // Parse treatments if they are strings, or pass as is if they match structure
    // For now, assuming we might need to adapt or just pass raw if the component handles it.
    // The component expects categories. If backend returns flat list, we might need to group them.
    // Let's assume for now we pass a generic structure if it's a flat list.
    const formattedTreatments = Array.isArray(treatments) && typeof treatments[0] === 'string'
        ? [{ category: 'General Treatments', options: treatments.map(t => ({ name: t, effectiveness: 'High', prescription: false })) }]
        : treatments;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, animation: 'fadeIn 0.5s ease-in' }}>

            {/* Diagnosis Overview */}
            <Paper elevation={0} sx={{ p: 3, borderRadius: 2, border: '1px solid', borderColor: 'grey.200' }}>
                <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5 }}>
                        <Typography variant="h4" fontWeight="bold" color="text.primary">
                            {prediction}
                        </Typography>
                        <Chip
                            label={`${confidencePercent.toFixed(0)}% Confidence`}
                            color="primary"
                            variant="soft" // If supported, else default
                            sx={{ bgcolor: 'primary.light', color: 'primary.dark', fontWeight: 'bold' }}
                        />
                    </Box>
                    <Typography variant="body1" color="text.primary">
                        {description}
                    </Typography>
                </Box>

                {/* Quick Stats */}
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} md={3}>
                        <Paper elevation={0} sx={{ p: 2, bgcolor: 'warning.light', border: '1px solid', borderColor: 'warning.main', borderRadius: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                            <WarningAmber sx={{ color: 'warning.main', fontSize: 32 }} />
                            <Box>
                                <Typography variant="caption" color="text.secondary">Severity</Typography>
                                <Typography variant="subtitle1" fontWeight="bold" color="text.primary" sx={{ textTransform: 'capitalize' }}>{severity}</Typography>
                            </Box>
                        </Paper>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Paper elevation={0} sx={{ p: 2, bgcolor: '#f3e8ff', border: '1px solid', borderColor: '#d8b4fe', borderRadius: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                            <TrendingUp sx={{ color: '#9333ea', fontSize: 32 }} />
                            <Box>
                                <Typography variant="caption" color="text.secondary">Prevalence</Typography>
                                <Typography variant="subtitle1" fontWeight="bold" color="text.primary" sx={{ textTransform: 'capitalize' }}>{prevalence}</Typography>
                            </Box>
                        </Paper>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Paper elevation={0} sx={{ p: 2, bgcolor: 'info.light', border: '1px solid', borderColor: 'info.main', borderRadius: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Favorite sx={{ color: 'info.main', fontSize: 32 }} />
                            <Box>
                                <Typography variant="caption" color="text.secondary">Affected Pop.</Typography>
                                <Typography variant="subtitle1" fontWeight="bold" color="text.primary">{affected_population}</Typography>
                            </Box>
                        </Paper>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Paper elevation={0} sx={{ p: 2, bgcolor: 'success.light', border: '1px solid', borderColor: 'success.main', borderRadius: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Shield sx={{ color: 'success.main', fontSize: 32 }} />
                            <Box>
                                <Typography variant="caption" color="text.secondary">Common in</Typography>
                                <Typography variant="subtitle1" fontWeight="bold" color="text.primary">All ages</Typography>
                            </Box>
                        </Paper>
                    </Grid>
                </Grid>
            </Paper>

            {/* Severity Indicator */}
            <SeverityIndicator severity={severity} score={severityScore} />

            {/* Prevalence Information */}
            <PrevalenceCard prevalence={prevalence} affectedPopulation={affected_population} />

            {/* Recommended Actions */}
            <RecommendedActions severity={severity} />

            <Grid container spacing={3}>
                {/* Symptoms */}
                <Grid item xs={12} lg={6}>
                    <SymptomsList symptoms={formattedSymptoms} />
                </Grid>

                {/* Risk Factors */}
                <Grid item xs={12} lg={6}>
                    <RiskFactors riskFactors={formattedRiskFactors} />
                </Grid>
            </Grid>

            {/* Treatment Options */}
            <TreatmentOptions treatments={formattedTreatments} />

            {/* Similar Conditions */}
            {similar_conditions && <SimilarConditions conditions={similar_conditions} />}

            {/* Disclaimer */}
            <Paper elevation={0} sx={{ p: 3, bgcolor: 'error.light', border: '1px solid', borderColor: 'error.main', borderRadius: 2 }}>
                <Box sx={{ display: 'flex', gap: 2 }}>
                    <ErrorOutline sx={{ color: 'error.main', mt: 0.5 }} />
                    <Box>
                        <Typography variant="subtitle1" fontWeight="bold" color="text.primary" gutterBottom>
                            Important Medical Disclaimer
                        </Typography>
                        <Typography variant="body2" color="text.primary">
                            This analysis is provided for informational purposes only and should not be considered as medical advice, diagnosis, or treatment.
                            Always seek the advice of a qualified healthcare provider with any questions you may have regarding a medical condition.
                            Never disregard professional medical advice or delay in seeking it because of something you have read here.
                        </Typography>
                    </Box>
                </Box>
            </Paper>
        </Box>
    );
};

export default DiagnosticResults;
