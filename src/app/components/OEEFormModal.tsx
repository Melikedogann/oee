"use client";

import { useState, useEffect } from "react";
import {
    Modal,
    Button,
    Group,
    TextInput,
    NumberInput,
    Paper,
    Title,
    Text,
    Stack,
    Box,
    Badge,
    Tooltip,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import {
    Clock,
    Coffee,
    AlertTriangle,
    Wrench,
    Package,
    Timer,
    XCircle,
    Factory,
    X,
    Building,
    Info,
} from "lucide-react";
import { useMediaQuery } from "@mantine/hooks";
import { StepProgress } from "./StepProgress";
import { GaugeChart } from "./GaugeChart";
import { useLanguage } from "../LanguageContext";
import styles from "./OEEFormModal.module.css";

interface OEEData {
    vardiyaSuresi: number;
    planlanmayanSure: number;
    planliDurus: number;
    plansizDurus: number;
    toplamUretim: number;
    idealCevrim: number;
    hataliUrun: number;
    firmaHat: string;
    firmaAdi: string;
}

interface OEEFormModalProps {
    opened: boolean;
    onClose: () => void;
    onCalculate: (results: {
        oee: number;
        availability: number;
        performance: number;
        quality: number;
        ppt: number;
        stopTime: number;
        netTime: number;
        goodCount: number;
        firmaAdi: string;
        firmaHat: string;
        vardiyaSuresi: number;
        planlanmayanSure: number;
        planliDurus: number;
        plansizDurus: number;
        toplamUretim: number;
        idealCevrim: number;
        hataliUrun: number;
    }) => void;
}

function InfoTooltip({ label }: { label: string }) {
    return (
        <Tooltip label={label} multiline w={280} withArrow position="top-start">
            <Box component="span" style={{ cursor: "help", display: "inline-flex", marginLeft: 6, verticalAlign: "middle" }}>
                <Info size={14} color="var(--text-secondary)" />
            </Box>
        </Tooltip>
    );
}

export function OEEFormModal({ opened, onClose, onCalculate }: OEEFormModalProps) {
    const { t } = useLanguage();
    const isMobile = useMediaQuery("(max-width: 50em)");
    const [activeStep, setActiveStep] = useState(1);

    const form = useForm<OEEData>({
        initialValues: {
            vardiyaSuresi: 0,
            planlanmayanSure: 0,
            planliDurus: 0,
            plansizDurus: 0,
            toplamUretim: 0,
            idealCevrim: 0,
            hataliUrun: 0,
            firmaHat: "",
            firmaAdi: "",
        },
    });

    const values = form.values;

    // Real-time calculations
    const ppt = Math.max(0, values.vardiyaSuresi - values.planlanmayanSure);
    const stopTime = values.planliDurus + values.plansizDurus;
    const netTime = Math.max(0, ppt - stopTime);
    const goodCount = Math.max(0, values.toplamUretim - values.hataliUrun);
    const availability = ppt > 0 ? (netTime / ppt) * 100 : 0;
    let performance = netTime > 0 ? ((values.toplamUretim * values.idealCevrim / 60) / netTime) * 100 : 0;
    performance = Math.min(performance, 100);
    const quality = values.toplamUretim > 0 ? (goodCount / values.toplamUretim) * 100 : 0;
    const oee = (availability * performance * quality) / 10000;

    // Reset to step 1 when modal opens
    useEffect(() => {
        if (opened) {
            setActiveStep(1);
            form.reset();
        }
    }, [opened, form]);

    const nextStep = () => setActiveStep((current) => (current < 4 ? current + 1 : current));

    const prevStep = () => {
        if (activeStep > 1) setActiveStep(activeStep - 1);
    };

    const handleCalculate = () => {
        onCalculate({
            oee,
            availability,
            performance,
            quality,
            ppt,
            stopTime,
            netTime,
            goodCount,
            firmaAdi: values.firmaAdi || "Bilinmiyor",
            firmaHat: values.firmaHat,
            vardiyaSuresi: values.vardiyaSuresi,
            planlanmayanSure: values.planlanmayanSure,
            planliDurus: values.planliDurus,
            plansizDurus: values.plansizDurus,
            toplamUretim: values.toplamUretim,
            idealCevrim: values.idealCevrim,
            hataliUrun: values.hataliUrun,
        });
        onClose();
    };

    const handleClose = () => {
        form.reset();
        setActiveStep(1);
        onClose();
    };

    return (
        <Modal
            opened={opened}
            onClose={handleClose}
            size="xl"
            radius="lg"
            padding={0}
            withCloseButton={false}
            fullScreen={isMobile}
            overlayProps={{
                backgroundOpacity: 0.7,
                blur: 4,
            }}
            classNames={{
                content: styles.modalContent,
                body: styles.modalBody,
            }}
        >
            <Box className={styles.modalContainer}>
                {/* Header */}
                <Box className={styles.modalHeader}>
                    <Title order={4}>{t("modal.title")}</Title>
                    <Box className={styles.closeButton} onClick={handleClose}>
                        <X size={20} />
                    </Box>
                </Box>

                <Box className={styles.modalInner}>
                    {/* Left: Form */}
                    <Box className={styles.formSection}>
                        {/* Step Progress - Hidden on Mobile */}
                        {!isMobile && (
                            <StepProgress
                                currentStep={activeStep}
                                totalSteps={4}
                                onStepClick={setActiveStep}
                            />
                        )}

                        {/* Step 1 */}
                        {activeStep === 1 && (
                            <Stack gap="md">
                                <Box className={styles.stepHeader}>
                                    <Badge color="blue" size="lg" variant="light">{t("step.1")}</Badge>
                                    <Text fw={600} mt="xs">{t("step.ppt")}</Text>
                                </Box>
                                <NumberInput
                                    label={<>{t("form.shiftDuration")}<InfoTooltip label={t("tooltip.shiftDuration")} /></>}
                                    suffix={` ${t("unit.minutes")}`}
                                    min={0}
                                    leftSection={<Clock size={18} color="var(--text-secondary)" />}
                                    {...form.getInputProps("vardiyaSuresi")}
                                />
                                <NumberInput
                                    label={<>{t("form.unplannedTime")}<InfoTooltip label={t("tooltip.unplannedTime")} /></>}
                                    suffix={` ${t("unit.minutes")}`}
                                    min={0}
                                    leftSection={<Coffee size={18} color="var(--text-secondary)" />}
                                    {...form.getInputProps("planlanmayanSure")}
                                />
                                <Paper p="md" className={styles.resultBox}>
                                    <Group justify="space-between">
                                        <Text size="sm">{t("metric.ppt")}</Text>
                                        <Text fw={700} c="blue" size="xl">{ppt} {t("unit.minutes")}</Text>
                                    </Group>
                                </Paper>
                            </Stack>
                        )}

                        {/* Step 2 */}
                        {activeStep === 2 && (
                            <Stack gap="md">
                                <Box className={styles.stepHeader}>
                                    <Badge color="orange" size="lg" variant="light">{t("step.2")}</Badge>
                                    <Text fw={600} mt="xs">{t("step.stopTime")}</Text>
                                </Box>
                                <NumberInput
                                    label={<>{t("form.plannedStops")}<InfoTooltip label={t("tooltip.plannedStops")} /></>}
                                    suffix={` ${t("unit.minutes")}`}
                                    min={0}
                                    leftSection={<Wrench size={18} color="var(--text-secondary)" />}
                                    {...form.getInputProps("planliDurus")}
                                />
                                <NumberInput
                                    label={<>{t("form.unplannedStops")}<InfoTooltip label={t("tooltip.unplannedStops")} /></>}
                                    suffix={` ${t("unit.minutes")}`}
                                    min={0}
                                    leftSection={<AlertTriangle size={18} color="var(--text-secondary)" />}
                                    {...form.getInputProps("plansizDurus")}
                                />
                                <Paper p="md" className={styles.warningBox}>
                                    <Group justify="space-between">
                                        <Text size="sm">{t("metric.stopTime")}</Text>
                                        <Text fw={700} c="orange" size="xl">{stopTime} {t("unit.minutes")}</Text>
                                    </Group>
                                </Paper>
                            </Stack>
                        )}

                        {/* Step 3 */}
                        {activeStep === 3 && (
                            <Stack gap="md">
                                <Box className={styles.stepHeader}>
                                    <Badge color="cyan" size="lg" variant="light">{t("step.3")}</Badge>
                                    <Text fw={600} mt="xs">{t("step.production")}</Text>
                                </Box>
                                <NumberInput
                                    label={<>{t("form.totalProduction")}<InfoTooltip label={t("tooltip.totalProduction")} /></>}
                                    suffix={` ${t("unit.pieces")}`}
                                    min={0}
                                    leftSection={<Package size={18} color="var(--text-secondary)" />}
                                    {...form.getInputProps("toplamUretim")}
                                />
                                <NumberInput
                                    label={<>{t("form.idealCycle")}<InfoTooltip label={t("tooltip.idealCycle")} /></>}
                                    suffix={` ${t("unit.seconds")}`}
                                    min={0}
                                    leftSection={<Timer size={18} color="var(--text-secondary)" />}
                                    {...form.getInputProps("idealCevrim")}
                                />
                                <Paper p="md" className={styles.resultBox}>
                                    <Group justify="space-between">
                                        <Text size="sm">{t("metric.netTime")}</Text>
                                        <Text fw={700} c="cyan" size="xl">{netTime} {t("unit.minutes")}</Text>
                                    </Group>
                                </Paper>
                            </Stack>
                        )}

                        {/* Step 4 */}
                        {activeStep === 4 && (
                            <Stack gap="md">
                                <Box className={styles.stepHeader}>
                                    <Badge color="green" size="lg" variant="light">{t("step.4")}</Badge>
                                    <Text fw={600} mt="xs">{t("step.quality")}</Text>
                                </Box>
                                <NumberInput
                                    label={<>{t("form.defects")}<InfoTooltip label={t("tooltip.defects")} /></>}
                                    suffix={` ${t("unit.pieces")}`}
                                    min={0}
                                    leftSection={<XCircle size={18} color="var(--text-secondary)" />}
                                    {...form.getInputProps("hataliUrun")}
                                />
                                <TextInput
                                    label={<>{t("form.companyName")}<InfoTooltip label={t("tooltip.companyName")} /></>}
                                    leftSection={<Building size={18} color="var(--text-secondary)" />}
                                    {...form.getInputProps("firmaAdi")}
                                />
                                <TextInput
                                    label={<>{t("form.lineMachine")}<InfoTooltip label={t("tooltip.lineMachine")} /></>}
                                    leftSection={<Factory size={18} color="var(--text-secondary)" />}
                                    {...form.getInputProps("firmaHat")}
                                />
                                <Paper p="md" className={styles.successBox}>
                                    <Group justify="space-between">
                                        <Text size="sm">{t("metric.goodCount")}</Text>
                                        <Text fw={700} c="green" size="xl">{goodCount} {t("unit.pieces")}</Text>
                                    </Group>
                                </Paper>
                            </Stack>
                        )}

                        {/* Navigation */}
                        <Group justify="space-between" mt="xl" className={styles.navButtons}>
                            <Button
                                variant="subtle"
                                color="gray"
                                onClick={prevStep}
                                disabled={activeStep === 1}
                            >
                                ← {t("button.back")}
                            </Button>
                            {activeStep < 4 ? (
                                <Button color="blue" onClick={nextStep}>
                                    {t("button.next")} →
                                </Button>
                            ) : (
                                <Button color="green" onClick={handleCalculate}>
                                    {t("button.calculate")}
                                </Button>
                            )}
                        </Group>
                    </Box>

                    {/* Right: Live Preview */}
                    <Box className={styles.previewSection}>
                        <Text className={styles.previewTitle}>{t("preview.title")}</Text>

                        <Box className={styles.gaugeWrapper}>
                            <GaugeChart value={oee} label={t("metric.estimatedOee")} size={220} />
                        </Box>

                        <Box className={styles.previewGrid}>
                            <Box className={styles.previewItem}>
                                <Text className={styles.previewLabel}>{t("metric.ppt")}</Text>
                                <Text className={styles.previewValue}>{ppt}</Text>
                                <Text className={styles.previewUnit}>{t("unit.minutes")}</Text>
                            </Box>
                            <Box className={styles.previewItem}>
                                <Text className={styles.previewLabel}>{t("metric.stopTime")}</Text>
                                <Text className={styles.previewValue}>{stopTime}</Text>
                                <Text className={styles.previewUnit}>{t("unit.minutes")}</Text>
                            </Box>
                            <Box className={styles.previewItem}>
                                <Text className={styles.previewLabel}>{t("metric.netTime")}</Text>
                                <Text className={styles.previewValue}>{netTime}</Text>
                                <Text className={styles.previewUnit}>{t("unit.minutes")}</Text>
                            </Box>
                            <Box className={styles.previewItem}>
                                <Text className={styles.previewLabel}>{t("metric.goodCount")}</Text>
                                <Text className={styles.previewValue}>{goodCount}</Text>
                                <Text className={styles.previewUnit}>{t("unit.pieces")}</Text>
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Modal>
    );
}
