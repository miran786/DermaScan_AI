import React, { useState } from 'react';
import { storage, db, auth } from '../firebase/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import {
    Container,
    Typography,
    Box,
    Paper,
    Alert,
    Button,
    Card,
    CardMedia,
    CircularProgress
} from '@mui/material';
import { usePatient } from '../context/PatientContext';
import ImageUploader from '../components/ImageUploader';
import DiagnosticResults from '../components/DiagnosticResults';

const UploadPage = () => {
    const [uploadedImage, setUploadedImage] = useState(null);
    const [imageFile, setImageFile] = useState(null); // Keep the actual file object
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [showResults, setShowResults] = useState(false);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [error, setError] = useState('');

    const { selectedPatient } = usePatient();

    // DIAGNOSIS_MAP removed - using dynamic AI analysis from backend

    // Helper to calculate SHA-256 hash of the file
    const calculateImageHash = async (file) => {
        const buffer = await file.arrayBuffer();
        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        return hashHex;
    };

    const handleImageUpload = async (file) => {
        setImageFile(file);
        setUploadedImage(URL.createObjectURL(file));
        setIsAnalyzing(true);
        setShowResults(false);
        setError('');
        setAnalysisResult(null);

        // Trigger analysis immediately
        await performAnalysis(file);
    };

    const performAnalysis = async (file) => {
        try {
            // Check if a patient is selected (for doctors) or default to current user
            const currentUser = auth.currentUser;
            const patientId = selectedPatient ? selectedPatient.id : currentUser?.uid;

            if (!patientId) {
                throw new Error("No patient selected or user not logged in.");
            }

            // 1. Calculate Image Hash
            const imageHash = await calculateImageHash(file);
            console.log("Calculated image hash:", imageHash);

            // 2. Check for existing corrected scan with this hash
            const q = query(
                collection(db, 'scans'),
                where('imageHash', '==', imageHash),
                where('isCorrected', '==', true)
            );

            const querySnapshot = await getDocs(q);
            let finalAnalysisData = null;

            if (!querySnapshot.empty) {
                // Found a match! Use the corrected result.
                const matchedScan = querySnapshot.docs[0].data();
                console.log("Found existing corrected scan:", matchedScan);

                // Generate a "fake" confidence between 40% and 80% as requested
                const syntheticConfidence = 0.4 + (Math.random() * 0.4);

                finalAnalysisData = {
                    ...matchedScan.correctedResult,
                    confidence: syntheticConfidence,
                    recommendation: "Identified from previous doctor correction."
                };
            } else {
                // 3. Proceed with Upload if no match
                const storageRef = ref(storage, `scans/${patientId}/${Date.now()}_${file.name}`);
                const uploadResult = await uploadBytes(storageRef, file);
                const url = await getDownloadURL(storageRef);

                // --- REAL AI ANALYSIS (LOCAL API) ---
                const formData = new FormData();
                formData.append('file', file);

                const response = await fetch('http://localhost:8000/classify/', {
                    method: 'POST',
                    body: formData,
                });

                if (!response.ok) {
                    throw new Error(`API Error: ${response.statusText}`);
                }

                const data = await response.json();
                console.log("API Response:", data);

                // Use the detailed analysis returned by the backend (Gemini AI)
                finalAnalysisData = {
                    ...data, // Spread all AI fields (prediction, severity, symptoms, etc.)
                    confidence: parseFloat(data.confidence),
                };

                // Save to Firestore
                await addDoc(collection(db, 'scans'), {
                    userId: patientId, // Associate scan with the patient
                    imageUrl: url,
                    imageHash: imageHash, // Save hash for future lookups
                    timestamp: serverTimestamp(),
                    result: finalAnalysisData,
                    doctorNotes: "" // Initialize empty notes
                });

                // FEEDBACK LOOP: If confidence is low, save to training data for labeling
                if (finalAnalysisData.confidence < 0.7) {
                    try {
                        const trainingRef = ref(storage, `training_data/needs_label/${Date.now()}_${file.name}`);
                        await uploadBytes(trainingRef, file);
                        console.log("Low confidence scan saved to training_data/needs_label");
                    } catch (trainingError) {
                        console.error("Failed to save to training data:", trainingError);
                    }
                }
            }

            setAnalysisResult(finalAnalysisData);
            setShowResults(true);

        } catch (err) {
            console.error("Analysis failed:", err);
            setError(err.message || "An error occurred during analysis.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleReset = () => {
        setUploadedImage(null);
        setImageFile(null);
        setShowResults(false);
        setIsAnalyzing(false);
        setAnalysisResult(null);
        setError('');
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            background: 'linear-gradient(to bottom right, #eff6ff, #ffffff, #faf5ff)',
            pb: 8
        }}>
            {/* Header */}
            <Paper
                elevation={0}
                sx={{
                    borderBottom: '1px solid',
                    borderColor: 'grey.200',
                    bgcolor: 'background.paper',
                    py: 3
                }}
            >
                <Container maxWidth="xl">
                    <Box sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" fontWeight="bold" color="text.primary" gutterBottom>
                            Skin Condition Diagnostic Analysis
                        </Typography>
                        <Typography variant="subtitle1" color="text.secondary" sx={{ mt: 1 }}>
                            Upload an image for AI-powered skin condition assessment
                        </Typography>
                        <Box sx={{
                            mt: 2,
                            display: 'inline-block',
                            px: 2,
                            py: 1,
                            bgcolor: '#fffbeb', // yellow-50
                            border: '1px solid',
                            borderColor: '#fde68a', // yellow-200
                            borderRadius: 2
                        }}>
                            <Typography variant="body2" sx={{ color: '#92400e' }}> {/* yellow-800 */}
                                ⚠️ For informational purposes only. Always consult a healthcare professional for medical advice.
                            </Typography>
                        </Box>
                    </Box>
                </Container>
            </Paper>

            {/* Main Content */}
            <Container maxWidth="lg" sx={{ py: 4 }}>
                {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                {!uploadedImage ? (
                    <ImageUploader onImageUpload={handleImageUpload} />
                ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        {/* Uploaded Image Preview */}
                        <Paper
                            elevation={0}
                            sx={{
                                p: 3,
                                borderRadius: 2,
                                border: '1px solid',
                                borderColor: 'grey.200',
                                bgcolor: 'background.paper'
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                                <Typography variant="h6" fontWeight="bold" color="text.primary">Uploaded Image</Typography>
                                <Button
                                    onClick={handleReset}
                                    variant="outlined"
                                    color="inherit"
                                    sx={{
                                        textTransform: 'none',
                                        borderColor: 'grey.300',
                                        color: 'text.primary',
                                        '&:hover': { bgcolor: 'grey.50' }
                                    }}
                                >
                                    Upload New Image
                                </Button>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                                <Box
                                    component="img"
                                    src={uploadedImage}
                                    alt="Uploaded skin condition"
                                    sx={{
                                        maxWidth: '100%',
                                        maxHeight: 384, // h-96
                                        borderRadius: 2,
                                        border: '1px solid',
                                        borderColor: 'grey.300',
                                        objectFit: 'cover'
                                    }}
                                />
                            </Box>
                        </Paper>

                        {/* Analysis Status */}
                        {isAnalyzing && (
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 4,
                                    borderRadius: 2,
                                    border: '1px solid',
                                    borderColor: 'grey.200',
                                    bgcolor: 'background.paper'
                                }}
                            >
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                                    <CircularProgress size={64} thickness={4} sx={{ color: '#2563eb' }} /> {/* blue-600 */}
                                    <Box sx={{ textAlign: 'center' }}>
                                        <Typography variant="h6" fontWeight="medium" color="text.primary" gutterBottom>
                                            Analyzing Image...
                                        </Typography>
                                        <Typography variant="body1" color="text.secondary">
                                            Our AI is examining the image and comparing it with thousands of skin conditions
                                        </Typography>
                                    </Box>
                                </Box>
                            </Paper>
                        )}

                        {/* Diagnostic Results */}
                        {showResults && analysisResult && (
                            <DiagnosticResults result={analysisResult} />
                        )}
                    </Box>
                )}
            </Container>
        </Box>
    );
};

export default UploadPage;
