"use client";

import { useState, useCallback } from "react";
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
} from "@mantine/core";
import { BarChart, LineChart } from "@mantine/charts";
import { Dropzone, MS_EXCEL_MIME_TYPE } from "@mantine/dropzone";
import * as XLSX from "xlsx";
import {
  Clock,
  Pause,
  Activity,
  CheckCircle,
  TrendingUp,
  Calculator
} from "lucide-react";
import styles from "./page.module.css";
import { Sidebar } from "./components/Sidebar";
import { GaugeChart } from "./components/GaugeChart";
import { OEEFormModal } from "./components/OEEFormModal";
import { useLanguage } from "./LanguageContext";

interface OEEResults {
  oee: number;
  availability: number;
  performance: number;
  quality: number;
  ppt: number;
  stopTime: number;
  netTime: number;
  goodCount: number;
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

export default function OEECalculator() {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [modalOpened, setModalOpened] = useState(false);
  const [oeeResults, setOeeResults] = useState<OEEResults | null>(null);

  // Excel data state
  const [excelData, setExcelData] = useState<ExcelRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Handle calculation results from modal
  const handleCalculate = (results: OEEResults) => {
    setOeeResults(results);
    setActiveTab("dashboard");
  };

  // Process Excel data
  const processExcelFile = useCallback((file: File) => {
    setIsLoading(true);
    setUploadError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        const processedData: ExcelRecord[] = jsonData.map((row: any) => {
          const vardiyaSuresi = Number(row["Vardiya Süresi"] || row["vardiyaSuresi"] || row["Shift Duration"] || 0);
          const planlanmayanSure = Number(row["Planlanmayan Süre"] || row["planlanmayanSure"] || row["Non-Production"] || 0);
          const planliDurus = Number(row["Planlı Duruş"] || row["planliDurus"] || row["Planned Stops"] || 0);
          const plansizDurus = Number(row["Plansız Duruş"] || row["plansizDurus"] || row["Unplanned Stops"] || 0);
          const toplamUretim = Number(row["Toplam Üretim"] || row["toplamUretim"] || row["Total Count"] || 0);
          const idealCevrim = Number(row["İdeal Çevrim"] || row["idealCevrim"] || row["Ideal Cycle Time"] || 0);
          const hataliUrun = Number(row["Hatalı Ürün"] || row["hataliUrun"] || row["Defect Count"] || 0);

          const ppt = Math.max(0, vardiyaSuresi - planlanmayanSure);
          const stopTime = planliDurus + plansizDurus;
          const netTime = Math.max(0, ppt - stopTime);
          const goodCount = Math.max(0, toplamUretim - hataliUrun);

          const availability = ppt > 0 ? (netTime / ppt) * 100 : 0;
          let performance = netTime > 0 ? ((toplamUretim * idealCevrim / 60) / netTime) * 100 : 0;
          performance = Math.min(performance, 100);
          const quality = toplamUretim > 0 ? (goodCount / toplamUretim) * 100 : 0;
          const oee = (availability * performance * quality) / 10000;

          return {
            tarih: row["Tarih"] || row["tarih"] || row["Date"] || new Date().toISOString().split("T")[0],
            hat: row["Hat"] || row["hat"] || row["Line"] || row["Makine"] || "Hat 1",
            vardiyaSuresi,
            planlanmayanSure,
            planliDurus,
            plansizDurus,
            toplamUretim,
            idealCevrim,
            hataliUrun,
            ppt,
            stopTime,
            netTime,
            goodCount,
            availability,
            performance,
            quality,
            oee,
          };
        });

        setExcelData(processedData);
        setActiveTab("excelAnaliz");
      } catch (error) {
        setUploadError(language === "tr"
          ? "Excel dosyası işlenirken hata oluştu. Lütfen format kontrol edin."
          : "Error processing Excel file. Please check the format.");
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsBinaryString(file);
  }, [language]);

  // Calculate monthly statistics
  const getMonthlyStats = (): MonthlyStats[] => {
    const monthlyMap = new Map<string, ExcelRecord[]>();

    excelData.forEach(record => {
      const date = new Date(record.tarih);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      if (!monthlyMap.has(monthKey)) {
        monthlyMap.set(monthKey, []);
      }
      monthlyMap.get(monthKey)!.push(record);
    });

    const stats: MonthlyStats[] = [];
    monthlyMap.forEach((records, month) => {
      stats.push({
        month,
        avgOEE: records.reduce((sum, r) => sum + r.oee, 0) / records.length,
        avgAvailability: records.reduce((sum, r) => sum + r.availability, 0) / records.length,
        avgPerformance: records.reduce((sum, r) => sum + r.performance, 0) / records.length,
        avgQuality: records.reduce((sum, r) => sum + r.quality, 0) / records.length,
        totalProduction: records.reduce((sum, r) => sum + r.toplamUretim, 0),
        totalDefects: records.reduce((sum, r) => sum + r.hataliUrun, 0),
        recordCount: records.length,
      });
    });

    return stats.sort((a, b) => a.month.localeCompare(b.month));
  };

  // Calculate overall statistics
  const getOverallStats = () => {
    if (excelData.length === 0) return null;
    return {
      avgOEE: excelData.reduce((sum, r) => sum + r.oee, 0) / excelData.length,
      avgAvailability: excelData.reduce((sum, r) => sum + r.availability, 0) / excelData.length,
      avgPerformance: excelData.reduce((sum, r) => sum + r.performance, 0) / excelData.length,
      avgQuality: excelData.reduce((sum, r) => sum + r.quality, 0) / excelData.length,
      totalProduction: excelData.reduce((sum, r) => sum + r.toplamUretim, 0),
      totalGood: excelData.reduce((sum, r) => sum + r.goodCount, 0),
      totalDefects: excelData.reduce((sum, r) => sum + r.hataliUrun, 0),
      maxOEE: Math.max(...excelData.map(r => r.oee)),
      minOEE: Math.min(...excelData.map(r => r.oee)),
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

  return (
    <Box className={styles.appContainer}>
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        excelDataLoaded={excelData.length > 0}
        onStartCalculation={() => setModalOpened(true)}
      />

      {/* OEE Form Modal */}
      <OEEFormModal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        onCalculate={handleCalculate}
      />

      {/* Main Content */}
      <Box className={styles.mainContent}>
        {/* Dashboard Tab */}
        {activeTab === "dashboard" && (
          <Stack gap="xl">
            <Title order={2} className={styles.pageTitle}>{t("dashboard.welcome")}</Title>

            {!oeeResults ? (
              /* Empty State */
              <Paper p="xl" radius="lg" className={styles.emptyState}>
                <Box ta="center" py="xl">
                  <Calculator size={64} color="var(--text-secondary)" strokeWidth={1} />
                  <Title order={3} mt="lg" c="dimmed">{t("dashboard.noData")}</Title>
                  <Text c="dimmed" mt="sm">{t("dashboard.noDataDesc")}</Text>
                  <Button
                    size="lg"
                    mt="xl"
                    leftSection={<Calculator size={20} />}
                    onClick={() => setModalOpened(true)}
                  >
                    {t("button.startCalculation")}
                  </Button>
                </Box>
              </Paper>
            ) : (
              /* Dashboard with Results */
              <>
                {/* Main OEE Gauge */}
                <Paper p="xl" radius="lg" className={styles.mainGaugeCard}>
                  <SimpleGrid cols={{ base: 1, md: 2 }} spacing="xl">
                    <Box className={styles.gaugeSection}>
                      <GaugeChart value={oeeResults.oee} size={300} />
                      <Badge
                        color={getOEEColor(oeeResults.oee)}
                        size="xl"
                        variant="light"
                        mt="md"
                      >
                        {getOEELabel(oeeResults.oee)}
                      </Badge>
                    </Box>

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
                  </SimpleGrid>
                </Paper>

                {/* Metric Cards */}
                <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
                  <Paper p="xl" radius="lg" className={styles.metricCard}>
                    <Text size="sm" c="dimmed">{t("metric.availability")}</Text>
                    <Title order={2} c="blue">%{oeeResults.availability.toFixed(1)}</Title>
                    <Progress value={Math.min(oeeResults.availability, 100)} color="blue" size="lg" radius="xl" mt="md" />
                  </Paper>
                  <Paper p="xl" radius="lg" className={styles.metricCard}>
                    <Text size="sm" c="dimmed">{t("metric.performance")}</Text>
                    <Title order={2} c="yellow">%{oeeResults.performance.toFixed(1)}</Title>
                    <Progress value={Math.min(oeeResults.performance, 100)} color="yellow" size="lg" radius="xl" mt="md" />
                  </Paper>
                  <Paper p="xl" radius="lg" className={styles.metricCard}>
                    <Text size="sm" c="dimmed">{t("metric.quality")}</Text>
                    <Title order={2} c="green">%{oeeResults.quality.toFixed(1)}</Title>
                    <Progress value={Math.min(oeeResults.quality, 100)} color="green" size="lg" radius="xl" mt="md" />
                  </Paper>
                </SimpleGrid>

                <Group justify="center">
                  <Button
                    variant="light"
                    leftSection={<Calculator size={18} />}
                    onClick={() => setModalOpened(true)}
                  >
                    {t("button.newCalculation")}
                  </Button>
                </Group>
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

              <Dropzone
                onDrop={(files) => processExcelFile(files[0])}
                accept={MS_EXCEL_MIME_TYPE}
                maxSize={10 * 1024 * 1024}
                loading={isLoading}
                className={styles.dropzone}
              >
                <Group justify="center" gap="xl" mih={200} style={{ pointerEvents: "none" }}>
                  <div>
                    <Text size="xl" ta="center">📂</Text>
                    <Text size="lg" fw={500} ta="center" mt="md">
                      {t("excel.dropzone")}
                    </Text>
                    <Text size="sm" c="dimmed" ta="center" mt="xs">
                      {t("excel.dropzoneHint")}
                    </Text>
                  </div>
                </Group>
              </Dropzone>

              {uploadError && (
                <Alert color="red" mt="md" title={t("excel.error")}>
                  {uploadError}
                </Alert>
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

            {/* Excel Format Guide */}
            <Paper p="xl" radius="lg" className={styles.infoCard}>
              <Title order={5} mb="md">{t("excel.formatGuide")}</Title>
              <Text size="sm" c="dimmed" mb="md">
                {t("excel.formatDescription")}
              </Text>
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
                    <Table.Tr><Table.Td>{language === "tr" ? "Tarih" : "Date"}</Table.Td><Table.Td>{language === "tr" ? "Kayıt tarihi" : "Record date"}</Table.Td><Table.Td>2024-01-15</Table.Td></Table.Tr>
                    <Table.Tr><Table.Td>{language === "tr" ? "Hat" : "Line"}</Table.Td><Table.Td>{language === "tr" ? "Üretim hattı" : "Production line"}</Table.Td><Table.Td>Line 1</Table.Td></Table.Tr>
                    <Table.Tr><Table.Td>{language === "tr" ? "Vardiya Süresi" : "Shift Duration"}</Table.Td><Table.Td>{language === "tr" ? "Toplam vardiya (dk)" : "Total shift (min)"}</Table.Td><Table.Td>480</Table.Td></Table.Tr>
                    <Table.Tr><Table.Td>{language === "tr" ? "Toplam Üretim" : "Total Count"}</Table.Td><Table.Td>{language === "tr" ? "Üretilen adet" : "Produced count"}</Table.Td><Table.Td>400</Table.Td></Table.Tr>
                    <Table.Tr><Table.Td>{language === "tr" ? "İdeal Çevrim" : "Ideal Cycle"}</Table.Td><Table.Td>{language === "tr" ? "Çevrim süresi (sn)" : "Cycle time (sec)"}</Table.Td><Table.Td>60</Table.Td></Table.Tr>
                    <Table.Tr><Table.Td>{language === "tr" ? "Hatalı Ürün" : "Defects"}</Table.Td><Table.Td>{language === "tr" ? "Fire adet" : "Defect count"}</Table.Td><Table.Td>10</Table.Td></Table.Tr>
                  </Table.Tbody>
                </Table>
              </ScrollArea>
            </Paper>
          </Stack>
        )}

        {/* Excel Analysis Tab */}
        {activeTab === "excelAnaliz" && excelData.length > 0 && overallStats && (
          <Stack gap="xl">
            <Title order={2} className={styles.pageTitle}>
              {t("analysis.title")} ({excelData.length} {t("analysis.records")})
            </Title>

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
            <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="lg">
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
              <Paper p="lg" radius="lg" className={styles.metricCard}>
                <Text size="xs" c="dimmed">{t("analysis.minMaxOee")}</Text>
                <Title order={3}>%{overallStats.minOEE.toFixed(0)} - %{overallStats.maxOEE.toFixed(0)}</Title>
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
              <ScrollArea h={400}>
                <Table striped highlightOnHover>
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
      </Box>
    </Box>
  );
}
