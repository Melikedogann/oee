"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type Language = "tr" | "en";

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const translations = {
    tr: {
        // Header
        "app.title": "OEE Analyzer",
        "app.subtitle": "Toplam Ekipman Etkinliği",

        // Navigation
        "nav.dashboard": "Dashboard",
        "nav.dataEntry": "Veri Girişi",
        "nav.excelUpload": "Excel Yükle",
        "nav.metrics": "OEE Metrikleri",
        "nav.analysis": "Çoklu Analiz",

        // Steps
        "step.1": "Adım 1",
        "step.2": "Adım 2",
        "step.3": "Adım 3",
        "step.4": "Adım 4",
        "step.ppt": "Planlı Üretim Süresi (PPT)",
        "step.stopTime": "Duruş Süreleri",
        "step.production": "Üretim & Çevrim",
        "step.quality": "Kalite",

        // Form labels
        "form.shiftDuration": "Vardiya Süresi",
        "form.unplannedTime": "Planlanmayan Süre",
        "form.plannedStops": "Planlı Duruşlar",
        "form.unplannedStops": "Plansız Duruşlar",
        "form.totalProduction": "Toplam Üretim",
        "form.idealCycle": "İdeal Çevrim Süresi",
        "form.defects": "Hatalı Ürün",
        "form.lineMachine": "Hat / Makine (Opsiyonel)",

        // Units
        "unit.minutes": "dk",
        "unit.seconds": "sn",
        "unit.pieces": "adet",

        // Metrics
        "metric.ppt": "PPT",
        "metric.stopTime": "Toplam Duruş",
        "metric.netTime": "Net Çalışma",
        "metric.goodCount": "Sağlam Ürün",
        "metric.availability": "Kullanılabilirlik",
        "metric.performance": "Performans",
        "metric.quality": "Kalite",
        "metric.oee": "OEE",
        "metric.estimatedOee": "Tahmini OEE",

        // OEE Labels
        "oee.worldClass": "Dünya Standardı",
        "oee.good": "İyi Seviye",
        "oee.needsImprovement": "Gelişmeye Açık",
        "oee.critical": "Kritik",

        // Buttons
        "button.back": "Geri",
        "button.next": "İleri",
        "button.calculate": "OEE Hesapla",
        "button.newCalculation": "Yeni Hesaplama",
        "button.goToAnalysis": "Analize Git",
        "button.loadNewData": "Yeni Veri Yükle",
        "button.startCalculation": "Hesaplama Başlat",

        // Modal
        "modal.title": "OEE Hesaplama",

        // Dashboard
        "dashboard.welcome": "OEE Dashboard",
        "dashboard.noData": "Henüz hesaplama yapılmadı",
        "dashboard.noDataDesc": "Başlamak için yukarıdaki 'Hesaplama Başlat' butonuna tıklayın",
        "dashboard.lastCalculation": "Son Hesaplama",

        // Excel
        "excel.title": "Excel Veri Yükleme",
        "excel.subtitle": "3-6 aylık OEE verilerinizi Excel dosyası olarak yükleyin",
        "excel.dropzone": "Excel dosyanızı sürükleyip bırakın",
        "excel.dropzoneHint": "veya dosya seçmek için tıklayın (.xlsx, .xls)",
        "excel.error": "Hata",
        "excel.success": "Başarılı",
        "excel.recordsLoaded": "kayıt başarıyla yüklendi!",
        "excel.formatGuide": "Excel Format Rehberi",
        "excel.formatDescription": "Excel dosyanızda aşağıdaki sütunlar bulunmalıdır:",

        // Table headers
        "table.columnName": "Sütun Adı",
        "table.description": "Açıklama",
        "table.example": "Örnek",
        "table.date": "Tarih",
        "table.line": "Hat",
        "table.production": "Üretim",
        "table.defect": "Hatalı",

        // Analysis
        "analysis.title": "Çoklu Veri Analizi",
        "analysis.records": "Kayıt",
        "analysis.overallAverages": "Genel Ortalamalar",
        "analysis.avgOee": "Ort. OEE",
        "analysis.avgAvailability": "Ort. Kullanılabilirlik",
        "analysis.avgPerformance": "Ort. Performans",
        "analysis.avgQuality": "Ort. Kalite",
        "analysis.totalProduction": "Toplam Üretim",
        "analysis.goodProduct": "Sağlam Ürün",
        "analysis.defectProduct": "Hatalı Ürün",
        "analysis.minMaxOee": "Min/Max OEE",
        "analysis.dailyTrend": "OEE Trendi (Günlük)",
        "analysis.monthlyAvg": "Aylık Ortalamalar",
        "analysis.dataTable": "Veri Tablosu",

        // Preview
        "preview.title": "Anlık Önizleme",

        // Footer
        "footer.formula": "OEE = Kullanılabilirlik × Performans × Kalite",
    },
    en: {
        // Header
        "app.title": "OEE Analyzer",
        "app.subtitle": "Overall Equipment Effectiveness",

        // Navigation
        "nav.dashboard": "Dashboard",
        "nav.dataEntry": "Data Entry",
        "nav.excelUpload": "Excel Upload",
        "nav.metrics": "OEE Metrics",
        "nav.analysis": "Multi Analysis",

        // Steps
        "step.1": "Step 1",
        "step.2": "Step 2",
        "step.3": "Step 3",
        "step.4": "Step 4",
        "step.ppt": "Planned Production Time (PPT)",
        "step.stopTime": "Stop Time",
        "step.production": "Production & Cycle",
        "step.quality": "Quality",

        // Form labels
        "form.shiftDuration": "Shift Duration",
        "form.unplannedTime": "Unplanned Time",
        "form.plannedStops": "Planned Stops",
        "form.unplannedStops": "Unplanned Stops",
        "form.totalProduction": "Total Production",
        "form.idealCycle": "Ideal Cycle Time",
        "form.defects": "Defect Count",
        "form.lineMachine": "Line / Machine (Optional)",

        // Units
        "unit.minutes": "min",
        "unit.seconds": "sec",
        "unit.pieces": "pcs",

        // Metrics
        "metric.ppt": "PPT",
        "metric.stopTime": "Total Stop Time",
        "metric.netTime": "Net Operating Time",
        "metric.goodCount": "Good Count",
        "metric.availability": "Availability",
        "metric.performance": "Performance",
        "metric.quality": "Quality",
        "metric.oee": "OEE",
        "metric.estimatedOee": "Estimated OEE",

        // OEE Labels
        "oee.worldClass": "World Class",
        "oee.good": "Good Level",
        "oee.needsImprovement": "Needs Improvement",
        "oee.critical": "Critical",

        // Buttons
        "button.back": "Back",
        "button.next": "Next",
        "button.calculate": "Calculate OEE",
        "button.newCalculation": "New Calculation",
        "button.goToAnalysis": "Go to Analysis",
        "button.loadNewData": "Load New Data",
        "button.startCalculation": "Start Calculation",

        // Modal
        "modal.title": "OEE Calculation",

        // Dashboard
        "dashboard.welcome": "OEE Dashboard",
        "dashboard.noData": "No calculations yet",
        "dashboard.noDataDesc": "Click the 'Start Calculation' button above to begin",
        "dashboard.lastCalculation": "Last Calculation",

        // Excel
        "excel.title": "Excel Data Upload",
        "excel.subtitle": "Upload your 3-6 months OEE data as Excel file",
        "excel.dropzone": "Drag and drop your Excel file here",
        "excel.dropzoneHint": "or click to select file (.xlsx, .xls)",
        "excel.error": "Error",
        "excel.success": "Success",
        "excel.recordsLoaded": "records loaded successfully!",
        "excel.formatGuide": "Excel Format Guide",
        "excel.formatDescription": "Your Excel file should contain the following columns:",

        // Table headers
        "table.columnName": "Column Name",
        "table.description": "Description",
        "table.example": "Example",
        "table.date": "Date",
        "table.line": "Line",
        "table.production": "Production",
        "table.defect": "Defect",

        // Analysis
        "analysis.title": "Multi Data Analysis",
        "analysis.records": "Records",
        "analysis.overallAverages": "Overall Averages",
        "analysis.avgOee": "Avg. OEE",
        "analysis.avgAvailability": "Avg. Availability",
        "analysis.avgPerformance": "Avg. Performance",
        "analysis.avgQuality": "Avg. Quality",
        "analysis.totalProduction": "Total Production",
        "analysis.goodProduct": "Good Product",
        "analysis.defectProduct": "Defect Product",
        "analysis.minMaxOee": "Min/Max OEE",
        "analysis.dailyTrend": "OEE Trend (Daily)",
        "analysis.monthlyAvg": "Monthly Averages",
        "analysis.dataTable": "Data Table",

        // Preview
        "preview.title": "Live Preview",

        // Footer
        "footer.formula": "OEE = Availability × Performance × Quality",
    },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguage] = useState<Language>("tr");

    const t = (key: string): string => {
        return translations[language][key as keyof typeof translations.tr] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return context;
}
