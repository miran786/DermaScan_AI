import React, { useRef } from 'react';
import { Box, Typography, Button, Paper, Grid } from '@mui/material';
import { CloudUpload, CameraAlt, Image as ImageIcon } from '@mui/icons-material';

const ImageUploader = ({ onImageUpload }) => {
    const fileInputRef = useRef(null);

    const handleFileChange = (event) => {
        const file = event.target.files?.[0];
        if (file) {
            // Pass the file object directly as expected by UploadPage.js
            onImageUpload(file);
        }
    };

    const handleClick = () => {
        fileInputRef.current?.click();
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file) {
            onImageUpload(file);
        }
    };

    return (
        <Box sx={{ maxWidth: 'md', mx: 'auto' }}>
            <Paper
                elevation={0}
                sx={{
                    p: 6,
                    border: '2px dashed',
                    borderColor: 'grey.300',
                    borderRadius: 2,
                    bgcolor: 'background.paper',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    '&:hover': {
                        borderColor: 'primary.main',
                        bgcolor: 'grey.50'
                    },
                    textAlign: 'center'
                }}
                onClick={handleClick}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                />

                <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                    <Box sx={{ p: 2, bgcolor: 'primary.light', borderRadius: '50%' }}>
                        <CloudUpload sx={{ fontSize: 48, color: 'primary.main' }} />
                    </Box>
                </Box>

                <Typography variant="h5" fontWeight="bold" color="text.primary" gutterBottom>
                    Upload Skin Image
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                    Click to upload or drag and drop an image of the affected skin area
                </Typography>

                <Button
                    variant="contained"
                    size="large"
                    startIcon={<CameraAlt />}
                    sx={{
                        px: 4,
                        py: 1.5,
                        borderRadius: 2,
                        textTransform: 'none',
                        fontSize: '1rem',
                        fontWeight: 'bold',
                        boxShadow: 'none',
                        '&:hover': { boxShadow: 'none' }
                    }}
                    onClick={(e) => {
                        e.stopPropagation();
                        handleClick();
                    }}
                >
                    Choose Image
                </Button>

                <Box sx={{ mt: 4, pt: 4, borderTop: '1px solid', borderColor: 'grey.200' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Supported formats: JPG, PNG, HEIC
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 4, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <ImageIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.secondary">Clear image</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CameraAlt sx={{ fontSize: 18, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.secondary">Good lighting</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CloudUpload sx={{ fontSize: 18, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.secondary">Close-up view</Typography>
                        </Box>
                    </Box>
                </Box>
            </Paper>

            {/* Information Cards */}
            <Grid container spacing={2} sx={{ mt: 4 }}>
                <Grid item xs={12} md={4}>
                    <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
                            <Typography variant="subtitle2" fontWeight="bold" color="text.primary">
                                Privacy First
                            </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                            Your images are analyzed securely and not stored
                        </Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />
                            <Typography variant="subtitle2" fontWeight="bold" color="text.primary">
                                AI-Powered
                            </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                            Advanced machine learning for accurate analysis
                        </Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'grey.200', borderRadius: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#9333ea' }} />
                            <Typography variant="subtitle2" fontWeight="bold" color="text.primary">
                                Instant Results
                            </Typography>
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                            Get detailed analysis within seconds
                        </Typography>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default ImageUploader;
