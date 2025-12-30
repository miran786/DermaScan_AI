import React, { useState, useEffect } from 'react';
import { db, storage } from '../firebase/firebase';
import { collection, query, where, getDocs, orderBy, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytes, deleteObject } from 'firebase/storage';
import {
    Container,
    Typography,
    Grid,
    Card,
    CardMedia,
    CardContent,
    Chip,
    Box,
    CircularProgress,
    Divider,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Autocomplete
} from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { format } from 'date-fns';
import { usePatient } from '../context/PatientContext';
import TimeLapseViewer from '../components/TimeLapseViewer';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import ViewTimelineIcon from '@mui/icons-material/ViewTimeline';
import ViewModuleIcon from '@mui/icons-material/ViewModule';

const ScanHistoryPage = ({ userProfile }) => {
    const { selectedPatient } = usePatient();
    const [scans, setScans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'timeline'

    const [diagnosisOptions, setDiagnosisOptions] = useState([]);

    useEffect(() => {
        // Fetch available classes from backend
        fetch('http://localhost:8000/classes')
            .then(res => res.json())
            .then(data => {
                // data is [{code: 'nv', name: 'Melanocytic nevi'}, ...]
                // We want to show names in the dropdown
                setDiagnosisOptions(data.map(item => item.name));
            })
            .catch(err => console.error("Failed to fetch classes:", err));
    }, []);

    // Dialog State
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedScan, setSelectedScan] = useState(null);
    const [correctionData, setCorrectionData] = useState({
        prediction: '',
        severity: '',
        notes: ''
    });

    useEffect(() => {
        const fetchScans = async () => {
            if (!userProfile) return;

            let targetUserId = userProfile.uid;

            // If doctor, use the selected patient's ID
            if (userProfile.role === 'doctor') {
                if (selectedPatient) {
                    targetUserId = selectedPatient.id;
                } else {
                    // If doctor but no patient selected, show empty
                    setScans([]);
                    setLoading(false);
                    return;
                }
            }

            try {
                // Query without orderBy to avoid needing a composite index
                const q = query(
                    collection(db, 'scans'),
                    where('userId', '==', targetUserId)
                );
                console.log("ScanHistoryPage: Querying scans for userId:", targetUserId);

                const querySnapshot = await getDocs(q);
                console.log("ScanHistoryPage: Found " + querySnapshot.size + " scans.");

                const scanData = querySnapshot.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data()
                }));

                // Sort client-side
                scanData.sort((a, b) => {
                    const timeA = a.timestamp ? a.timestamp.toMillis() : 0;
                    const timeB = b.timestamp ? b.timestamp.toMillis() : 0;
                    return timeB - timeA;
                });

                console.log("ScanHistoryPage: Scans after sort:", scanData);

                setScans(scanData);
            } catch (error) {
                console.error("Error fetching scans: ", error);
            } finally {
                setLoading(false);
            }
        };

        fetchScans();
    }, [userProfile, selectedPatient]);

    const handleEditClick = (scan) => {
        setSelectedScan(scan);
        setCorrectionData({
            prediction: scan.correctedResult?.prediction || scan.result?.prediction || '',
            severity: scan.correctedResult?.severity || scan.result?.severity || '',
            notes: scan.doctorNotes || ''
        });
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedScan(null);
    };

    const handleSaveCorrection = async () => {
        if (!selectedScan) return;

        try {
            const scanRef = doc(db, 'scans', selectedScan.id);

            console.log("Saving correction with data:", JSON.stringify(correctionData));

            const updateData = {
                doctorNotes: correctionData.notes,
                isCorrected: true,
                status: 'Reviewed', // Update status to Reviewed so it clears from dashboard
                correctedResult: {
                    prediction: correctionData.prediction,
                    severity: correctionData.severity,
                    timestamp: new Date()
                }
            };

            console.log("Update payload:", JSON.stringify(updateData));

            await updateDoc(scanRef, updateData);

            // FEEDBACK LOOP: Copy image to labeled training data folder
            let blob = null;
            try {
                // Try to fetch blob (might fail due to CORS)
                const response = await fetch(selectedScan.imageUrl);
                blob = await response.blob();

                // Sanitize prediction label for folder name (remove spaces/special chars)
                const labelFolder = correctionData.prediction.replace(/[^a-zA-Z0-9]/g, '_');

                // Use a clean filename or generate a new one
                const trainingRef = ref(storage, `training_data/${labelFolder}/${Date.now()}_corrected.jpg`);

                await uploadBytes(trainingRef, blob);
                console.log(`Corrected scan saved to training_data/${labelFolder}`);
            } catch (trainingError) {
                console.warn("Failed to fetch blob or save to training data (likely CORS):", trainingError);
                // Proceed without saving to training_data, but we MUST send to backend
            }

            // FEEDBACK LOOP: Send to local backend for real-time retraining
            const formData = new FormData();
            formData.append('label', correctionData.prediction);

            if (blob) {
                formData.append('file', blob, 'feedback.jpg');
            } else {
                console.log("Using image URL for backend feedback due to missing blob.");
                formData.append('image_url', selectedScan.imageUrl);
            }

            console.log(`[Frontend] Sending feedback to backend: Label='${correctionData.prediction}'`);

            try {
                const feedbackResponse = await fetch('http://localhost:8000/feedback/', {
                    method: 'POST',
                    body: formData
                });

                if (feedbackResponse.ok) {
                    const feedbackResult = await feedbackResponse.json();
                    console.log("✅ Model retrained successfully:", feedbackResult);

                    // RE-CLASSIFY: Get the new prediction from the updated model
                    let newResult = null;
                    if (blob) {
                        const classifyFormData = new FormData();
                        classifyFormData.append('file', blob, 'reclassify.jpg');

                        const classifyResponse = await fetch('http://localhost:8000/classify/', {
                            method: 'POST',
                            body: classifyFormData
                        });

                        if (classifyResponse.ok) {
                            newResult = await classifyResponse.json();
                            console.log("✅ Re-classification result:", newResult);
                        }
                    } else {
                        console.log("Skipping re-classification check because blob is missing (CORS). Trusting user.");
                    }

                    // Check if the new model prediction matches the user's correction
                    // If newResult is null (skipped), we assume model disagrees (or just force correction)
                    const modelAgrees = newResult && newResult.class_name.toLowerCase() === correctionData.prediction.toLowerCase();

                    let finalUpdateData;

                    if (modelAgrees) {
                        console.log("✅ Model agrees with correction! converting to native result.");
                        // Model agrees! We can treat this as a native correct prediction now.
                        finalUpdateData = {
                            ...updateData,
                            result: {
                                prediction: newResult.class_name,
                                confidence: parseFloat(newResult.confidence),
                                severity: correctionData.severity,
                                timestamp: new Date()
                            },
                            isCorrected: false, // It's now a native model prediction!
                            correctedResult: null // Clear this as it's no longer a "correction" overlay
                        };
                    } else {
                        console.log("⚠️ Model still disagrees. Keeping correction overlay.");
                        console.log("User Correction:", updateData.correctedResult.prediction);
                        console.log("Model Prediction:", newResult.class_name);

                        // Model still disagrees. Keep the user's correction as the source of truth.
                        finalUpdateData = {
                            ...updateData,
                            // Update the underlying result to show the model's new (but still wrong/different) opinion
                            result: {
                                prediction: newResult.class_name,
                                confidence: parseFloat(newResult.confidence),
                                severity: correctionData.severity,
                                timestamp: new Date()
                            },
                            // EXPLICITLY set these to ensure they are not lost
                            isCorrected: true,
                            correctedResult: updateData.correctedResult
                        };
                    }

                    await updateDoc(scanRef, finalUpdateData);

                    // Update local state with the final data
                    setScans(prevScans => prevScans.map(scan =>
                        scan.id === selectedScan.id
                            ? { ...scan, ...finalUpdateData }
                            : scan
                    ));

                } else {
                    console.error("❌ Model retraining failed:", await feedbackResponse.text());
                }
            } catch (backendError) {
                console.error("❌ Could not connect to backend for retraining:", backendError);
            }



            // If we didn't do the re-classify flow (e.g. backend error), we still have the initial updateData applied
            // But if re-classify succeeded, the local state is already updated above.
            // To avoid double update or stale state, we should only update local state if we didn't do it in the success block
            // OR simpler: just close dialog. The real-time update above handles the UI.

            handleCloseDialog();
        } catch (error) {
            console.error("Error updating scan: ", error);
        }
    };

    const handleDeleteScan = async (scanId, imageUrl) => {
        if (!window.confirm("Are you sure you want to delete this scan? This action cannot be undone.")) {
            return;
        }

        try {
            // 1. Delete from Firestore
            await deleteDoc(doc(db, 'scans', scanId));

            // 2. Delete from Storage (if image exists)
            if (imageUrl) {
                try {
                    const imageRef = ref(storage, imageUrl);
                    await deleteObject(imageRef);
                } catch (storageError) {
                    console.warn("Could not delete image from storage:", storageError);
                }
            }

            // 3. Update local state
            setScans(prevScans => prevScans.filter(scan => scan.id !== scanId));

            console.log("Scan deleted successfully");
        } catch (error) {
            console.error("Error deleting scan:", error);
            alert("Failed to delete scan. Please try again.");
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
                <CircularProgress />
            </Box>
        );
    }

    const content = (
        <>
            <Box sx={{ mb: 5 }}>
                <Typography variant="h3" fontWeight="bold" color="primary" gutterBottom>
                    Scan History
                </Typography>
                <Typography variant="h6" color="text.secondary">
                    View your past skin analysis results and track changes over time.
                </Typography>
            </Box>

            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h6" color="text.secondary">
                    {scans.length} scans found
                </Typography>
                <ToggleButtonGroup
                    value={viewMode}
                    exclusive
                    onChange={(e, newMode) => { if (newMode) setViewMode(newMode); }}
                    aria-label="view mode"
                    size="small"
                >
                    <ToggleButton value="grid" aria-label="grid view">
                        <ViewModuleIcon sx={{ mr: 1 }} /> Grid
                    </ToggleButton>
                    <ToggleButton value="timeline" aria-label="timeline view">
                        <ViewTimelineIcon sx={{ mr: 1 }} /> Time Lapse
                    </ToggleButton>
                </ToggleButtonGroup>
            </Box>

            {scans.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8, bgcolor: 'background.paper', borderRadius: 4 }}>
                    <Typography variant="h5" color="text.secondary">No scans found.</Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                        {userProfile?.role === 'doctor'
                            ? "Select a patient to view their history."
                            : "Upload a new image to get started."}
                    </Typography>
                </Box>
            ) : viewMode === 'timeline' ? (
                <TimeLapseViewer scans={scans} />
            ) : (
                <Grid container spacing={4}>
                    {scans.map((scan) => {
                        // Determine which result to show (Corrected takes precedence)
                        const displayResult = scan.isCorrected ? scan.correctedResult : scan.result;
                        const isCorrected = scan.isCorrected;

                        return (
                            <Grid key={scan.id} xs={12} sm={6} md={4}>
                                <Card sx={{
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    transition: 'transform 0.2s',
                                    '&:hover': {
                                        transform: 'translateY(-4px)',
                                        boxShadow: 6
                                    },
                                    position: 'relative',
                                    border: isCorrected ? '2px solid #009688' : 'none' // Highlight corrected scans
                                }}>
                                    {isCorrected && (
                                        <Box sx={{
                                            position: 'absolute',
                                            top: 12,
                                            right: 12,
                                            bgcolor: 'white',
                                            borderRadius: '50%',
                                            p: 0.5,
                                            boxShadow: 2,
                                            zIndex: 1
                                        }}>
                                            <CheckCircleIcon color="primary" />
                                        </Box>
                                    )}

                                    <CardMedia
                                        component="img"
                                        height="200"
                                        image={scan.imageUrl}
                                        alt="Scan result"
                                        sx={{ objectFit: 'cover' }}
                                    />
                                    <CardContent sx={{ flexGrow: 1, p: 3 }}>
                                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                            <Chip
                                                label={displayResult?.prediction || "Unknown"}
                                                color={displayResult?.severity === 'High' ? "error" : "success"}
                                                variant={isCorrected ? "filled" : "outlined"} // Filled for verified/corrected
                                                size="small"
                                                sx={{ fontWeight: 600 }}
                                            />
                                            <Typography variant="caption" color="text.secondary" display="flex" alignItems="center">
                                                <CalendarTodayIcon fontSize="inherit" sx={{ mr: 0.5 }} />
                                                {scan.timestamp ? format(scan.timestamp.toDate(), 'MMM dd, yyyy') : 'N/A'}
                                            </Typography>
                                        </Box>

                                        <Divider sx={{ my: 1.5 }} />

                                        {!isCorrected && (
                                            <Typography variant="body2" color="text.secondary" paragraph>
                                                <strong>Confidence:</strong> {displayResult?.confidence ? (displayResult.confidence * 100).toFixed(1) + '%' : 'N/A'}
                                            </Typography>
                                        )}

                                        {scan.doctorNotes && (
                                            <Box sx={{ mt: 2, p: 1.5, bgcolor: (theme) => theme.palette.mode === 'light' ? 'grey.50' : 'rgba(255, 255, 255, 0.05)', borderRadius: 2 }}>
                                                <Typography variant="caption" fontWeight="bold" color="primary" display="block" gutterBottom>
                                                    Doctor's Note:
                                                </Typography>
                                                <Typography variant="body2" color="text.primary">
                                                    {scan.doctorNotes}
                                                </Typography>
                                            </Box>
                                        )}

                                        {/* Doctor Actions */}
                                        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                            {userProfile?.role === 'doctor' && (
                                                <Button
                                                    startIcon={<EditIcon />}
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() => handleEditClick(scan)}
                                                >
                                                    {isCorrected ? "Edit Correction" : "Correct Diagnosis"}
                                                </Button>
                                            )}
                                            <Button
                                                startIcon={<DeleteIcon />}
                                                size="small"
                                                variant="outlined"
                                                color="error"
                                                onClick={() => handleDeleteScan(scan.id, scan.imageUrl)}
                                            >
                                                Delete
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card >
                            </Grid >
                        );
                    })}
                </Grid >
            )}
        </>
    );

    return (
        <>
            {viewMode === 'timeline' ? (
                <Box sx={{ width: '100%', px: 3, py: 6 }}>
                    {content}
                </Box>
            ) : (
                <Container maxWidth="lg" sx={{ py: 6 }}>
                    {content}
                </Container>
            )}

            {/* Edit Diagnosis Dialog */}
            <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="sm">
                <DialogTitle>
                    {selectedScan?.isCorrected ? "Edit Correction" : "Correct Diagnosis"}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
                        <FormControl fullWidth>
                            <Autocomplete
                                freeSolo
                                options={diagnosisOptions}
                                value={correctionData.prediction}
                                onInputChange={(event, newInputValue) => {
                                    setCorrectionData({ ...correctionData, prediction: newInputValue });
                                }}
                                renderInput={(params) => (
                                    <TextField {...params} label="Diagnosis / Prediction" />
                                )}
                            />
                        </FormControl>

                        <FormControl fullWidth>
                            <InputLabel>Severity</InputLabel>
                            <Select
                                value={correctionData.severity}
                                label="Severity"
                                onChange={(e) => setCorrectionData({ ...correctionData, severity: e.target.value })}
                            >
                                <MenuItem value="Low">Low</MenuItem>
                                <MenuItem value="Medium">Medium</MenuItem>
                                <MenuItem value="High">High</MenuItem>
                                <MenuItem value="Unknown">Unknown</MenuItem>
                            </Select>
                        </FormControl>

                        <TextField
                            label="Doctor's Notes"
                            fullWidth
                            multiline
                            rows={4}
                            value={correctionData.notes}
                            onChange={(e) => setCorrectionData({ ...correctionData, notes: e.target.value })}
                        />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={handleCloseDialog} color="inherit">Cancel</Button>
                    <Button onClick={handleSaveCorrection} variant="contained" color="primary">
                        Save Correction
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default ScanHistoryPage;
