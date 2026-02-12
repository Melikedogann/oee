"use client";

import { Box, Button, Text, Title, SimpleGrid, Paper, Group, Badge } from "@mantine/core";
import {
    Gauge,
    Activity,
    CheckCircle,
    Clock,
    ArrowRight,
    TrendingUp,
    Target,
    Award,
    BarChart3,
    Zap,
} from "lucide-react";
import { useLanguage } from "../LanguageContext";
import styles from "./LandingPage.module.css";

interface LandingPageProps {
    onStart: () => void;
}

export function LandingPage({ onStart }: LandingPageProps) {
    const { t } = useLanguage();

    return (
        <Box className={styles.container}>
            {/* Hero Section */}
            <Box className={styles.hero}>
                <Box className={styles.heroGlow} />
                <Box className={styles.heroContent}>
                    <Badge size="lg" variant="light" color="blue" mb="md" className={styles.badge}>
                        {t("landing.badge")}
                    </Badge>
                    <Title order={1} className={styles.heroTitle}>
                        OEE <span className={styles.highlight}>Analyzer</span>
                    </Title>
                    <Text className={styles.heroSubtitle}>
                        {t("landing.subtitle")}
                    </Text>
                    <Text className={styles.heroDescription}>
                        {t("landing.description")}
                    </Text>
                    <Group mt="xl" gap="md">
                        <Button
                            size="xl"
                            rightSection={<ArrowRight size={20} />}
                            className={styles.ctaButton}
                            onClick={onStart}
                        >
                            {t("landing.cta")}
                        </Button>
                    </Group>
                </Box>

                {/* Hero Visual - OEE Gauge Preview */}
                <Box className={styles.heroVisual}>
                    <Box className={styles.gaugePreview}>
                        <Box className={styles.gaugeRing}>
                            <Text className={styles.gaugeValue}>85%</Text>
                            <Text className={styles.gaugeLabel}>World Class</Text>
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* What is OEE Section */}
            <Box className={styles.section}>
                <Title order={2} ta="center" mb="xs" className={styles.sectionTitle}>
                    {t("landing.whatIsOee")}
                </Title>
                <Text ta="center" c="dimmed" mb="xl" maw={600} mx="auto">
                    {t("landing.whatIsOeeDesc")}
                </Text>

                <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="xl">
                    <Paper className={styles.metricCard}>
                        <Box className={styles.metricIcon} style={{ background: "rgba(59, 130, 246, 0.15)" }}>
                            <Clock size={28} color="#3b82f6" />
                        </Box>
                        <Title order={4} mt="md">{t("landing.availability")}</Title>
                        <Text size="sm" c="dimmed" mt="xs">{t("landing.availabilityDesc")}</Text>
                        <Text size="xs" c="blue" mt="sm" ff="monospace">
                            (PPT - Duruş) / PPT
                        </Text>
                    </Paper>

                    <Paper className={styles.metricCard}>
                        <Box className={styles.metricIcon} style={{ background: "rgba(234, 179, 8, 0.15)" }}>
                            <Zap size={28} color="#eab308" />
                        </Box>
                        <Title order={4} mt="md">{t("landing.performance")}</Title>
                        <Text size="sm" c="dimmed" mt="xs">{t("landing.performanceDesc")}</Text>
                        <Text size="xs" c="yellow" mt="sm" ff="monospace">
                            (İdeal Çevrim × Üretim) / Net Süre
                        </Text>
                    </Paper>

                    <Paper className={styles.metricCard}>
                        <Box className={styles.metricIcon} style={{ background: "rgba(34, 197, 94, 0.15)" }}>
                            <CheckCircle size={28} color="#22c55e" />
                        </Box>
                        <Title order={4} mt="md">{t("landing.quality")}</Title>
                        <Text size="sm" c="dimmed" mt="xs">{t("landing.qualityDesc")}</Text>
                        <Text size="xs" c="green" mt="sm" ff="monospace">
                            (Üretim - Hatalı) / Üretim
                        </Text>
                    </Paper>
                </SimpleGrid>
            </Box>

            {/* World Class Section */}
            <Box className={styles.section}>
                <Paper className={styles.worldClassCard}>
                    <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
                        <Box>
                            <Group gap="sm" mb="md">
                                <Award size={24} color="#eab308" />
                                <Title order={3}>{t("landing.worldClassTitle")}</Title>
                            </Group>
                            <Text c="dimmed" mb="lg">{t("landing.worldClassDesc")}</Text>

                            <Box className={styles.benchmarkList}>
                                <Box className={styles.benchmarkItem}>
                                    <Box className={styles.benchmarkDot} style={{ background: "#ef4444" }} />
                                    <Text size="sm"><strong>{"< 65%"}</strong> — {t("landing.critical")}</Text>
                                </Box>
                                <Box className={styles.benchmarkItem}>
                                    <Box className={styles.benchmarkDot} style={{ background: "#eab308" }} />
                                    <Text size="sm"><strong>65% - 85%</strong> — {t("landing.needsImprovement")}</Text>
                                </Box>
                                <Box className={styles.benchmarkItem}>
                                    <Box className={styles.benchmarkDot} style={{ background: "#22c55e" }} />
                                    <Text size="sm"><strong>{"≥ 85%"}</strong> — {t("landing.worldClass")}</Text>
                                </Box>
                            </Box>
                        </Box>

                        <Box className={styles.formulaBox}>
                            <Text size="sm" c="dimmed" mb="sm">{t("landing.formula")}</Text>
                            <Box className={styles.formulaDisplay}>
                                <Text className={styles.formulaText}>
                                    OEE = <span style={{ color: "#3b82f6" }}>A</span> × <span style={{ color: "#eab308" }}>P</span> × <span style={{ color: "#22c55e" }}>Q</span>
                                </Text>
                            </Box>
                            <SimpleGrid cols={3} spacing="xs" mt="md">
                                <Box ta="center">
                                    <Text fw={700} c="blue" size="xl">%90+</Text>
                                    <Text size="xs" c="dimmed">{t("landing.availability")}</Text>
                                </Box>
                                <Box ta="center">
                                    <Text fw={700} c="yellow" size="xl">%95+</Text>
                                    <Text size="xs" c="dimmed">{t("landing.performance")}</Text>
                                </Box>
                                <Box ta="center">
                                    <Text fw={700} c="green" size="xl">%99+</Text>
                                    <Text size="xs" c="dimmed">{t("landing.quality")}</Text>
                                </Box>
                            </SimpleGrid>
                        </Box>
                    </SimpleGrid>
                </Paper>
            </Box>

            {/* Features Section */}
            <Box className={styles.section}>
                <Title order={2} ta="center" mb="xl" className={styles.sectionTitle}>
                    {t("landing.features")}
                </Title>
                <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="lg">
                    {[
                        { icon: Gauge, title: t("landing.feature1"), desc: t("landing.feature1Desc"), color: "#3b82f6" },
                        { icon: BarChart3, title: t("landing.feature2"), desc: t("landing.feature2Desc"), color: "#22c55e" },
                        { icon: TrendingUp, title: t("landing.feature3"), desc: t("landing.feature3Desc"), color: "#eab308" },
                        { icon: Target, title: t("landing.feature4"), desc: t("landing.feature4Desc"), color: "#8b5cf6" },
                    ].map((feature, i) => (
                        <Paper key={i} className={styles.featureCard}>
                            <feature.icon size={24} color={feature.color} />
                            <Text fw={600} mt="sm" size="sm">{feature.title}</Text>
                            <Text size="xs" c="dimmed" mt={4}>{feature.desc}</Text>
                        </Paper>
                    ))}
                </SimpleGrid>
            </Box>

            {/* Bottom CTA */}
            <Box className={styles.bottomCta}>
                <Title order={3} mb="sm">{t("landing.readyTitle")}</Title>
                <Text c="dimmed" mb="lg">{t("landing.readyDesc")}</Text>
                <Button
                    size="lg"
                    rightSection={<ArrowRight size={18} />}
                    onClick={onStart}
                >
                    {t("landing.cta")}
                </Button>
            </Box>
        </Box>
    );
}
