import React from 'react';
import { Box, Typography } from '@mui/material';

const SeverityGauge = ({ value, label, color }) => {
    // Value should be between 0 and 100
    // 0-33: Green (Low)
    // 33-66: Yellow (Moderate)
    // 66-100: Red (High)

    const radius = 80;
    const stroke = 20;
    const normalizedValue = Math.min(Math.max(value, 0), 100);

    // Calculate needle rotation (-90deg to 90deg)
    const rotation = (normalizedValue / 100) * 180 - 90;

    const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
        const angleInRadians = (angleInDegrees - 180) * Math.PI / 180.0;
        return {
            x: centerX + (radius * Math.cos(angleInRadians)),
            y: centerY + (radius * Math.sin(angleInRadians))
        };
    };

    // Helper to create arc path
    const createArc = (startAngle, endAngle, color) => {
        const start = polarToCartesian(100, 100, radius, endAngle);
        const end = polarToCartesian(100, 100, radius, startAngle);
        const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

        return (
            <path
                d={[
                    "M", start.x, start.y,
                    "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y
                ].join(" ")}
                fill="none"
                stroke={color}
                strokeWidth={stroke}
            />
        );
    };

    const getStatus = (val) => {
        if (val <= 33) return { text: "Safe", color: "#4caf50" };
        if (val <= 66) return { text: "Caution", color: "#ff9800" };
        return { text: "Dangerous", color: "#f44336" };
    };

    const internalStatus = getStatus(normalizedValue);

    // Use passed props or fallback to internal calculation
    const displayLabel = label || internalStatus.text;
    const displayColor = color || internalStatus.color;

    return (
        <Box sx={{ position: 'relative', width: 200, height: 130, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <svg width="200" height="120" viewBox="0 0 200 120">
                {/* Green Arc (Low) */}
                {createArc(0, 60, "#4caf50")}

                {/* Yellow Arc (Moderate) */}
                {createArc(60, 120, "#ff9800")}

                {/* Red Arc (High) */}
                {createArc(120, 180, "#f44336")}

                {/* Needle */}
                <g transform={`translate(100, 100) rotate(${rotation})`}>
                    <path d="M -4 0 L 0 -70 L 4 0 Z" fill="#333" />
                    <circle cx="0" cy="0" r="6" fill="#333" />
                </g>
            </svg>

            <Box sx={{ position: 'absolute', bottom: 10, textAlign: 'center' }}>
                <Typography variant="h4" fontWeight="bold" sx={{ lineHeight: 1 }}>
                    {value.toFixed(1)}
                </Typography>
                <Typography variant="body2" sx={{ color: displayColor, fontWeight: 'bold', mt: 0.5 }}>
                    {displayLabel}
                </Typography>
            </Box>
        </Box>
    );
};

export default SeverityGauge;
