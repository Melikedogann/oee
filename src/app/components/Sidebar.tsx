"use client";

import { Box, Stack, Tooltip, Divider, Text } from "@mantine/core";
import {
    LayoutDashboard,
    FileSpreadsheet,
    TrendingUp,
    Languages,
    Calculator
} from "lucide-react";
import { useLanguage } from "../LanguageContext";
import styles from "./Sidebar.module.css";

interface SidebarProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
    excelDataLoaded: boolean;
    onStartCalculation: () => void;
}

export function Sidebar({ activeTab, onTabChange, excelDataLoaded, onStartCalculation }: SidebarProps) {
    const { language, setLanguage, t } = useLanguage();

    const navItems = [
        { id: "dashboard", icon: LayoutDashboard, label: t("nav.dashboard") },
        { id: "excelYukle", icon: FileSpreadsheet, label: t("nav.excelUpload") },
        { id: "excelAnaliz", icon: TrendingUp, label: t("nav.analysis"), disabled: !excelDataLoaded },
    ];

    return (
        <Box className={styles.sidebar}>
            {/* Logo Section */}
            <Box className={styles.logoSection}>
                <Box className={styles.logoContainer}>
                    <Calculator size={28} color="white" />
                </Box>
                <Text className={styles.appName}>OEE Analyzer</Text>
                <Text className={styles.appSubtitle}>{t("app.subtitle")}</Text>
            </Box>

            <Divider className={styles.divider} />

            {/* Start Calculation Button */}
            <Box className={styles.actionSection}>
                <Box className={styles.startButton} onClick={onStartCalculation}>
                    <Calculator size={18} />
                    <Text className={styles.startButtonText}>{t("button.startCalculation")}</Text>
                </Box>
            </Box>

            <Divider className={styles.divider} />

            {/* Navigation Items */}
            <Stack gap="xs" className={styles.navSection}>
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    const isDisabled = item.disabled;

                    return (
                        <Box
                            key={item.id}
                            className={`${styles.navItem} ${isActive ? styles.active : ""} ${isDisabled ? styles.disabled : ""}`}
                            onClick={() => !isDisabled && onTabChange(item.id)}
                        >
                            <Icon size={20} className={styles.navIcon} />
                            <Text className={styles.navLabel}>{item.label}</Text>
                        </Box>
                    );
                })}
            </Stack>

            {/* Bottom section - Language toggle */}
            <Box className={styles.bottomSection}>
                <Divider className={styles.divider} />
                <Box
                    className={styles.langToggle}
                    onClick={() => setLanguage(language === "tr" ? "en" : "tr")}
                >
                    <Languages size={18} />
                    <Text className={styles.langText}>
                        {language === "tr" ? "English" : "Türkçe"}
                    </Text>
                </Box>
            </Box>
        </Box>
    );
}
