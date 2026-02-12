"use client";

import { Box, Stack, Divider, Text } from "@mantine/core";
import {
    LayoutDashboard,
    FileSpreadsheet,
    TrendingUp,
    Languages,
    Calculator,
    Save,
    Home,
} from "lucide-react";
import { useLanguage } from "../LanguageContext";
import styles from "./Sidebar.module.css";

interface SidebarProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
    excelDataLoaded: boolean;
    onStartCalculation: () => void;
    onGoHome: () => void;
}

export function Sidebar({ activeTab, onTabChange, excelDataLoaded, onStartCalculation, onGoHome }: SidebarProps) {
    const { language, setLanguage, t } = useLanguage();

    const navItems = [
        { id: "home", icon: Home, label: t("nav.home"), action: onGoHome },
        { id: "dashboard", icon: LayoutDashboard, label: t("nav.dashboard") },
        { id: "start-calc", icon: Calculator, label: t("button.calculate"), action: onStartCalculation, special: true },
        { id: "excelYukle", icon: FileSpreadsheet, label: t("nav.excelUpload") },
        { id: "excelAnaliz", icon: TrendingUp, label: t("nav.analysis"), disabled: !excelDataLoaded },
        { id: "savedReports", icon: Save, label: t("nav.savedReports") },
        { id: "language", icon: Languages, label: language === "tr" ? "English" : "Türkçe", action: () => setLanguage(language === "tr" ? "en" : "tr") },
    ];

    return (
        <Box className={styles.sidebar}>
            {/* Logo Section - Hidden on Mobile */}
            <Box className={styles.logoSection}>
                <Box className={styles.logoContainer}>
                    <Calculator size={28} color="white" />
                </Box>
                <Text className={styles.appName}>OEE Analyzer</Text>
                <Text className={styles.appSubtitle}>{t("app.subtitle")}</Text>
            </Box>

            <Divider className={styles.divider} />

            {/* Desktop Action Section - Hidden on Mobile via CSS, but we moved functionality to navItems */}
            <Box className={`${styles.actionSection} ${styles.desktopOnly}`}>
                <Box className={styles.startButton} onClick={onStartCalculation}>
                    <Calculator size={18} />
                    <Text className={styles.startButtonText}>{t("button.startCalculation")}</Text>
                </Box>
            </Box>

            <Divider className={`${styles.divider} ${styles.desktopOnly}`} />

            {/* Navigation Items - Visible on Mobile Bottom Bar */}
            <Stack gap="xs" className={styles.navSection}>
                {navItems.map((item) => {
                    // Filter out items that shouldn't be in the main list on desktop if they are duplicated
                    // But actually, we want Home and Language at bottom on desktop.
                    // Let's hide Home and Language from this main list on DESKTOP via CSS classes?
                    // Or just handle rendering logic here.

                    const isDesktopBottomItem = item.id === "home" || item.id === "language";
                    const isDesktopActionItem = item.id === "start-calc";

                    return (
                        <Box
                            key={item.id}
                            className={`
                                ${styles.navItem} 
                                ${activeTab === item.id ? styles.active : ""} 
                                ${item.disabled ? styles.disabled : ""}
                                ${isDesktopBottomItem || isDesktopActionItem ? styles.mobileOnlyItem : ""} 
                            `}
                            onClick={() => {
                                if (item.disabled) return;
                                if (item.action) {
                                    item.action();
                                } else {
                                    onTabChange(item.id);
                                }
                            }}
                        >
                            <item.icon size={20} className={styles.navIcon} />
                            <Text className={styles.navLabel}>{item.label}</Text>
                        </Box>
                    );
                })}
            </Stack>

            {/* Desktop Bottom Section */}
            <Box className={styles.bottomSection}>
                <Divider className={styles.divider} />
                <Box className={styles.navItem} onClick={onGoHome}>
                    <Home size={18} />
                    <Text className={styles.navLabel}>{t("nav.home")}</Text>
                </Box>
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
