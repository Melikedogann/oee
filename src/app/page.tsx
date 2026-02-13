"use client";

import { useState, useCallback, useEffect } from "react";
import {
  Container,
  Button,
  Group,
  Paper,
  Title,
  Text,
  Stack,
  Box,
  Badge,
  Progress,
  SimpleGrid,
  Table,
  ScrollArea,
  Alert,
  ActionIcon,
  Tooltip,
  Checkbox,
} from "@mantine/core";
import { BarChart, LineChart } from "@mantine/charts";
import { Dropzone, MS_EXCEL_MIME_TYPE } from "@mantine/dropzone";
import * as XLSX from "xlsx";

const DROPZONE_ACCEPT = {
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.ms-excel': ['.xls'],
  'text/csv': ['.csv'],
  'application/csv': ['.csv'],
  'text/x-csv': ['.csv'],
  'text/plain': ['.csv', '.txt']
};
import {
  Clock,
  Pause,
  Activity,
  CheckCircle,
  TrendingUp,
  Calculator,
  Save,
  FileDown,
  FileSpreadsheet,
  Trash2,
  Download,
  Languages,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  Legend,
} from "recharts";
import styles from "./page.module.css";
import { v4 as uuidv4 } from "uuid";
import { Sidebar } from "./components/Sidebar";
import { GaugeChart } from "./components/GaugeChart";
import { OEEFormModal } from "./components/OEEFormModal";
import { LandingPage } from "./components/LandingPage";
import { useLanguage } from "./LanguageContext";
import { supabase } from "./lib/supabase";
import { ExportLanguageModal } from "./components/ExportLanguageModal";
import { exportToPDF, exportToExcel, exportMultiToExcel, downloadExcelTemplate } from "./lib/exportUtils";

interface OEEResults {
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
}

interface ExcelRecord {
  tarih: string;
  hat: string;
  vardiyaSuresi: number;
  planlanmayanSure: number;
  planliDurus: number;
  plansizDurus: number;
  toplamUretim: number;
  idealCevrim: number;
  hataliUrun: number;
  ppt: number;
  stopTime: number;
  netTime: number;
  goodCount: number;
  availability: number;
  performance: number;
  quality: number;
  oee: number;
}

interface MonthlyStats {
  month: string;
  avgOEE: number;
  avgAvailability: number;
  avgPerformance: number;
  avgQuality: number;
  totalProduction: number;
  totalDefects: number;
  recordCount: number;
}

interface SavedReport {
  id: string;
  firma_adi: string;
  hat: string | null;
  tarih: string;
  oee: number;
  availability: number;
  performance: number;
  quality: number;
  created_at: string;
  vardiya_suresi: number;
  planlenmayan_sure: number;
  planli_durus: number;
  plansiz_durus: number;
  toplam_uretim: number;
  ideal_cevrim: number;
  hatali_urun: number;
  ppt: number;
  stop_time: number;
  net_time: number;
  good_count: number;
  batch_id: string | null;
  report_name: string | null;
  raw_data: ExcelRecord;
}

import { useMediaQuery } from "@mantine/hooks";

export default function OEECalculator() {
  const { t, language, setLanguage } = useLanguage();
  const [showLanding, setShowLanding] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [modalOpened, setModalOpened] = useState(false);
  const [oeeResults, setOeeResults] = useState<OEEResults | null>(null);

  const isMobile = useMediaQuery("(max-width: 50em)");
  const gaugeSize = isMobile ? 200 : 300;

  // Excel data state
  const [excelData, setExcelData] = useState<ExcelRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Saved reports
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [selectedAnalysisBatches, setSelectedAnalysisBatches] = useState<string[]>([]);

  // Export Modal State
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportData, setExportData] = useState<OEEReportData | null>(null);

  interface OEEReportData {
    firmaAdi: string;
    hat?: string;
    tarih: string;
    vardiyaSuresi: number;
    planlanmayanSure: number;
    planliDurus: number;
    plansizDurus: number;
    toplamUretim: number;
    idealCevrim: number;
    hataliUrun: number;
    ppt: number;
    stopTime: number;
    netTime: number;
    goodCount: number;
    availability: number;
    performance: number;
    quality: number;
    oee: number;
  }

  // Fetch saved reports
  const fetchReports = useCallback(async () => {
    const { data, error } = await supabase
      .from("oee_reports")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setSavedReports(data);
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // Handle calculation results from modal
  const handleCalculate = (results: OEEResults) => {
    setOeeResults(results);
    setActiveTab("dashboard");
  };

  // Save report to Supabase
  const handleSaveReport = async () => {
    if (!oeeResults) return;
    const { error } = await supabase.from("oee_reports").insert({
      firma_adi: oeeResults.firmaAdi || "Bilinmiyor",
      hat: oeeResults.firmaHat || null,
      tarih: new Date().toISOString().split("T")[0],
      vardiya_suresi: oeeResults.vardiyaSuresi,
      planlenmayan_sure: oeeResults.planlanmayanSure,
      planli_durus: oeeResults.planliDurus,
      plansiz_durus: oeeResults.plansizDurus,
      toplam_uretim: oeeResults.toplamUretim,
      ideal_cevrim: oeeResults.idealCevrim,
      hatali_urun: oeeResults.hataliUrun,
      ppt: oeeResults.ppt,
      stop_time: oeeResults.stopTime,
      net_time: oeeResults.netTime,
      good_count: oeeResults.goodCount,
      availability: oeeResults.availability,
      performance: oeeResults.performance,
      quality: oeeResults.quality,
      oee: oeeResults.oee,
      source: "manual",
      batch_id: uuidv4(),
      report_name: language === "tr" ? "Manuel Giriş" : "Manual Entry"
    });
    if (error) {
      setSaveMessage(t("reports.error"));
    } else {
      setSaveMessage(t("reports.saved"));
      fetchReports();
    }
    setTimeout(() => setSaveMessage(null), 3000);
  };

  // Delete report
  const handleDeleteReport = async (id: string) => {
    await supabase.from("oee_reports").delete().eq("id", id);
    setSaveMessage(t("reports.deleted"));
    fetchReports();
    setTimeout(() => setSaveMessage(null), 3000);
  };

  // Export handlers
  const handleExportPDFClick = (data?: OEEReportData) => {
    const dataToExport = data || (oeeResults ? {
      firmaAdi: oeeResults.firmaAdi,
      hat: oeeResults.firmaHat,
      tarih: new Date().toISOString().split("T")[0],
      vardiyaSuresi: oeeResults.vardiyaSuresi,
      planlanmayanSure: oeeResults.planlanmayanSure,
      planliDurus: oeeResults.planliDurus,
      plansizDurus: oeeResults.plansizDurus,
      toplamUretim: oeeResults.toplamUretim,
      idealCevrim: oeeResults.idealCevrim,
      hataliUrun: oeeResults.hataliUrun,
      ppt: oeeResults.ppt,
      stopTime: oeeResults.stopTime,
      netTime: oeeResults.netTime,
      goodCount: oeeResults.goodCount,
      availability: oeeResults.availability,
      performance: oeeResults.performance,
      quality: oeeResults.quality,
      oee: oeeResults.oee,
    } : null);

    if (dataToExport) {
      setExportData(dataToExport);
      setExportModalOpen(true);
    }
  };

  const handleExportConfirm = (lang: "tr" | "en") => {
    if (exportData) {
      exportToPDF(exportData, lang);
    }
    setExportModalOpen(false);
  };

  const handleExportExcel = () => {
    if (!oeeResults) return;
    exportToExcel({
      firmaAdi: oeeResults.firmaAdi,
      hat: oeeResults.firmaHat,
      tarih: new Date().toISOString().split("T")[0],
      vardiyaSuresi: oeeResults.vardiyaSuresi,
      planlanmayanSure: oeeResults.planlanmayanSure,
      planliDurus: oeeResults.planliDurus,
      plansizDurus: oeeResults.plansizDurus,
      toplamUretim: oeeResults.toplamUretim,
      idealCevrim: oeeResults.idealCevrim,
      hataliUrun: oeeResults.hataliUrun,
      ppt: oeeResults.ppt,
      stopTime: oeeResults.stopTime,
      netTime: oeeResults.netTime,
      goodCount: oeeResults.goodCount,
      availability: oeeResults.availability,
      performance: oeeResults.performance,
      quality: oeeResults.quality,
      oee: oeeResults.oee,
    }, language);
  };

  // Analyze selected batches
  const handleAnalyzeBatches = (batchIds: string[]) => {
    // Find all reports belonging to these batches
    const selectedReports = savedReports.filter(r =>
      batchIds.includes(r.batch_id || r.created_at.split('T')[0])
    );

    // Map to ExcelRecord using raw_data if available, or reconstructing from columns
    const newExcelData: ExcelRecord[] = selectedReports.map(r => {
      // If raw_data exists and has minimal required fields, use it
      if (r.raw_data && r.raw_data.oee !== undefined) {
        return r.raw_data;
      }

      // Fallback: reconstruction
      return {
        tarih: r.tarih,
        hat: r.hat || "",
        vardiyaSuresi: r.vardiya_suresi || 0,
        planlanmayanSure: r.planlenmayan_sure || 0,
        planliDurus: r.planli_durus || 0,
        plansizDurus: r.plansiz_durus || 0,
        toplamUretim: r.toplam_uretim || 0,
        idealCevrim: r.ideal_cevrim || 0,
        hataliUrun: r.hatali_urun || 0,
        ppt: r.ppt || 0,
        stopTime: r.stop_time || 0,
        netTime: r.net_time || 0,
        goodCount: r.good_count || 0,
        availability: Number(r.availability) || 0,
        performance: Number(r.performance) || 0,
        quality: Number(r.quality) || 0,
        oee: Number(r.oee) || 0,
      };
    });

    if (newExcelData.length > 0) {
      setExcelData(newExcelData);
      setActiveTab("excelAnaliz");
      setSelectedAnalysisBatches([]); // Clear selection
    }
  };

  // Process Excel data
  const processExcelFile = useCallback((file: File) => {
    setIsLoading(true);
    setUploadError(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawData = XLSX.utils.sheet_to_json(worksheet);

        // Normalize keys (trim whitespace)
        let jsonData = rawData.map((row: any) => {
          const newRow: any = {};
          Object.keys(row).forEach(key => {
            newRow[key.trim()] = row[key];
          });
          return newRow;
        });

        // Required columns check based on new user request
        const requiredColumns = [
          "WORKINGTIME",
          "Duruş Süresi(Dk)",
          "Net Üretim Süresi (Dk)",
          "Üretilen Net Miktar",
          "Hatalı Üretim Miktarı",
          "Parça Üretim Süresi (Dk.)",
          "Toplam Cyctime (Dk)",
          "TOPLAMURTIM"
        ];

        let finalData = jsonData;

        if (jsonData.length > 0) {
          let firstRow = jsonData[0] as any;
          let missingColumns = requiredColumns.filter(col => !(col in firstRow));

          // If columns match perfectly, proceed.
          // If NOT, try AI mapping.
          if (missingColumns.length > 0) {
            console.log("Missing columns:", missingColumns, ". Attempting AI mapping...");
            setUploadError(language === "tr" ? "Sütunlar eşleşmedi, yapay zeka ile analiz ediliyor..." : "Columns mismatch, analyzing with AI...");

            try {
              const response = await fetch("/api/parse-excel", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  headers: Object.keys(firstRow),
                  sampleRows: jsonData.slice(0, 3)
                }),
              });

              const result = await response.json();
              if (result.mapping) {
                console.log("AI Mapping:", result.mapping);

                // Apply mapping to ALL rows
                const mappedData = jsonData.map((row: any) => {
                  const newRow: any = { ...row };
                  Object.entries(result.mapping).forEach(([standardCol, foundCol]) => {
                    const colName = foundCol as string;
                    if (colName && row[colName] !== undefined) {
                      newRow[standardCol] = row[colName];
                    }
                  });
                  return newRow;
                });

                finalData = mappedData;
              }
            } catch (aiError) {
              console.error("AI map error", aiError);
            }
          }

          // Re-check after potential AI mapping
          const finalFirstRow = finalData[0] as any;
          const finalMissingColumns = requiredColumns.filter(col => !(col in finalFirstRow));

          if (finalMissingColumns.length > 0) {
            console.error("Still missing columns:", finalMissingColumns);
            throw new Error(
              language === "tr"
                ? `Eksik sütunlar: ${finalMissingColumns.join(", ")} (AI eşleştiremedi)`
                : `Missing columns: ${finalMissingColumns.join(", ")} (AI could not map)`
            );
          }
        }

        // Helper to find value by potential column names (fuzzy match)
        const findColumnValue = (row: any, keywords: string[]): string | undefined => {
          const keys = Object.keys(row);
          for (const keyword of keywords) {
            // 1. Exact match (case insensitive)
            const exactMatch = keys.find(k => k.toLowerCase() === keyword.toLowerCase());
            if (exactMatch) return row[exactMatch];

            // 2. Contains match (case insensitive)
            const containsMatch = keys.find(k => k.toLowerCase().includes(keyword.toLowerCase()));
            if (containsMatch) return row[containsMatch];
          }
          return undefined;
        };

        const processedData: ExcelRecord[] = [];
        const reportsToSave: any[] = [];
        const batchId = uuidv4();
        const reportName = file.name;

        finalData.forEach((row: any) => {
          // 1. Data Mapping
          // Try to find Hat/Machine name using various keywords
          const hatValue = findColumnValue(row, [
            "Hangi İs Merkezi Bileseni",
            "İş Açıklaması",
            "Is Aciklamasi",
            "İş Merkezi",
            "Is Merkezi",
            "Tezgah",
            "Makine",
            "Hat",
            "Line",
            "Station"
          ]);

          const workingTime = Number(findColumnValue(row, ["Workingtime", "WORKINGTIME", "Planlanan Süre"]) || 0);
          const durusSuresi = Number(findColumnValue(row, ["Duruş Süresi (Dk)", "Duruş Süresi(Dk)", "Plansız Duruş"]) || 0);
          const netUretimSuresi = Number(findColumnValue(row, ["Çalışma Süresi (Dk)", "Calisma Suresi", "Fiili Çalışma Süresi", "Net Üretim Süresi (Dk)", "Net Çalışma Süresi"]) || 0);

          // Fuzzy match for production data
          const uretilenNetMiktarVal = findColumnValue(row, ["Üretilen Net Miktar", "Uretilen Net Miktar", "Sağlam", "Saglam", "Net Üretim", "Good"]);
          const uretilenNetMiktar = Number(uretilenNetMiktarVal || 0); // Sağlam

          const hataliVal = findColumnValue(row, ["Hatalı Üretim Miktarı", "Hatali Uretim Miktari", "Hata", "Defect", "Scrap"]);
          const hataliUretimMiktari = Number(hataliVal || 0); // Hata

          const parcaUretimSuresi = Number(findColumnValue(row, ["Parça Üretim Süresi (Dk)", "Parça Üretim Süresi (Dk.)", "İdeal Çevrim"]) || 0);
          const toplamCyctime = Number(findColumnValue(row, ["Net Üretim Süresi (Dk)", "Net Uretim Suresi", "Toplam Cyctime (Dk)", "Performans Payı"]) || 0);

          const toplamUretimVal = findColumnValue(row, ["Toplam Üretim", "TOPLAMURTIM", "Total Production"]);
          let toplamUretim = Number(toplamUretimVal || 0); // Kalite Paydası

          // Fallback: If total production is 0 or missing, calculate it
          if (toplamUretim === 0 && uretilenNetMiktar > 0) {
            toplamUretim = uretilenNetMiktar + hataliUretimMiktari;
          }

          // 2. OEE Engine Calculations
          // Kullanılabilirlik = Net Üretim Süresi / WORKINGTIME
          const availability = workingTime > 0 ? (netUretimSuresi / workingTime) * 100 : 0;

          // Performans = Toplam Cyctime / Net Üretim Süresi
          let performance = netUretimSuresi > 0 ? (toplamCyctime / netUretimSuresi) * 100 : 0;
          performance = Math.min(performance, 100); // Cap at 100%

          // Kalite = Üretilen Net Miktar / TOPLAMURTIM
          const quality = toplamUretim > 0 ? (uretilenNetMiktar / toplamUretim) * 100 : 0;

          // Genel OEE
          const oee = (availability * performance * quality) / 10000;

          const record: ExcelRecord = {
            tarih: row["Tarih"] || new Date().toISOString().split("T")[0],
            hat: hatValue || "Hat 1",
            vardiyaSuresi: workingTime,
            planlanmayanSure: 0,
            planliDurus: 0,
            plansizDurus: durusSuresi,
            toplamUretim: toplamUretim,
            idealCevrim: parcaUretimSuresi * 60,
            hataliUrun: hataliUretimMiktari,
            ppt: workingTime,
            stopTime: durusSuresi,
            netTime: netUretimSuresi,
            goodCount: uretilenNetMiktar,
            availability,
            performance,
            quality,
            oee,
          };

          processedData.push(record);

          // Prepare for DB
          reportsToSave.push({
            firma_adi: row["Firma Adı"] || "Excel Upload",
            hat: record.hat,
            tarih: record.tarih,
            vardiya_suresi: record.vardiyaSuresi,
            planlenmayan_sure: 0,
            planli_durus: 0,
            plansiz_durus: record.plansizDurus,
            toplam_uretim: record.toplamUretim,
            ideal_cevrim: record.idealCevrim,
            hatali_urun: record.hataliUrun,
            ppt: record.ppt,
            stop_time: record.stopTime,
            net_time: record.netTime,
            good_count: record.goodCount,
            availability: record.availability,
            performance: record.performance,
            quality: record.quality,
            oee: record.oee,
            source: "excel",
            raw_data: row,
            batch_id: batchId,
            report_name: reportName
          });
        });

        setExcelData(processedData);
        setActiveTab("excelAnaliz");

        // 3. Save to Supabase
        if (reportsToSave.length > 0) {
          const { error } = await supabase.from("oee_reports").insert(reportsToSave);
          if (error) {
            console.error("Error saving Excel logs:", error);
            setSaveMessage(language === "tr" ? "Veriler yüklendi ancak veritabanına kaydedilemedi." : "Data loaded but failed to save to database.");
          } else {
            setSaveMessage(language === "tr" ? "Veriler başarıyla analiz edildi ve kaydedildi." : "Data successfully analyzed and saved.");
            fetchReports(); // Refresh saved reports list
          }
          setTimeout(() => setSaveMessage(null), 5000);
        }

      } catch (error: any) {
        console.error("Excel Error:", error);
        setUploadError(error.message);
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsBinaryString(file);
  }, [language, fetchReports]);

  // Monthly stats
  const getMonthlyStats = (): MonthlyStats[] => {
    const monthlyMap = new Map<string, ExcelRecord[]>();
    excelData.forEach(record => {
      const date = new Date(record.tarih);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      if (!monthlyMap.has(monthKey)) monthlyMap.set(monthKey, []);
      monthlyMap.get(monthKey)!.push(record);
    });

    const stats: MonthlyStats[] = [];
    monthlyMap.forEach((records, month) => {
      const sums = records.reduce((acc, r) => {
        const netTime = (typeof r.netTime === 'number' && !isNaN(r.netTime)) ? r.netTime : 0;
        const plannedTime = (typeof r.vardiyaSuresi === 'number' && !isNaN(r.vardiyaSuresi)) ? r.vardiyaSuresi : 0;
        const goodCount = (typeof r.goodCount === 'number' && !isNaN(r.goodCount)) ? r.goodCount : 0;
        const totalProduction = (typeof r.toplamUretim === 'number' && !isNaN(r.toplamUretim)) ? r.toplamUretim : 0;
        const idealCycleTimeSeconds = (typeof r.idealCevrim === 'number' && !isNaN(r.idealCevrim)) ? r.idealCevrim : 0;
        const theoreticalTimeSeconds = idealCycleTimeSeconds * totalProduction;

        return {
          sumNetTime: acc.sumNetTime + netTime,
          sumPlannedTime: acc.sumPlannedTime + plannedTime,
          sumGoodCount: acc.sumGoodCount + goodCount,
          sumTotalProduction: acc.sumTotalProduction + totalProduction,
          sumTheoreticalTimeSeconds: acc.sumTheoreticalTimeSeconds + theoreticalTimeSeconds,
          totalDefects: acc.totalDefects + ((typeof r.hataliUrun === 'number' && !isNaN(r.hataliUrun)) ? r.hataliUrun : 0),
        };
      }, {
        sumNetTime: 0,
        sumPlannedTime: 0,
        sumGoodCount: 0,
        sumTotalProduction: 0,
        sumTheoreticalTimeSeconds: 0,
        totalDefects: 0,
      });

      const avgAvailability = sums.sumPlannedTime > 0 ? (sums.sumNetTime / sums.sumPlannedTime) * 100 : 0;
      const avgPerformance = sums.sumNetTime > 0 ? (sums.sumTheoreticalTimeSeconds / (sums.sumNetTime * 60)) * 100 : 0;
      const avgQuality = sums.sumTotalProduction > 0 ? (sums.sumGoodCount / sums.sumTotalProduction) * 100 : 0;
      const avgOEE = (avgAvailability * avgPerformance * avgQuality) / 10000;

      stats.push({
        month,
        avgOEE,
        avgAvailability,
        avgPerformance: Math.min(avgPerformance, 100),
        avgQuality,
        totalProduction: sums.sumTotalProduction,
        totalDefects: sums.totalDefects,
        recordCount: records.length,
      });
    });
    return stats.sort((a, b) => a.month.localeCompare(b.month));
  };

  // Overall stats
  const getOverallStats = () => {
    if (excelData.length === 0) return null;

    const totals = excelData.reduce(
      (acc, r) => {
        const netTime = (typeof r.netTime === 'number' && !isNaN(r.netTime)) ? r.netTime : 0;
        const plannedTime = (typeof r.vardiyaSuresi === 'number' && !isNaN(r.vardiyaSuresi)) ? r.vardiyaSuresi : 0;
        const goodCount = (typeof r.goodCount === 'number' && !isNaN(r.goodCount)) ? r.goodCount : 0;
        const totalProduction = (typeof r.toplamUretim === 'number' && !isNaN(r.toplamUretim)) ? r.toplamUretim : 0;
        const idealCycleTimeSeconds = (typeof r.idealCevrim === 'number' && !isNaN(r.idealCevrim)) ? r.idealCevrim : 0;

        // Performance Numerator: Total Theoretical Time (Seconds)
        const theoreticalTimeSeconds = idealCycleTimeSeconds * totalProduction;

        return {
          sumNetTime: acc.sumNetTime + netTime,
          sumPlannedTime: acc.sumPlannedTime + plannedTime,
          sumGoodCount: acc.sumGoodCount + goodCount,
          sumTotalProduction: acc.sumTotalProduction + totalProduction,
          sumTheoreticalTimeSeconds: acc.sumTheoreticalTimeSeconds + theoreticalTimeSeconds,
          totalDefects: acc.totalDefects + ((typeof r.hataliUrun === 'number' && !isNaN(r.hataliUrun)) ? r.hataliUrun : 0),
        };
      },
      {
        sumNetTime: 0,
        sumPlannedTime: 0,
        sumGoodCount: 0,
        sumTotalProduction: 0,
        sumTheoreticalTimeSeconds: 0,
        totalDefects: 0,
      }
    );

    // 1. Overall Availability = Sum(NetTime) / Sum(PlannedTime)
    const overallAvailability = totals.sumPlannedTime > 0
      ? (totals.sumNetTime / totals.sumPlannedTime) * 100
      : 0;

    // 2. Overall Performance = Sum(TheoreticalTime) / Sum(NetTime)
    // Note: NetTime is in minutes, so multiply by 60 to convert to seconds
    const overallPerformance = totals.sumNetTime > 0
      ? (totals.sumTheoreticalTimeSeconds / (totals.sumNetTime * 60)) * 100
      : 0;

    // 3. Overall Quality = Sum(GoodCount) / Sum(TotalProduction)
    const overallQuality = totals.sumTotalProduction > 0
      ? (totals.sumGoodCount / totals.sumTotalProduction) * 100
      : 0;

    // 4. Overall OEE = A * P * Q
    const overallOEE = (overallAvailability * overallPerformance * overallQuality) / 10000;

    return {
      avgOEE: overallOEE,
      avgAvailability: overallAvailability,
      avgPerformance: Math.min(overallPerformance, 100), // Cap at 100% just in case
      avgQuality: overallQuality,
      totalProduction: totals.sumTotalProduction,
      totalGood: totals.sumGoodCount,
      totalDefects: totals.totalDefects,
      recordCount: excelData.length,
    };
  };

  const getOEEColor = (value: number) => {
    if (value >= 85) return "green";
    if (value >= 65) return "yellow";
    return "red";
  };

  const getOEELabel = (value: number) => {
    if (value >= 85) return t("oee.worldClass");
    if (value >= 65) return t("oee.needsImprovement");
    return t("oee.critical");
  };

  const monthlyStats = getMonthlyStats();
  const overallStats = getOverallStats();

  // Chart data
  const trendChartData = excelData.map((record) => ({
    date: record.tarih,
    OEE: Number(record.oee.toFixed(1)),
    [t("metric.availability")]: Number(record.availability.toFixed(1)),
    [t("metric.performance")]: Number(record.performance.toFixed(1)),
    [t("metric.quality")]: Number(record.quality.toFixed(1)),
  }));

  const monthlyChartData = monthlyStats.map(stat => ({
    month: stat.month,
    OEE: Number(stat.avgOEE.toFixed(1)),
    [t("metric.availability")]: Number(stat.avgAvailability.toFixed(1)),
    [t("metric.performance")]: Number(stat.avgPerformance.toFixed(1)),
    [t("metric.quality")]: Number(stat.avgQuality.toFixed(1)),
  }));

  // Donut chart data for OEE breakdown
  const donutData = oeeResults ? [
    { name: t("metric.availability"), value: Number(oeeResults.availability.toFixed(1)), fill: "#3b82f6" },
    { name: t("metric.performance"), value: Number(oeeResults.performance.toFixed(1)), fill: "#eab308" },
    { name: t("metric.quality"), value: Number(oeeResults.quality.toFixed(1)), fill: "#22c55e" },
  ] : [];

  // Quality stacked bar data
  const qualityBarData = oeeResults ? [
    {
      name: t("dashboard.qualityBreakdown"),
      [t("metric.goodCount")]: oeeResults.goodCount,
      [t("form.defects")]: oeeResults.hataliUrun,
    },
  ] : [];

  // Landing page
  if (showLanding) {
    return <LandingPage onStart={() => setShowLanding(false)} />;
  }

  // Handle tab change with modal closing
  const handleTabChange = (tab: string) => {
    setModalOpened(false);
    setExportModalOpen(false);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStartCalculation = () => {
    setModalOpened(true);
    // Reset logic is handled inside the modal or we can force it here if we lift state.
    // Ideally modal handles its own reset on open.
  };

  return (
    <Box className={styles.appContainer}>
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        excelDataLoaded={excelData.length > 0}
        onStartCalculation={handleStartCalculation}
        onGoHome={() => setShowLanding(true)}
      />

      {/* OEE Form Modal */}
      <OEEFormModal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        onCalculate={handleCalculate}
      />

      {/* Main Content */}
      <Box className={styles.mainContent}>
        {/* Save Message */}
        {saveMessage && (
          <Alert color={saveMessage.includes("hata") || saveMessage.includes("error") ? "red" : "green"} mb="md" withCloseButton onClose={() => setSaveMessage(null)}>
            {saveMessage}
          </Alert>
        )}

        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <Stack gap={isMobile ? "md" : "xl"}>
            <Title order={2} className={styles.pageTitle}>{t("dashboard.welcome")}</Title>

            {!oeeResults ? (
              <Paper p="xl" radius="lg" className={styles.emptyState}>
                <Box ta="center" py="xl">
                  <Calculator size={64} color="var(--text-secondary)" strokeWidth={1} />
                  <Title order={3} mt="lg" c="dimmed">{t("dashboard.noData")}</Title>
                  <Text c="dimmed" mt="sm">{t("dashboard.noDataDesc")}</Text>
                  <Box className={styles.centerStartBtn}>
                    <Button
                      size="lg"
                      mt="xl"
                      leftSection={<Calculator size={20} />}
                      onClick={() => setModalOpened(true)}
                    >
                      {t("button.startCalculation")}
                    </Button>
                  </Box>
                </Box>
              </Paper>
            ) : (
              <>
                {/* Main OEE Gauge */}
                <Paper p={isMobile ? "md" : "xl"} radius="lg" className={styles.mainGaugeCard}>
                  <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
                    <Box className={styles.gaugeSection} style={isMobile ? { padding: '8px' } : undefined}>
                      <GaugeChart value={oeeResults.oee} size={gaugeSize} />
                      <Badge
                        color={getOEEColor(oeeResults.oee)}
                        size={isMobile ? "lg" : "xl"}
                        variant="light"
                        mt="sm"
                      >
                        {getOEELabel(oeeResults.oee)}
                      </Badge>
                    </Box>

                    {!isMobile && (
                      <Stack gap="lg" justify="center">
                        <Title order={4}>{t("dashboard.lastCalculation")}</Title>
                        <SimpleGrid cols={2} spacing="md">
                          <Paper p="lg" className={styles.kpiCard}>
                            <Group gap="sm">
                              <Box className={styles.kpiIcon} style={{ background: 'rgba(59, 130, 246, 0.15)' }}>
                                <Clock size={20} color="#3b82f6" />
                              </Box>
                              <Box>
                                <Text size="xs" c="dimmed">{t("metric.ppt")}</Text>
                                <Text size="lg" fw={700}>{oeeResults.ppt} {t("unit.minutes")}</Text>
                              </Box>
                            </Group>
                          </Paper>
                          <Paper p="lg" className={styles.kpiCard}>
                            <Group gap="sm">
                              <Box className={styles.kpiIcon} style={{ background: 'rgba(234, 179, 8, 0.15)' }}>
                                <Pause size={20} color="#eab308" />
                              </Box>
                              <Box>
                                <Text size="xs" c="dimmed">{t("metric.stopTime")}</Text>
                                <Text size="lg" fw={700}>{oeeResults.stopTime} {t("unit.minutes")}</Text>
                              </Box>
                            </Group>
                          </Paper>
                          <Paper p="lg" className={styles.kpiCard}>
                            <Group gap="sm">
                              <Box className={styles.kpiIcon} style={{ background: 'rgba(34, 211, 238, 0.15)' }}>
                                <Activity size={20} color="#22d3ee" />
                              </Box>
                              <Box>
                                <Text size="xs" c="dimmed">{t("metric.netTime")}</Text>
                                <Text size="lg" fw={700}>{oeeResults.netTime} {t("unit.minutes")}</Text>
                              </Box>
                            </Group>
                          </Paper>
                          <Paper p="lg" className={styles.kpiCard}>
                            <Group gap="sm">
                              <Box className={styles.kpiIcon} style={{ background: 'rgba(34, 197, 94, 0.15)' }}>
                                <CheckCircle size={20} color="#22c55e" />
                              </Box>
                              <Box>
                                <Text size="xs" c="dimmed">{t("metric.goodCount")}</Text>
                                <Text size="lg" fw={700}>{oeeResults.goodCount} {t("unit.pieces")}</Text>
                              </Box>
                            </Group>
                          </Paper>
                        </SimpleGrid>
                      </Stack>
                    )}
                  </SimpleGrid>
                </Paper>

                {/* Metric Cards */}
                <SimpleGrid cols={{ base: 1, sm: 3 }} spacing={isMobile ? "sm" : "lg"}>
                  <Paper p={isMobile ? "md" : "xl"} radius="lg" className={isMobile ? styles.metricCardHighlight : styles.metricCard}>
                    <Text size="sm" c="dimmed">{t("metric.availability")}</Text>
                    <Title order={isMobile ? 3 : 2} c="blue">%{oeeResults.availability.toFixed(1)}</Title>
                    <Progress value={Math.min(oeeResults.availability, 100)} color="blue" size="lg" radius="xl" mt="sm" />
                  </Paper>
                  <Paper p={isMobile ? "md" : "xl"} radius="lg" className={isMobile ? styles.metricCardHighlight : styles.metricCard}>
                    <Text size="sm" c="dimmed">{t("metric.performance")}</Text>
                    <Title order={isMobile ? 3 : 2} c="yellow">%{oeeResults.performance.toFixed(1)}</Title>
                    <Progress value={Math.min(oeeResults.performance, 100)} color="yellow" size="lg" radius="xl" mt="sm" />
                  </Paper>
                  <Paper p={isMobile ? "md" : "xl"} radius="lg" className={isMobile ? styles.metricCardHighlight : styles.metricCard}>
                    <Text size="sm" c="dimmed">{t("metric.quality")}</Text>
                    <Title order={isMobile ? 3 : 2} c="green">%{oeeResults.quality.toFixed(1)}</Title>
                    <Progress value={Math.min(oeeResults.quality, 100)} color="green" size="lg" radius="xl" mt="sm" />
                  </Paper>
                </SimpleGrid>

                {/* Charts Row - Donut + Quality Bar (Hidden on Mobile) */}
                {!isMobile && (
                  <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
                    <Paper p="xl" radius="lg" className={styles.chartCard}>
                      <Title order={5} mb="md">{t("dashboard.oeeBreakdown")}</Title>
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={donutData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={4}
                            dataKey="value"
                            label={({ name, value }) => `${value}%`}
                          >
                            {donutData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                          </Pie>
                          <RechartsTooltip
                            contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
                            itemStyle={{ color: "#f8fafc" }}
                          />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </Paper>

                    <Paper p="xl" radius="lg" className={styles.chartCard}>
                      <Title order={5} mb="md">{t("dashboard.qualityBreakdown")}</Title>
                      <BarChart
                        h={250}
                        data={qualityBarData}
                        dataKey="name"
                        type="stacked"
                        series={[
                          { name: t("metric.goodCount"), color: "green" },
                          { name: t("form.defects"), color: "red" },
                        ]}
                        withLegend
                      />
                    </Paper>
                  </SimpleGrid>
                )}

                {/* Action Buttons */}
                {isMobile ? (
                  <SimpleGrid cols={2} spacing="xs">
                    <Button
                      size="sm"
                      leftSection={<Save size={16} />}
                      onClick={handleSaveReport}
                      color="blue"
                      fullWidth
                    >
                      {t("button.saveReport")}
                    </Button>
                    <Button
                      size="sm"
                      variant="light"
                      leftSection={<FileDown size={16} />}
                      onClick={() => handleExportPDFClick()}
                      color="red"
                      fullWidth
                    >
                      PDF
                    </Button>
                    <Button
                      size="sm"
                      variant="light"
                      leftSection={<FileSpreadsheet size={16} />}
                      onClick={handleExportExcel}
                      color="green"
                      fullWidth
                    >
                      Excel
                    </Button>
                    <Button
                      size="sm"
                      variant="subtle"
                      leftSection={<Calculator size={16} />}
                      onClick={() => setModalOpened(true)}
                      fullWidth
                    >
                      {t("button.newCalculation")}
                    </Button>
                  </SimpleGrid>
                ) : (
                  <Group justify="center" gap="md" className={styles.actionGroup}>
                    <Button
                      leftSection={<Save size={18} />}
                      onClick={handleSaveReport}
                      color="blue"
                    >
                      {t("button.saveReport")}
                    </Button>
                    <Button
                      variant="light"
                      leftSection={<FileDown size={18} />}
                      onClick={() => handleExportPDFClick()}
                      color="red"
                    >
                      {t("button.exportPdf")}
                    </Button>
                    <Button
                      variant="light"
                      leftSection={<FileSpreadsheet size={18} />}
                      onClick={handleExportExcel}
                      color="green"
                    >
                      {t("button.exportExcel")}
                    </Button>
                    <Button
                      variant="subtle"
                      leftSection={<Calculator size={18} />}
                      onClick={() => setModalOpened(true)}
                    >
                      {t("button.newCalculation")}
                    </Button>
                  </Group>
                )}
              </>
            )}
          </Stack>
        )}

        {/* Excel Upload Tab */}
        {activeTab === "excelYukle" && (
          <Stack gap="xl" maw={900} mx="auto">
            <Title order={2} className={styles.pageTitle}>{t("excel.title")}</Title>

            <Paper p="xl" radius="lg" className={styles.formCard}>
              <Text c="dimmed" ta="center" mb="xl">{t("excel.subtitle")}</Text>

              <Group justify="center" mb="xl">
                <Button
                  variant="subtle"
                  leftSection={<Download size={18} />}
                  onClick={() => downloadExcelTemplate(language)}
                >
                  {language === "tr" ? "Excel Şablonunu İndir" : "Download Excel Template"}
                </Button>
              </Group>

              <Dropzone
                onDrop={(files) => processExcelFile(files[0])}
                onReject={(files) => {
                  console.log("Rejected files:", files);
                  setUploadError(language === "tr"
                    ? "Dosya türü desteklenmiyor. Lütfen .xlsx, .xls veya .csv dosyası yükleyin."
                    : "File type not supported. Please upload .xlsx, .xls or .csv file.");
                }}
                accept={DROPZONE_ACCEPT}
                maxSize={10 * 1024 * 1024}
                loading={isLoading}
                className={styles.dropzone}
              >
                <Group justify="center" gap="xl" mih={200} style={{ pointerEvents: "none" }}>
                  <div>
                    <Text size="xl" ta="center">📂</Text>
                    <Text size="lg" fw={500} ta="center" mt="md">{t("excel.dropzone")}</Text>
                    <Text size="sm" c="dimmed" ta="center" mt="xs">{t("excel.dropzoneHint")}</Text>
                  </div>
                </Group>
              </Dropzone>

              {uploadError && (
                <Alert color="red" mt="md" title={t("excel.error")}>{uploadError}</Alert>
              )}

              {excelData.length > 0 && (
                <Alert color="green" mt="md" title={t("excel.success")}>
                  {excelData.length} {t("excel.recordsLoaded")}
                  <Button size="xs" ml="md" onClick={() => setActiveTab("excelAnaliz")}>
                    {t("button.goToAnalysis")} →
                  </Button>
                </Alert>
              )}
            </Paper>

            <Paper p="xl" radius="lg" className={styles.infoCard}>
              <Title order={5} mb="md">{t("excel.formatGuide")}</Title>
              <Text size="sm" c="dimmed" mb="md">{t("excel.formatDescription")}</Text>
              <ScrollArea>
                <Table striped highlightOnHover>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>{t("table.columnName")}</Table.Th>
                      <Table.Th>{t("table.description")}</Table.Th>
                      <Table.Th>{t("table.example")}</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    <Table.Tr><Table.Td>İş Açıklaması</Table.Td><Table.Td>Makine / Hat / Tezgah Adı</Table.Td><Table.Td>CNC-01</Table.Td></Table.Tr>
                    <Table.Tr><Table.Td>Üretilen Net Miktar</Table.Td><Table.Td>Sağlam Parça Sayısı</Table.Td><Table.Td>1200</Table.Td></Table.Tr>
                    <Table.Tr><Table.Td>Hatalı Üretim Miktarı</Table.Td><Table.Td>Hatalı Parça Sayısı</Table.Td><Table.Td>15</Table.Td></Table.Tr>
                    <Table.Tr><Table.Td>Toplam Üretim</Table.Td><Table.Td>Toplam Üretim (Sağlam + Hatalı)</Table.Td><Table.Td>1215</Table.Td></Table.Tr>
                    <Table.Tr><Table.Td>Çalışma Süresi (Dk)</Table.Td><Table.Td>Fiili Çalışma Süresi</Table.Td><Table.Td>435</Table.Td></Table.Tr>
                    <Table.Tr><Table.Td>Duruş Süresi (Dk)</Table.Td><Table.Td>Plansız Duruşlar</Table.Td><Table.Td>45</Table.Td></Table.Tr>
                    <Table.Tr><Table.Td>Workingtime</Table.Td><Table.Td>Planlanan Toplam Süre</Table.Td><Table.Td>480</Table.Td></Table.Tr>
                    <Table.Tr><Table.Td>Parça Üretim Süresi (Dk)</Table.Td><Table.Td>İdeal Çevrim Süresi</Table.Td><Table.Td>0.3</Table.Td></Table.Tr>
                    <Table.Tr><Table.Td>Net Üretim Süresi (Dk)</Table.Td><Table.Td>Performans Hesabı (Pay)</Table.Td><Table.Td>400</Table.Td></Table.Tr>
                  </Table.Tbody>
                </Table>
              </ScrollArea>
            </Paper>
          </Stack>
        )}

        {/* Excel Analysis Tab */}
        {activeTab === "excelAnaliz" && excelData.length > 0 && overallStats && (
          <Stack gap="xl">
            <Group justify="space-between">
              <Title order={2} className={styles.pageTitle}>
                {t("analysis.title")} ({excelData.length} {t("analysis.records")})
              </Title>
              <Button
                variant="light"
                leftSection={<Download size={16} />}
                onClick={() => exportMultiToExcel(excelData, language)}
                size="sm"
              >
                {t("button.exportExcel")}
              </Button>
            </Group>

            {/* Overall Stats */}
            <Paper p="xl" radius="lg" className={styles.oeeMainCard}>
              <Title order={4} mb="lg" ta="center">{t("analysis.overallAverages")}</Title>
              <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="md">
                <Box ta="center">
                  <Text size="sm" c="dimmed">{t("analysis.avgOee")}</Text>
                  <Title order={2} c={getOEEColor(overallStats.avgOEE)}>%{overallStats.avgOEE.toFixed(1)}</Title>
                </Box>
                <Box ta="center">
                  <Text size="sm" c="dimmed">{t("analysis.avgAvailability")}</Text>
                  <Title order={2} c="blue">%{overallStats.avgAvailability.toFixed(1)}</Title>
                </Box>
                <Box ta="center">
                  <Text size="sm" c="dimmed">{t("analysis.avgPerformance")}</Text>
                  <Title order={2} c="yellow">%{overallStats.avgPerformance.toFixed(1)}</Title>
                </Box>
                <Box ta="center">
                  <Text size="sm" c="dimmed">{t("analysis.avgQuality")}</Text>
                  <Title order={2} c="green">%{overallStats.avgQuality.toFixed(1)}</Title>
                </Box>
              </SimpleGrid>
            </Paper>

            {/* Summary Stats */}
            <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="lg">
              <Paper p="lg" radius="lg" className={styles.metricCard}>
                <Text size="xs" c="dimmed">{t("analysis.totalProduction")}</Text>
                <Title order={3}>{overallStats.totalProduction.toLocaleString()} {t("unit.pieces")}</Title>
              </Paper>
              <Paper p="lg" radius="lg" className={styles.metricCard}>
                <Text size="xs" c="dimmed">{t("analysis.goodProduct")}</Text>
                <Title order={3} c="green">{overallStats.totalGood.toLocaleString()} {t("unit.pieces")}</Title>
              </Paper>
              <Paper p="lg" radius="lg" className={styles.metricCard}>
                <Text size="xs" c="dimmed">{t("analysis.defectProduct")}</Text>
                <Title order={3} c="red">{overallStats.totalDefects.toLocaleString()} {t("unit.pieces")}</Title>
              </Paper>

            </SimpleGrid>

            {/* Trend Chart */}
            <Paper p="lg" radius="lg" className={styles.chartCard}>
              <Title order={5} mb="md">{t("analysis.dailyTrend")}</Title>
              <LineChart
                h={350}
                data={trendChartData}
                dataKey="date"
                series={[
                  { name: "OEE", color: "indigo" },
                  { name: t("metric.availability"), color: "blue" },
                  { name: t("metric.performance"), color: "yellow" },
                  { name: t("metric.quality"), color: "green" },
                ]}
                curveType="monotone"
                withLegend
                legendProps={{ verticalAlign: "bottom" }}
              />
            </Paper>

            {/* Monthly Chart */}
            {monthlyStats.length > 1 && (
              <Paper p="lg" radius="lg" className={styles.chartCard}>
                <Title order={5} mb="md">{t("analysis.monthlyAvg")}</Title>
                <BarChart
                  h={300}
                  data={monthlyChartData}
                  dataKey="month"
                  series={[
                    { name: "OEE", color: "indigo" },
                    { name: t("metric.availability"), color: "blue" },
                    { name: t("metric.performance"), color: "yellow" },
                    { name: t("metric.quality"), color: "green" },
                  ]}
                  withLegend
                />
              </Paper>
            )}

            {/* Data Table */}
            <Paper p="lg" radius="lg" className={styles.chartCard}>
              <Title order={5} mb="md">{t("analysis.dataTable")}</Title>
              <ScrollArea h={400} type="auto" offsetScrollbars>
                <Table striped highlightOnHover style={{ minWidth: 1000 }}>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>{t("table.date")}</Table.Th>
                      <Table.Th>{t("table.line")}</Table.Th>
                      <Table.Th>{t("table.production")}</Table.Th>
                      <Table.Th>{t("table.defect")}</Table.Th>
                      <Table.Th>{t("metric.availability")}</Table.Th>
                      <Table.Th>{t("metric.performance")}</Table.Th>
                      <Table.Th>{t("metric.quality")}</Table.Th>
                      <Table.Th>OEE</Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {excelData.map((record, index) => (
                      <Table.Tr key={index}>
                        <Table.Td>{record.tarih}</Table.Td>
                        <Table.Td>{record.hat}</Table.Td>
                        <Table.Td>{record.toplamUretim}</Table.Td>
                        <Table.Td>{record.hataliUrun}</Table.Td>
                        <Table.Td>%{record.availability.toFixed(1)}</Table.Td>
                        <Table.Td>%{record.performance.toFixed(1)}</Table.Td>
                        <Table.Td>%{record.quality.toFixed(1)}</Table.Td>
                        <Table.Td>
                          <Badge color={getOEEColor(record.oee)}>%{record.oee.toFixed(1)}</Badge>
                        </Table.Td>
                      </Table.Tr>
                    ))}
                  </Table.Tbody>
                </Table>
              </ScrollArea>
            </Paper>

            <Group justify="center">
              <Button variant="light" onClick={() => { setExcelData([]); setActiveTab("excelYukle"); }}>
                {t("button.loadNewData")}
              </Button>
            </Group>
          </Stack>
        )}

        {/* Saved Reports Tab */}
        {activeTab === "savedReports" && (
          <Stack gap="xl">
            <Group justify="space-between">
              <Title order={2} className={styles.pageTitle}>{t("reports.title")}</Title>
              {selectedBatchId && (
                <Button variant="subtle" onClick={() => setSelectedBatchId(null)}>
                  ← {language === "tr" ? "Listeye Dön" : "Back to List"}
                </Button>
              )}
              {selectedAnalysisBatches.length > 0 && !selectedBatchId && (
                <Button
                  variant="filled"
                  color="violet"
                  leftSection={<Activity size={18} />}
                  onClick={() => handleAnalyzeBatches(selectedAnalysisBatches)}
                >
                  {language === "tr" ? `Seçilenleri Analiz Et (${selectedAnalysisBatches.length})` : `Analyze Selected (${selectedAnalysisBatches.length})`}
                </Button>
              )}
            </Group>

            {savedReports.length === 0 ? (
              <Paper p="xl" radius="lg" className={styles.emptyState}>
                <Box ta="center" py="xl">
                  <Save size={64} color="var(--text-secondary)" strokeWidth={1} />
                  <Title order={3} mt="lg" c="dimmed">{t("reports.empty")}</Title>
                  <Text c="dimmed" mt="sm">{t("reports.emptyDesc")}</Text>
                </Box>
              </Paper>
            ) : !selectedBatchId ? (
              // Grouped Batch View
              <ScrollArea type="auto" offsetScrollbars>
                <Table striped highlightOnHover style={{ minWidth: 700 }}>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>
                        {savedReports.length > 0 && (
                          <Checkbox
                            checked={
                              selectedAnalysisBatches.length > 0 &&
                              Array.from(new Set(savedReports.map(r => r.batch_id || r.created_at.split('T')[0])))
                                .every(id => selectedAnalysisBatches.includes(id))
                            }
                            indeterminate={
                              selectedAnalysisBatches.length > 0 &&
                              !Array.from(new Set(savedReports.map(r => r.batch_id || r.created_at.split('T')[0])))
                                .every(id => selectedAnalysisBatches.includes(id))
                            }
                            onChange={(event) => {
                              const allBatchIds = Array.from(new Set(savedReports.map(r => r.batch_id || r.created_at.split('T')[0])));
                              if (event.currentTarget.checked) {
                                setSelectedAnalysisBatches(allBatchIds);
                              } else {
                                setSelectedAnalysisBatches([]);
                              }
                            }}
                          />
                        )}
                      </Table.Th>
                      <Table.Th>{language === "tr" ? "Rapor Adı / Dosya" : "Report Name / File"}</Table.Th>
                      <Table.Th>{t("table.date")}</Table.Th>
                      <Table.Th>{language === "tr" ? "Kayıt Sayısı" : "Record Count"}</Table.Th>
                      <Table.Th>Ort. OEE</Table.Th>
                      <Table.Th></Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {Array.from(new Set(savedReports.map(r => r.batch_id || r.created_at.split('T')[0]))).map((batchId) => {
                      const batchRecords = savedReports.filter(r => (r.batch_id || r.created_at.split('T')[0]) === batchId);
                      const reportName = batchRecords[0].report_name || (language === "tr" ? "Manuel Giriş / Eski Kayıt" : "Manual Entry / Old Record");
                      const date = batchRecords[0].tarih;
                      const avgOee = batchRecords.reduce((sum, r) => {
                        const total = Number(r.toplam_uretim) || 0;
                        const good = Number(r.good_count) || 0;
                        const q = total > 0 ? (good / total) * 100 : 0;
                        const a = Number(r.availability) || 0;
                        const p = Number(r.performance) || 0;
                        const recOee = (a * p * q) / 10000;
                        return sum + recOee;
                      }, 0) / batchRecords.length;

                      const docBatchId = batchRecords[0].batch_id || batchRecords[0].created_at.split('T')[0];
                      const isSelected = selectedAnalysisBatches.includes(docBatchId);

                      return (
                        <Table.Tr key={batchId}>
                          <Table.Td>
                            <Group gap="sm">
                              <Checkbox
                                checked={isSelected}
                                onChange={(event) => {
                                  if (event.currentTarget.checked) {
                                    setSelectedAnalysisBatches(prev => [...prev, docBatchId]);
                                  } else {
                                    setSelectedAnalysisBatches(prev => prev.filter(id => id !== docBatchId));
                                  }
                                }}
                              />
                            </Group>
                          </Table.Td>
                          <Table.Td fw={500}>{reportName}</Table.Td>
                          <Table.Td>{date}</Table.Td>
                          <Table.Td>{batchRecords.length}</Table.Td>
                          <Table.Td>
                            <Badge color={getOEEColor(avgOee)}>%{avgOee.toFixed(1)}</Badge>
                          </Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              <Button size="xs" variant="light" onClick={() => setSelectedBatchId(batchId)}>
                                {language === "tr" ? "İncele" : "Examine"}
                              </Button>
                              <Tooltip label={language === "tr" ? "Bu Grubu Analiz Et" : "Analyze This Batch"}>
                                <ActionIcon
                                  variant="light"
                                  color="violet"
                                  onClick={() => handleAnalyzeBatches([docBatchId])}
                                >
                                  <Activity size={16} />
                                </ActionIcon>
                              </Tooltip>
                              <Tooltip label={language === "tr" ? "Tümünü Sil" : "Delete All"}>
                                <ActionIcon
                                  variant="subtle"
                                  color="gray"
                                  onClick={async () => {
                                    if (confirm(language === "tr" ? "Tüm grubu silmek istediğinize emin misiniz?" : "Are you sure you want to delete the whole group?")) {
                                      const idsToDelete = batchRecords.map(r => r.id);
                                      await supabase.from("oee_reports").delete().in("id", idsToDelete);
                                      setSaveMessage(t("reports.deleted"));
                                      fetchReports();
                                      setTimeout(() => setSaveMessage(null), 3000);
                                    }
                                  }}
                                >
                                  <Trash2 size={16} />
                                </ActionIcon>
                              </Tooltip>
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      );
                    })}
                  </Table.Tbody>
                </Table>
              </ScrollArea>
            ) : (
              // Detailed Batch View
              <ScrollArea type="auto" offsetScrollbars>
                <Table striped highlightOnHover style={{ minWidth: 1000 }}>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>{language === "tr" ? "Firma" : "Company"}</Table.Th>
                      <Table.Th>{t("table.line")}</Table.Th>
                      <Table.Th>{t("table.date")}</Table.Th>
                      <Table.Th>{t("metric.availability")}</Table.Th>
                      <Table.Th>{t("metric.performance")}</Table.Th>
                      <Table.Th>{t("metric.quality")}</Table.Th>
                      <Table.Th>OEE</Table.Th>
                      <Table.Th></Table.Th>
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {savedReports.filter(r => (r.batch_id || r.created_at.split('T')[0]) === selectedBatchId).map((report) => {
                      // Dynamic Recalculation for accuracy
                      const totalProd = Number(report.toplam_uretim) || 0;
                      const goodProd = Number(report.good_count) || 0;

                      // Quality = Good / Total
                      const calculatedQuality = totalProd > 0 ? (goodProd / totalProd) * 100 : 0;

                      // Use stored Availability and Performance, but ensure they are numbers
                      const avail = Number(report.availability) || 0;
                      const perf = Number(report.performance) || 0;

                      // OEE = A * P * Q
                      const calculatedOEE = (avail * perf * calculatedQuality) / 10000;

                      return (
                        <Table.Tr key={report.id}>
                          <Table.Td fw={500}>{report.firma_adi}</Table.Td>
                          <Table.Td>{report.hat || "-"}</Table.Td>
                          <Table.Td>{report.tarih}</Table.Td>
                          <Table.Td>%{avail.toFixed(1)}</Table.Td>
                          <Table.Td>%{perf.toFixed(1)}</Table.Td>
                          <Table.Td>%{calculatedQuality.toFixed(1)}</Table.Td>
                          <Table.Td>
                            <Badge color={getOEEColor(calculatedOEE)}>
                              %{calculatedOEE.toFixed(1)}
                            </Badge>
                          </Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              <Tooltip label={t("button.exportPdf")}>
                                <ActionIcon
                                  variant="subtle"
                                  color="red"
                                  onClick={() => handleExportPDFClick({
                                    firmaAdi: report.firma_adi,
                                    hat: report.hat || undefined,
                                    tarih: report.tarih,
                                    vardiyaSuresi: Number(report.vardiya_suresi),
                                    planlanmayanSure: Number(report.planlenmayan_sure),
                                    planliDurus: Number(report.planli_durus),
                                    plansizDurus: Number(report.plansiz_durus),
                                    toplamUretim: totalProd,
                                    idealCevrim: Number(report.ideal_cevrim),
                                    hataliUrun: Number(report.hatali_urun),
                                    ppt: Number(report.ppt),
                                    stopTime: Number(report.stop_time),
                                    netTime: Number(report.net_time),
                                    goodCount: goodProd,
                                    availability: avail,
                                    performance: perf,
                                    quality: calculatedQuality,
                                    oee: calculatedOEE,
                                  })}
                                >
                                  <FileDown size={16} />
                                </ActionIcon>
                              </Tooltip>
                              <Tooltip label={language === "tr" ? "Sil" : "Delete"}>
                                <ActionIcon
                                  variant="subtle"
                                  color="gray"
                                  onClick={() => handleDeleteReport(report.id)}
                                >
                                  <Trash2 size={16} />
                                </ActionIcon>
                              </Tooltip>
                            </Group>
                          </Table.Td>
                        </Table.Tr>
                      );
                    })}
                  </Table.Tbody>
                </Table>
              </ScrollArea>
            )}
          </Stack>
        )}
      </Box>

      <ExportLanguageModal
        opened={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        onConfirm={handleExportConfirm}
      />
      {/* Floating Language Switcher for Mobile */}
      {isMobile && (
        <Box
          style={{
            position: "fixed",
            top: 20,
            right: 20,
            zIndex: 1001, // Above sidebar/modals
            background: "rgba(30, 41, 59, 0.8)",
            backdropFilter: "blur(8px)",
            padding: "6px 12px",
            borderRadius: "20px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3)",
            transition: "all 0.2s ease"
          }}
          onClick={() => setLanguage(language === "tr" ? "en" : "tr")}
        >
          <Languages size={16} color="white" />
          <Text size="xs" fw={600} c="white">
            {language === "tr" ? "EN" : "TR"}
          </Text>
        </Box>
      )}
    </Box>
  );
}
