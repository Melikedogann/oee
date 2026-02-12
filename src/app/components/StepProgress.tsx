"use client";

import { Box, Text } from "@mantine/core";
import { Check } from "lucide-react";
import { useLanguage } from "../LanguageContext";
import styles from "./StepProgress.module.css";

interface StepProgressProps {
    currentStep: number;
    totalSteps: number;
    onStepClick: (step: number) => void;
}

export function StepProgress({ currentStep, totalSteps, onStepClick }: StepProgressProps) {
    const { t } = useLanguage();

    const stepLabels = [
        { short: "PPT", full: t("step.ppt") },
        { short: t("step.stopTime"), full: t("step.stopTime") },
        { short: t("step.production"), full: t("step.production") },
        { short: t("step.quality"), full: t("step.quality") },
    ];

    return (
        <Box className={styles.container}>
            {/* Progress Line Background */}
            <Box className={styles.lineContainer}>
                <Box className={styles.lineBackground} />
                <Box
                    className={styles.lineFill}
                    style={{
                        width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%`,
                    }}
                />
            </Box>

            {/* Step Dots */}
            <Box className={styles.stepsContainer}>
                {Array.from({ length: totalSteps }, (_, i) => {
                    const step = i + 1;
                    const isCompleted = step < currentStep;
                    const isActive = step === currentStep;

                    return (
                        <Box
                            key={step}
                            className={styles.stepWrapper}
                            onClick={() => onStepClick(step)}
                        >
                            <Box
                                className={`${styles.stepDot} ${isActive ? styles.active : ""} ${isCompleted ? styles.completed : ""}`}
                            >
                                {isCompleted ? (
                                    <Check size={14} strokeWidth={3} />
                                ) : (
                                    <span className={styles.stepNumber}>{step}</span>
                                )}
                            </Box>
                            <Text className={`${styles.stepLabel} ${isActive ? styles.activeLabel : ""}`}>
                                {stepLabels[i].short}
                            </Text>
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
}
