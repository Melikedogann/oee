
const mockRow = {
    "WORKINGTIME": 480,
    "Duruş Süresi(Dk)": 45,
    "Net Üretim Süresi (Dk)": 435,
    "Üretilen Net Miktar": 1200,
    "Hatalı Üretim Miktarı": 15,
    "TOPLAMURTIM": 1215,
    "Parça Üretim Süresi (Dk.)": 0.3,
    "Toplam Cyctime (Dk)": 400
};

// 1. Data Mapping
const workingTime = Number(mockRow["WORKINGTIME"] || 0);
const durusSuresi = Number(mockRow["Duruş Süresi(Dk)"] || 0);
const netUretimSuresi = Number(mockRow["Net Üretim Süresi (Dk)"] || 0);
const uretilenNetMiktar = Number(mockRow["Üretilen Net Miktar"] || 0);
const hataliUretimMiktari = Number(mockRow["Hatalı Üretim Miktarı"] || 0);
const toplamUretim = Number(mockRow["TOPLAMURTIM"] || 0);
const parcaUretimSuresi = Number(mockRow["Parça Üretim Süresi (Dk.)"] || 0);
const toplamCyctime = Number(mockRow["Toplam Cyctime (Dk)"] || 0);

console.log("Mapped Values:", {
    workingTime, durusSuresi, netUretimSuresi, uretilenNetMiktar, hataliUretimMiktari, toplamUretim, parcaUretimSuresi, toplamCyctime
});

// 2. OEE Engine Calculations
// Kullanılabilirlik = Net Üretim Süresi / WORKINGTIME
const availability = workingTime > 0 ? (netUretimSuresi / workingTime) * 100 : 0;

// Performans = Toplam Cyctime / Net Üretim Süresi
let performance = netUretimSuresi > 0 ? (toplamCyctime / netUretimSuresi) * 100 : 0;
performance = Math.min(performance, 100);

// Kalite = Üretilen Net Miktar / TOPLAMURTIM
const quality = toplamUretim > 0 ? (uretilenNetMiktar / toplamUretim) * 100 : 0;

// Genel OEE
const oee = (availability * performance * quality) / 10000;

console.log("Calculated OEE:", {
    availability: availability.toFixed(2) + "%", // Expected: 435/480 = 90.625%
    performance: performance.toFixed(2) + "%",   // Expected: 400/435 = 91.95%
    quality: quality.toFixed(2) + "%",           // Expected: 1200/1215 = 98.76%
    oee: oee.toFixed(2) + "%"                    // Expected: 0.90625 * 0.91954 * 0.98765 = 82.29%
});
