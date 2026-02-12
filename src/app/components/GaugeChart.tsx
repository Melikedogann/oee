"use client";

import { Box, Text } from "@mantine/core";
import { useEffect, useState } from "react";
import styles from "./GaugeChart.module.css";

interface GaugeChartProps {
    value: number;
    label?: string;
    size?: number;
}

export function GaugeChart({ value, label, size = 280 }: GaugeChartProps) {
    const [animatedValue, setAnimatedValue] = useState(0);

    // Animate value on change
    useEffect(() => {
        const duration = 800;
        const startTime = Date.now();
        const startValue = animatedValue;
        const endValue = Math.min(Math.max(value, 0), 100);

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentValue = startValue + (endValue - startValue) * easeOut;

            setAnimatedValue(currentValue);

            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };

        requestAnimationFrame(animate);
    }, [value]);

    // Get color based on OEE value
    const getColor = (val: number): string => {
        if (val >= 85) return "#22c55e"; // Green - World Class
        if (val >= 65) return "#eab308"; // Yellow - Needs Improvement
        return "#ef4444"; // Red - Critical
    };

    const getGradientColors = (val: number): [string, string] => {
        if (val >= 85) return ["#22c55e", "#10b981"];
        if (val >= 65) return ["#eab308", "#f59e0b"];
        return ["#ef4444", "#dc2626"];
    };

    // Calculate SVG arc path
    const radius = (size - 40) / 2;
    const centerX = size / 2;
    const centerY = size / 2 + 20;
    const strokeWidth = 20;

    // Arc from 180° to 0° (left to right, semicircle)
    const startAngle = 180;
    const endAngle = 0;
    const totalAngle = startAngle - endAngle;

    const polarToCartesian = (cx: number, cy: number, r: number, angleInDegrees: number) => {
        const angleInRadians = (angleInDegrees * Math.PI) / 180;
        return {
            x: cx + r * Math.cos(angleInRadians),
            y: cy - r * Math.sin(angleInRadians),
        };
    };

    const createArc = (startAngleDeg: number, endAngleDeg: number) => {
        const start = polarToCartesian(centerX, centerY, radius, startAngleDeg);
        const end = polarToCartesian(centerX, centerY, radius, endAngleDeg);
        const largeArcFlag = startAngleDeg - endAngleDeg > 180 ? 1 : 0;

        return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y}`;
    };

    // Background arc (full semicircle)
    const backgroundArc = createArc(startAngle, endAngle);

    // Value arc
    const valueAngle = startAngle - (animatedValue / 100) * totalAngle;
    const valueArc = animatedValue > 0 ? createArc(startAngle, valueAngle) : "";

    const gradientColors = getGradientColors(animatedValue);
    const gradientId = `gaugeGradient-${Math.random().toString(36).substr(2, 9)}`;

    return (
        <Box className={styles.gaugeContainer} style={{ width: size, height: size * 0.7 }}>
            <svg width={size} height={size * 0.7} viewBox={`0 0 ${size} ${size * 0.7}`}>
                <defs>
                    <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor={gradientColors[0]} />
                        <stop offset="100%" stopColor={gradientColors[1]} />
                    </linearGradient>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>

                {/* Background arc */}
                <path
                    d={backgroundArc}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.1)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                />

                {/* Value arc */}
                {animatedValue > 0 && (
                    <path
                        d={valueArc}
                        fill="none"
                        stroke={`url(#${gradientId})`}
                        strokeWidth={strokeWidth}
                        strokeLinecap="round"
                        filter="url(#glow)"
                        className={styles.valueArc}
                    />
                )}

                {/* Scale markers */}
                {[0, 25, 50, 75, 100].map((mark) => {
                    const angle = startAngle - (mark / 100) * totalAngle;
                    const innerPoint = polarToCartesian(centerX, centerY, radius - strokeWidth / 2 - 8, angle);
                    const outerPoint = polarToCartesian(centerX, centerY, radius - strokeWidth / 2 - 3, angle);
                    return (
                        <line
                            key={mark}
                            x1={innerPoint.x}
                            y1={innerPoint.y}
                            x2={outerPoint.x}
                            y2={outerPoint.y}
                            stroke="rgba(255, 255, 255, 0.3)"
                            strokeWidth={2}
                        />
                    );
                })}
            </svg>

            {/* Center value display */}
            <Box className={styles.valueContainer}>
                <Text
                    className={styles.valueText}
                    style={{ color: getColor(animatedValue) }}
                >
                    {animatedValue.toFixed(1)}%
                </Text>
                {label && <Text className={styles.labelText}>{label}</Text>}
            </Box>

            {/* Scale labels */}
            <Box className={styles.scaleLabels}>
                <Text className={styles.scaleLabel} style={{ left: 10 }}>0%</Text>
                <Text className={styles.scaleLabel} style={{ left: "50%", transform: "translateX(-50%)" }}>50%</Text>
                <Text className={styles.scaleLabel} style={{ right: 10 }}>100%</Text>
            </Box>
        </Box>
    );
}
