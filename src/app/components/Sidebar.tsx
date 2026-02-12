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

    // All nav items for mobile bottom bar (7 items)
    const mobileNavItems = [
        { id: "home", icon: Home, label: t("nav.home"), action: onGoHome },
        { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
        { id: "excelYukle", icon: FileSpreadsheet, label: "Excel" },
        { id: "start-calc", icon: Calculator, label: "OEE", action: onStartCalculation, special: true },
        { id: "excelAnaliz", icon: TrendingUp, label: t("nav.analysis"), disabled: !excelDataLoaded },
        { id: "savedReports", icon: Save, label: t("nav.savedReports") },
        { id: "language", icon: Languages, label: language === "tr" ? "EN" : "TR", action: () => setLanguage(language === "tr" ? "en" : "tr") },
    ];

    // Desktop nav items
    const desktopNavItems = [
        { id: "dashboard", icon: LayoutDashboard, label: t("nav.dashboard") },
        { id: "excelYukle", icon: FileSpreadsheet, label: t("nav.excelUpload") },
        { id: "excelAnaliz", icon: TrendingUp, label: t("nav.analysis"), disabled: !excelDataLoaded },
        { id: "savedReports", icon: Save, label: t("nav.savedReports") },
    ];

    return (
        <Box className={styles.sidebar}>
            {/* ===== MOBILE BOTTOM NAV (shown via CSS on ≤600px) ===== */}
            <Box className={styles.mobileNav}>
                {mobileNavItems.map((item) => {
                    const isActive = activeTab === item.id;
                    const isSpecial = item.special;
                    const isDisabled = item.disabled;

                    return (
                        <Box
                            key={item.id}
                            className={`
                                ${styles.mobileNavItem}
                                ${isActive ? styles.mobileActive : ""}
                                ${isSpecial ? styles.mobileCalcButton : ""}
                                ${isDisabled ? styles.mobileDisabled : ""}
                            `}
                            onClick={() => {
                                if (isDisabled) return;
                                if (item.action) {
                                    item.action();
                                } else {
                                    onTabChange(item.id);
                                }
                            }}
                        >
                            {isSpecial ? (
                                <Box className={styles.calcButtonInner}>
                                    <item.icon size={22} />
                                </Box>
                            ) : (
                                <>
                                    <item.icon size={20} className={styles.mobileNavIcon} />
                                    <Text className={styles.mobileNavLabel}>{item.label}</Text>
                                </>
                            )}
                        </Box>
                    );
                })}
            </Box>

            {/* ===== DESKTOP SIDEBAR (shown via CSS on >600px) ===== */}
            <Box className={styles.desktopContent}>
                {/* Logo Section */}
                <Box className={styles.logoSection}>
                    <Box className={styles.logoContainer}>
                        <Calculator size={28} color="white" />
                    </Box>
                    <Text className={styles.appName}>OEE Analyzer</Text>
                    <Text className={styles.appSubtitle}>{t("app.subtitle")}</Text>
                </Box>

                <Divider className={styles.divider} />

                {/* Desktop Action Button */}
                <Box className={styles.actionSection}>
                    <Box className={styles.startButton} onClick={onStartCalculation}>
                        <Calculator size={18} />
                        <Text className={styles.startButtonText}>{t("button.startCalculation")}</Text>
                    </Box>
                </Box>

                <Divider className={styles.divider} />

                {/* Navigation Items */}
                <Stack gap="xs" className={styles.navSection}>
                    {desktopNavItems.map((item) => (
                        <Box
                            key={item.id}
                            className={`
                                ${styles.navItem} 
                                ${activeTab === item.id ? styles.active : ""} 
                                ${item.disabled ? styles.disabled : ""}
                            `}
                            onClick={() => {
                                if (item.disabled) return;
                                onTabChange(item.id);
                            }}
                        >
                            <item.icon size={20} className={styles.navIcon} />
                            <Text className={styles.navLabel}>{item.label}</Text>
                        </Box>
                    ))}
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
        </Box>
    );
}
