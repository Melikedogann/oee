import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { robotoRegular } from "./robotoRegular";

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

export function exportToPDF(data: OEEReportData, lang: "tr" | "en" = "tr") {
    // 1. Initialize jsPDF
    const doc = new jsPDF();

    // 2. Add Roboto font to VFS and register it
    doc.addFileToVFS("Roboto-Regular.ttf", robotoRegular);
    doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
    doc.setFont("Roboto"); // Set as default

    const t = lang === "tr";

    // Colors
    const primaryColor: [number, number, number] = [15, 23, 42]; // Slate 900
    const accentColor: [number, number, number] = [59, 130, 246]; // Blue 500
    const successColor: [number, number, number] = [34, 197, 94]; // Green 500
    const warningColor: [number, number, number] = [234, 179, 8]; // Yellow 500
    const dangerColor: [number, number, number] = [239, 68, 68]; // Red 500
    const textColor: [number, number, number] = [51, 65, 85]; // Slate 700

    // --- Header Section ---
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 40, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text("OEE Analyzer", 14, 18);

    doc.setFontSize(10);
    doc.setTextColor(203, 213, 225); // Slate 300
    doc.text(
        t ? "Toplam Ekipman Etkinliği Raporu" : "Overall Equipment Effectiveness Report",
        14,
        26
    );

    // Meta Info in Header
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    const dateText = `${t ? "Tarih" : "Date"}: ${data.tarih}`;
    const companyText = data.firmaAdi ? `${t ? "Firma" : "Company"}: ${data.firmaAdi}` : "";
    const lineText = data.hat ? `${t ? "Hat" : "Line"}: ${data.hat}` : "";

    doc.text(dateText, 14, 35);
    if (companyText) doc.text(companyText, 80, 35);
    if (lineText) doc.text(lineText, 150, 35);

    // --- OEE Score Section ---
    const yScore = 55;

    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.setFontSize(14);
    doc.text(t ? "Genel OEE Skoru" : "Overall OEE Score", 14, yScore);

    // Score Value
    const oeeColor = data.oee >= 85 ? successColor : data.oee >= 65 ? warningColor : dangerColor;
    doc.setFontSize(48);
    doc.setTextColor(oeeColor[0], oeeColor[1], oeeColor[2]);
    const oeeText = `%${data.oee.toFixed(1)}`;
    doc.text(oeeText, 14, yScore + 18);

    // Score Label Badge
    const label = data.oee >= 85
        ? (t ? "Dünya Standardı" : "World Class")
        : data.oee >= 65
            ? (t ? "Gelişmeye Açık" : "Needs Improvement")
            : (t ? "Kritik Seviye" : "Critical Level");

    doc.setFillColor(oeeColor[0], oeeColor[1], oeeColor[2]);
    doc.roundedRect(80, yScore + 2, 60, 10, 2, 2, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text(label, 110, yScore + 8, { align: "center" });

    // Default Text Color Back
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);

    // --- Key Metrics (Cards) ---
    // Drawing mini "cards" for Availability, Performance, Quality
    const cardY = yScore + 30;
    const cardW = 55;
    const cardH = 25;
    const cardGap = 10;

    // Helper to draw metric card
    const drawMetricCard = (x: number, title: string, value: number, color: number[]) => {
        doc.setDrawColor(226, 232, 240); // Slate 200 border
        doc.setFillColor(248, 250, 252); // Slate 50 bg
        doc.roundedRect(x, cardY, cardW, cardH, 2, 2, "FD");

        doc.setFontSize(9);
        doc.setTextColor(100, 116, 139); // Slate 500
        doc.text(title, x + 4, cardY + 8);

        doc.setFontSize(16);
        doc.setTextColor(color[0], color[1], color[2]);
        doc.text(`%${value.toFixed(1)}`, x + 4, cardY + 20);
    };

    drawMetricCard(14, t ? "Kullanılabilirlik" : "Availability", data.availability, accentColor);
    drawMetricCard(14 + cardW + cardGap, t ? "Performans" : "Performance", data.performance, warningColor);
    drawMetricCard(14 + (cardW + cardGap) * 2, t ? "Kalite" : "Quality", data.quality, successColor);


    // --- Detailed Data Table ---
    const tableStartY = cardY + cardH + 15;

    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    doc.setFontSize(12);
    doc.text(t ? "Detaylı Rapor Verileri" : "Detailed Report Data", 14, tableStartY);

    const tableData = [
        [t ? "Vardiya Süresi" : "Shift Duration", `${data.vardiyaSuresi} ${t ? "dk" : "min"}`],
        [t ? "Planlanmayan Süre" : "Unplanned Time", `${data.planlanmayanSure} ${t ? "dk" : "min"}`],
        [t ? "PPT (Planlı Üretim)" : "PPT (Planned Prod.)", `${data.ppt} ${t ? "dk" : "min"}`],
        [t ? "Planlı Duruşlar" : "Planned Stops", `${data.planliDurus} ${t ? "dk" : "min"}`],
        [t ? "Plansız Duruşlar" : "Unplanned Stops", `${data.plansizDurus} ${t ? "dk" : "min"}`],
        [t ? "Toplam Duruş" : "Total Stop Time", `${data.stopTime} ${t ? "dk" : "min"}`],
        [t ? "Net Çalışma Süresi" : "Net Operating Time", `${data.netTime} ${t ? "dk" : "min"}`],
        [t ? "Toplam Üretim" : "Total Production", `${data.toplamUretim} ${t ? "adet" : "pcs"}`],
        [t ? "İdeal Çevrim Süresi" : "Ideal Cycle Time", `${data.idealCevrim} ${t ? "sn" : "sec"}`],
        [t ? "Hatalı Ürün" : "Defect Count", `${data.hataliUrun} ${t ? "adet" : "pcs"}`],
        [t ? "Sağlam Ürün" : "Good Count", `${data.goodCount} ${t ? "adet" : "pcs"}`],
    ];

    autoTable(doc, {
        startY: tableStartY + 5,
        head: [[t ? "Parametre" : "Parameter", t ? "Değer" : "Value"]],
        body: tableData,
        theme: "grid",
        headStyles: {
            fillColor: primaryColor[0] === 15 ? [30, 41, 59] : primaryColor,
            textColor: 255,
            font: "Roboto",
            fontStyle: "normal"
        },
        bodyStyles: {
            font: "Roboto",
            textColor: textColor[0] === 51 ? [71, 85, 105] : textColor,
        },
        alternateRowStyles: {
            fillColor: [241, 245, 249]
        },
        styles: {
            fontSize: 10,
            cellPadding: 3
        },
    });

    // --- Footer ---
    const pageHeight = doc.internal.pageSize.height;
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // Slate 400

    // Formula line
    doc.text(
        t
            ? "Hesaplama: OEE = Kullanılabilirlik × Performans × Kalite"
            : "Calculation: OEE = Availability × Performance × Quality",
        14,
        pageHeight - 15
    );

    // App Branding
    doc.text("Generated by OEE Analyzer", 14, pageHeight - 10);

    // Page Number
    const pageCount = (doc as any).internal.getNumberOfPages();
    doc.text(
        `${t ? "Sayfa" : "Page"} 1 / ${pageCount}`,
        200,
        pageHeight - 10,
        { align: "right" }
    );

    doc.save(`OEE_Report_${data.tarih}.pdf`);
}

export function exportToExcel(data: OEEReportData, lang: "tr" | "en" = "tr") {
    const t = lang === "tr";

    const worksheetData = [
        [t ? "OEE Analiz Raporu" : "OEE Analysis Report"],
        [],
        [t ? "Firma" : "Company", data.firmaAdi],
        [t ? "Hat/Makine" : "Line/Machine", data.hat || "-"],
        [t ? "Tarih" : "Date", data.tarih],
        [],
        [t ? "Parametre" : "Parameter", t ? "Değer" : "Value"],
        [t ? "Vardiya Süresi (dk)" : "Shift Duration (min)", data.vardiyaSuresi],
        [t ? "Planlanmayan Süre (dk)" : "Unplanned Time (min)", data.planlanmayanSure],
        [t ? "PPT (dk)" : "PPT (min)", data.ppt],
        [t ? "Planlı Duruş (dk)" : "Planned Stops (min)", data.planliDurus],
        [t ? "Plansız Duruş (dk)" : "Unplanned Stops (min)", data.plansizDurus],
        [t ? "Toplam Duruş (dk)" : "Total Stop (min)", data.stopTime],
        [t ? "Net Çalışma (dk)" : "Net Operating (min)", data.netTime],
        [t ? "Toplam Üretim" : "Total Production", data.toplamUretim],
        [t ? "İdeal Çevrim (sn)" : "Ideal Cycle (sec)", data.idealCevrim],
        [t ? "Hatalı Ürün" : "Defects", data.hataliUrun],
        [t ? "Sağlam Ürün" : "Good Count", data.goodCount],
        [],
        [t ? "Metrik" : "Metric", t ? "Değer (%)" : "Value (%)"],
        [t ? "Kullanılabilirlik" : "Availability", data.availability.toFixed(1)],
        [t ? "Performans" : "Performance", data.performance.toFixed(1)],
        [t ? "Kalite" : "Quality", data.quality.toFixed(1)],
        ["OEE", data.oee.toFixed(1)],
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(worksheetData);
    ws["!cols"] = [{ wch: 25 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, ws, "OEE Report");

    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    saveAs(blob, `OEE_Report_${data.tarih}.xlsx`);
}

export function exportMultiToExcel(
    records: Array<{
        tarih: string;
        hat: string;
        toplamUretim: number;
        hataliUrun: number;
        availability: number;
        performance: number;
        quality: number;
        oee: number;
    }>,
    lang: "tr" | "en" = "tr"
) {
    const t = lang === "tr";

    const header = [
        t ? "Tarih" : "Date",
        t ? "Hat" : "Line",
        t ? "Toplam Üretim" : "Total Prod.",
        t ? "Hatalı" : "Defect",
        t ? "Kullanılabilirlik %" : "Availability %",
        t ? "Performans %" : "Performance %",
        t ? "Kalite %" : "Quality %",
        "OEE %",
    ];

    const rows = records.map((r) => [
        r.tarih,
        r.hat,
        r.toplamUretim,
        r.hataliUrun,
        Number(r.availability.toFixed(1)),
        Number(r.performance.toFixed(1)),
        Number(r.quality.toFixed(1)),
        Number(r.oee.toFixed(1)),
    ]);

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([header, ...rows]);
    ws["!cols"] = header.map(() => ({ wch: 18 }));
    XLSX.utils.book_append_sheet(wb, ws, "OEE Data");

    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    saveAs(blob, `OEE_Multi_Report_${new Date().toISOString().split("T")[0]}.xlsx`);
}

export function downloadExcelTemplate(lang: "tr" | "en" = "tr") {
    const t = lang === "tr";

    const header = [
        "İş Açıklaması",
        "Üretilen Net Miktar",
        "Hatalı Üretim Miktarı",
        "Toplam Üretim",
        "Çalışma Süresi (Dk)",
        "Duruş Süresi (Dk)",
        "Workingtime",
        "Parça Üretim Süresi (Dk)",
        "Net Üretim Süresi (Dk)"
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([header]); // Only headers, no data
    ws["!cols"] = header.map(() => ({ wch: 20 }));
    XLSX.utils.book_append_sheet(wb, ws, "Template");

    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });
    saveAs(blob, t ? "OEE_Sablon.xlsx" : "OEE_Template.xlsx");
}
