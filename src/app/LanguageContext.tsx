"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type Language = "tr" | "en";

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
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
        "nav.savedReports": "Kayıtlı Raporlar",
        "nav.home": "Ana Sayfa",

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
        "form.companyName": "Firma Adı",

        // Tooltips
        "tooltip.shiftDuration": "Vardiya boyunca geçen toplam süre (dakika cinsinden). Örn: 8 saat = 480 dk.",
        "tooltip.unplannedTime": "Planlanmayan molalar, yemek araları gibi üretim dışı süreler (dakika).",
        "tooltip.plannedStops": "Bakım, ayar değişikliği gibi önceden planlanan duruş süreleri (dakika).",
        "tooltip.unplannedStops": "Arıza, malzeme bekleme gibi beklenmeyen duruş süreleri (dakika).",
        "tooltip.totalProduction": "Vardiya boyunca üretilen toplam parça/ürün sayısı.",
        "tooltip.idealCycle": "Bir ürünün üretilmesi için gereken ideal/teorik süre (saniye cinsinden).",
        "tooltip.defects": "Kalite kontrolden geçemeyen, hurdaya ayrılan veya yeniden işlenen ürün sayısı.",
        "tooltip.companyName": "Raporun kaydedileceği firma/işletme adı.",
        "tooltip.lineMachine": "Verilerin ait olduğu üretim hattı veya makine adı.",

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
        "button.saveReport": "Rapor Kaydet",
        "button.exportPdf": "PDF İndir",
        "button.exportExcel": "Excel İndir",

        // Modal
        "modal.title": "OEE Hesaplama",

        // Dashboard
        "dashboard.welcome": "OEE Dashboard",
        "dashboard.noData": "Henüz hesaplama yapılmadı",
        "dashboard.noDataDesc": "Başlamak için yukarıdaki 'Hesaplama Başlat' butonuna tıklayın",
        "dashboard.lastCalculation": "Son Hesaplama",
        "dashboard.oeeBreakdown": "OEE Dağılımı",
        "dashboard.qualityBreakdown": "Kalite Dağılımı",

        // Excel
        "excel.title": "Excel Veri Yükleme",
        "excel.subtitle": "3-6 aylık OEE verilerinizi Excel dosyası olarak yükleyin",
        "excel.dropzone": "Excel dosyanızı sürükleyip bırakın",
        "excel.dropzoneHint": "veya dosya seçmek için tıklayın (.xlsx, .xls, .csv)",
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

        // Landing page
        "landing.badge": "TPM - Toplam Verimli Bakım",
        "landing.subtitle": "Üretim performansınızı profesyonel düzeyde ölçün, analiz edin ve optimize edin.",
        "landing.description": "OEE (Overall Equipment Effectiveness), üretim ekipmanlarınızın gerçek verimliliğini ölçen dünya standardında bir metriktir. Kullanılabilirlik, Performans ve Kalite bileşenlerini analiz ederek iyileştirme fırsatlarını ortaya koyar.",
        "landing.cta": "Hesaplamaya Başla",
        "landing.whatIsOee": "OEE Nedir?",
        "landing.whatIsOeeDesc": "OEE (Overall Equipment Effectiveness), üretim süreçlerinin etkinliğini üç temel bileşenle ölçen, Yalın Üretim (TPM) prensiplerine uygun bir performans göstergesidir.",
        "landing.availability": "Kullanılabilirlik",
        "landing.availabilityDesc": "Planlanan üretim süresinin ne kadarında gerçekten üretim yapıldığını ölçer.",
        "landing.performance": "Performans",
        "landing.performanceDesc": "Üretim hızınızın ideal hıza ne kadar yakın olduğunu gösterir.",
        "landing.quality": "Kalite",
        "landing.qualityDesc": "Üretilen ürünlerin ne kadarının kalite standartlarına uygun olduğunu ölçer.",
        "landing.worldClassTitle": "Dünya Standardı: %85",
        "landing.worldClassDesc": "Dünya genelinde OEE için kabul edilen referans değer %85'tir. Bu seviye, üretim süreçlerinizin 'Dünya Standardı' olduğunu gösterir.",
        "landing.critical": "Kritik - Acil iyileştirme gerekli",
        "landing.needsImprovement": "Gelişmeye açık - İyileştirme potansiyeli var",
        "landing.worldClass": "Dünya Standardı - Mükemmel performans",
        "landing.formula": "OEE Formülü",
        "landing.features": "Özellikler",
        "landing.feature1": "Manuel Hesaplama",
        "landing.feature1Desc": "4 adımlı sihirbaz ile adım adım OEE hesaplayın",
        "landing.feature2": "Excel Yükleme",
        "landing.feature2Desc": "Toplu verilerinizi Excel/CSV olarak yükleyip analiz edin",
        "landing.feature3": "Trend Analizi",
        "landing.feature3Desc": "Günlük ve aylık OEE trendlerini grafiklerle izleyin",
        "landing.feature4": "Rapor & Dışa Aktarma",
        "landing.feature4Desc": "Raporlarınızı kaydedin, PDF veya Excel olarak indirin",
        "landing.readyTitle": "Üretim Verimliliğinizi Ölçmeye Hazır mısınız?",
        "landing.readyDesc": "Hemen başlayın ve OEE performansınızı keşfedin.",

        // Saved Reports
        "reports.title": "Kayıtlı Raporlar",
        "reports.empty": "Henüz kaydedilmiş rapor bulunmuyor",
        "reports.emptyDesc": "Hesaplama yaptıktan sonra 'Rapor Kaydet' butonunu kullanarak raporlarınızı saklayabilirsiniz.",
        "reports.deleteConfirm": "Bu raporu silmek istediğinize emin misiniz?",
        "reports.saved": "Rapor başarıyla kaydedildi!",
        "reports.deleted": "Rapor silindi.",
        "reports.error": "İşlem sırasında bir hata oluştu.",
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
        "nav.savedReports": "Saved Reports",
        "nav.home": "Home",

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
        "form.companyName": "Company Name",

        // Tooltips
        "tooltip.shiftDuration": "Total time in the shift (in minutes). E.g., 8 hours = 480 min.",
        "tooltip.unplannedTime": "Non-production times like unplanned breaks, meals (in minutes).",
        "tooltip.plannedStops": "Planned downtime like maintenance, changeover (in minutes).",
        "tooltip.unplannedStops": "Unexpected stops like breakdowns, material waiting (in minutes).",
        "tooltip.totalProduction": "Total number of parts/products produced during the shift.",
        "tooltip.idealCycle": "Ideal/theoretical time to produce one unit (in seconds).",
        "tooltip.defects": "Number of products that failed quality checks, scrapped or reworked.",
        "tooltip.companyName": "Company name for the saved report.",
        "tooltip.lineMachine": "Production line or machine name for this data.",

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
        "button.saveReport": "Save Report",
        "button.exportPdf": "Download PDF",
        "button.exportExcel": "Download Excel",

        // Modal
        "modal.title": "OEE Calculation",

        // Dashboard
        "dashboard.welcome": "OEE Dashboard",
        "dashboard.noData": "No calculations yet",
        "dashboard.noDataDesc": "Click the 'Start Calculation' button above to begin",
        "dashboard.lastCalculation": "Last Calculation",
        "dashboard.oeeBreakdown": "OEE Breakdown",
        "dashboard.qualityBreakdown": "Quality Breakdown",

        // Excel
        "excel.title": "Excel Data Upload",
        "excel.subtitle": "Upload your 3-6 months OEE data as Excel file",
        "excel.dropzone": "Drag and drop your Excel file here",
        "excel.dropzoneHint": "or click to select file (.xlsx, .xls, .csv)",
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

        // Landing page
        "landing.badge": "TPM - Total Productive Maintenance",
        "landing.subtitle": "Measure, analyze, and optimize your production performance at a professional level.",
        "landing.description": "OEE (Overall Equipment Effectiveness) is a world-class metric that measures the real efficiency of your production equipment. It reveals improvement opportunities by analyzing Availability, Performance, and Quality components.",
        "landing.cta": "Start Calculating",
        "landing.whatIsOee": "What is OEE?",
        "landing.whatIsOeeDesc": "OEE (Overall Equipment Effectiveness) is a performance indicator aligned with Lean Manufacturing (TPM) principles that measures production process effectiveness through three key components.",
        "landing.availability": "Availability",
        "landing.availabilityDesc": "Measures how much of the planned production time was actually used for production.",
        "landing.performance": "Performance",
        "landing.performanceDesc": "Shows how close your production speed is to the ideal speed.",
        "landing.quality": "Quality",
        "landing.qualityDesc": "Measures how many of the produced items meet quality standards.",
        "landing.worldClassTitle": "World Class: 85%",
        "landing.worldClassDesc": "The globally accepted benchmark for OEE is 85%. This level indicates that your production processes are 'World Class'.",
        "landing.critical": "Critical - Urgent improvement needed",
        "landing.needsImprovement": "Needs improvement - Optimization potential exists",
        "landing.worldClass": "World Class - Excellent performance",
        "landing.formula": "OEE Formula",
        "landing.features": "Features",
        "landing.feature1": "Manual Calculation",
        "landing.feature1Desc": "Calculate OEE step by step with 4-step wizard",
        "landing.feature2": "Excel Upload",
        "landing.feature2Desc": "Upload bulk data as Excel/CSV and analyze",
        "landing.feature3": "Trend Analysis",
        "landing.feature3Desc": "Track daily and monthly OEE trends with charts",
        "landing.feature4": "Reports & Export",
        "landing.feature4Desc": "Save reports, download as PDF or Excel",
        "landing.readyTitle": "Ready to Measure Your Production Efficiency?",
        "landing.readyDesc": "Get started now and discover your OEE performance.",

        // Saved Reports
        "reports.title": "Saved Reports",
        "reports.empty": "No saved reports yet",
        "reports.emptyDesc": "After performing a calculation, use the 'Save Report' button to store your reports.",
        "reports.deleteConfirm": "Are you sure you want to delete this report?",
        "reports.saved": "Report saved successfully!",
        "reports.deleted": "Report deleted.",
        "reports.error": "An error occurred during the operation.",
    },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
    const [language, setLanguage] = useState<Language>("tr");

    const t = (key: string): string => {
        return translations[language][key] || key;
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
