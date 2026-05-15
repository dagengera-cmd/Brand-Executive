import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { 
  LayoutDashboard, UploadCloud, TrendingUp, Activity, Box, AlertCircle, Layers,
  Dna, QrCode, Info, ChevronDown, ChevronRight, Menu, X, Moon, Sun, Calendar, Clock, MapPin, Truck,
  Package, Target, CheckCircle, XCircle, Users, Settings, Trash2, Printer, Download, FileText, Filter,
  FlaskConical, ArrowRightLeft, Lightbulb, Mail, Copy, Check
} from 'lucide-react';
import './App.css';

// --- MOCK DATA ---
const initialSalesData: any[] = [
  {"Product Code": "DTS", "Product Name": "Dextrim Syrup", "Product Brand": "Dextrim", "TG": "Cough & Cold", "Pack Size": "1's", "Price": 74.96, "Target": 261000, "Total Sold Qty": 61671, "Total Sold Value": 4622858.16, "Total Stock": 45262, "In Transit": 1200, "Central CWH": 15000, "Chittagong": 8500, "Sylhet": 3200, "Bhairab": 2100, "Cox's Bazar": 1500},
  {"Product Code": "B52", "Product Name": "Bexitrol-F 50/250 Bexicap", "Product Brand": "Bexitrol-F", "TG": "Respiratory", "Pack Size": "60's", "Price": 540, "Target": 150000, "Total Sold Qty": 11748, "Total Sold Value": 6343920.00, "Total Stock": 19215, "In Transit": 0, "Central CWH": 5000, "Chittagong": 2500, "Dinajpur": 800, "Feni": 400},
  {"Product Code": "FS1", "Product Name": "Famomax Powder for Suspension", "Product Brand": "Famomax", "TG": "GI System", "Pack Size": "100ml", "Price": 67.47, "Target": 10000, "Total Sold Qty": 38177, "Total Sold Value": 2575802.19, "Total Stock": 38177, "In Transit": 500, "Central CWH": 12000, "Rajshahi": 4500, "Khulna": 3100}
];

const initialStockData: any[] = initialSalesData.map(item => ({
  ...item,
  "Central CWH": item["Central CWH"] ? Math.floor(item["Central CWH"] * 0.4) : 0,
  "Chittagong": item["Chittagong"] ? Math.floor(item["Chittagong"] * 0.6) : 0,
  "Sylhet": item["Sylhet"] ? Math.floor(item["Sylhet"] * 0.5) : 0,
  "Earshad Nagar": 500
}));

const initialPeriodData: any[] = [
  {"Depot Name": "CENTRAL CWH", "Pcode": "DTS", "Current Month Target": 25000},
  {"Depot Name": "CHITTAGONG", "Pcode": "DTS", "Current Month Target": 15000},
];

const initialSalesTrendData: any[] = [
  {"Division": "CCD", "Zone": "Dhaka North", "RSE": "RSE-DN1", "ASE": "ASE-DN1-A", "MPE": "MPE-Rahim", "Team": "Progenta", "TG": "Cough & Cold", "Brand": "Dextrim", "Pcode": "DTS", "Product Name": "Dextrim Syrup", "Target Value": 850000, "Sold Value": 720000, "Target Qty": 11339, "Sold Qty": 9605},
  {"Division": "CCD", "Zone": "Dhaka North", "RSE": "RSE-DN1", "ASE": "ASE-DN1-B", "MPE": "MPE-Karim", "Team": "Advanta", "TG": "Respiratory", "Brand": "Bexitrol-F", "Pcode": "B52", "Product Name": "Bexitrol-F 50/250 Bexicap", "Target Value": 400000, "Sold Value": 380000, "Target Qty": 740, "Sold Qty": 703},
  {"Division": "ACD", "Zone": "Chittagong", "RSE": "RSE-CTG1", "ASE": "ASE-CTG1-A", "MPE": "MPE-Jamal", "Team": "Centina", "TG": "GI System", "Brand": "Famomax", "Pcode": "FS1", "Product Name": "Famomax Powder for Suspension", "Target Value": 1200000, "Sold Value": 800000, "Target Qty": 17785, "Sold Qty": 11857},
  {"Division": "ACD", "Zone": "Chittagong", "RSE": "RSE-CTG1", "ASE": "ASE-CTG1-B", "MPE": "MPE-Kamal", "Team": "Optima", "TG": "Cough & Cold", "Brand": "Dextrim", "Pcode": "DTS", "Product Name": "Dextrim Syrup", "Target Value": 650000, "Sold Value": 400000, "Target Qty": 8671, "Sold Qty": 5336},
  {"Division": "ACD", "Zone": "Sylhet", "RSE": "RSE-SYL1", "ASE": "ASE-SYL1-A", "MPE": "MPE-Hasan", "Team": "Fortuna", "TG": "Respiratory", "Brand": "Bexitrol-F", "Pcode": "B52", "Product Name": "Bexitrol-F 50/250 Bexicap", "Target Value": 500000, "Sold Value": 510000, "Target Qty": 925, "Sold Qty": 944},
];

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

export default function AnalyticalEngine() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedTG, setSelectedTG] = useState('All');
  
  // --- PERSISTENT DATA STATES ---
  const [isUsingDemoData, setIsUsingDemoData] = useState(() => {
    try { return localStorage.getItem('nexus_demo') === 'false' ? false : true; } catch { return true; }
  });
  const [salesData, setSalesData] = useState(() => {
    try { const saved = localStorage.getItem('nexus_sales'); return saved && !isUsingDemoData ? JSON.parse(saved) : initialSalesData; } catch { return initialSalesData; }
  });
  const [stockData, setStockData] = useState(() => {
    try { const saved = localStorage.getItem('nexus_stock'); return saved && !isUsingDemoData ? JSON.parse(saved) : initialStockData; } catch { return initialStockData; }
  }); 
  const [periodData, setPeriodData] = useState(() => {
    try { const saved = localStorage.getItem('nexus_period'); return saved && !isUsingDemoData ? JSON.parse(saved) : initialPeriodData; } catch { return initialPeriodData; }
  }); 
  const [salesTrendData, setSalesTrendData] = useState(() => {
    try { const saved = localStorage.getItem('nexus_trend'); return saved && !isUsingDemoData ? JSON.parse(saved) : initialSalesTrendData; } catch { return initialSalesTrendData; }
  });

  const [isDevMode, setIsDevMode] = useState(() => {
    try { const expiry = localStorage.getItem('nexus_dev_expiry'); return expiry && Date.now() < Number(expiry); } catch { return false; }
  });
  const [minimizeCurrency, setMinimizeCurrency] = useState(() => {
    try { const val = localStorage.getItem('nexus_min_curr'); return val ? JSON.parse(val) : false; } catch { return false; }
  });
  const [isBetaEnabled, setIsBetaEnabled] = useState(() => {
    try { const val = localStorage.getItem('nexus_beta_enabled'); return val ? JSON.parse(val) : false; } catch { return false; }
  });
  const [warehouseManager, setWarehouseManager] = useState(() => {
    try { return localStorage.getItem('nexus_wh_manager') || 'Burhan Vai'; } catch { return 'Burhan Vai'; }
  });

  const [, setLogoClicks] = useState(0);
  const logoTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- SALES FORCE FILTERS & TOGGLES ---
  const [sfMetric, setSfMetric] = useState('Value'); 
  const [sfDivision, setSfDivision] = useState('All');
  const [sfTeam, setSfTeam] = useState('All');
  const [sfTG, setSfTG] = useState('All'); 
  const [sfBrand, setSfBrand] = useState('All'); 
  const [sfPcode, setSfPcode] = useState('All'); 

  // --- BETA SANDBOX STATES ---
  const [betaSelectedPcode, setBetaSelectedPcode] = useState('');
  const [betaTG, setBetaTG] = useState('All');
  const [betaRoutingMode, setBetaRoutingMode] = useState('surplus');
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [shipperSize, setShipperSize] = useState(140);
  const [emailCopied, setEmailCopied] = useState(false);

  // --- PRINT / EXPORT MODAL STATES ---
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [printFilters, setPrintFilters] = useState({
    division: 'All', team: 'All', tg: 'All', brand: 'All',
    pcode: 'All', zone: 'All', rses: [] as string[], ase: 'All', mpe: 'All', reportLevel: 3 
  });

  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedSkuForModal, setSelectedSkuForModal] = useState<any>(null);

  const today = new Date();
  const currentMonth = today.toLocaleString('default', { month: 'short' });
  const currentDay = today.getDate();
  const daysInCurrentMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

  const [dataPeriod, setDataPeriod] = useState(`${currentMonth} 1 - ${currentMonth} ${currentDay}`);
  const [daysPassed, setDaysPassed] = useState(currentDay);
  const [totalDays, setTotalDays] = useState(daysInCurrentMonth);

  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [collapsedTGs, setCollapsedTGs] = useState<Record<string, boolean>>({});
  const [expandedBrands, setExpandedBrands] = useState<Record<string, boolean>>({}); 
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({}); 

  useEffect(() => {
    if (!isUsingDemoData) {
      try {
        localStorage.setItem('nexus_demo', 'false');
        localStorage.setItem('nexus_sales', JSON.stringify(salesData));
        localStorage.setItem('nexus_stock', JSON.stringify(stockData));
        localStorage.setItem('nexus_period', JSON.stringify(periodData));
        localStorage.setItem('nexus_trend', JSON.stringify(salesTrendData));
      } catch (e) { console.warn("Storage quota exceeded. Clear memory in Developer Mode."); }
    }
  }, [salesData, stockData, periodData, salesTrendData, isUsingDemoData]);

  useEffect(() => { localStorage.setItem('nexus_min_curr', JSON.stringify(minimizeCurrency)); }, [minimizeCurrency]);
  useEffect(() => { localStorage.setItem('nexus_beta_enabled', JSON.stringify(isBetaEnabled)); }, [isBetaEnabled]);
  useEffect(() => { localStorage.setItem('nexus_wh_manager', warehouseManager); }, [warehouseManager]);

  const handleLogoClick = () => {
    setLogoClicks(prev => {
      const next = prev + 1;
      if (next >= 3) {
        setIsDevMode(true);
        localStorage.setItem('nexus_dev_expiry', String(Date.now() + 10 * 60 * 1000)); 
        return 0;
      }
      return next;
    });
    if (logoTimeoutRef.current) clearTimeout(logoTimeoutRef.current);
    logoTimeoutRef.current = setTimeout(() => setLogoClicks(0), 1000);
  };

  const handleHardReset = () => {
    localStorage.clear();
    setIsUsingDemoData(true);
    setSalesData(initialSalesData);
    setStockData(initialStockData);
    setPeriodData(initialPeriodData);
    setSalesTrendData(initialSalesTrendData);
    setWarehouseManager('Burhan Vai');
    setMinimizeCurrency(false);
    setIsBetaEnabled(false);
    setIsDevMode(false);
    setActiveTab('dashboard');
    setBetaTransfers([]);
    setBetaSelectedPcode('');
  };

  const toggleTG = (tgName: string) => setCollapsedTGs(prev => ({ ...prev, [tgName]: !prev[tgName] }));
  const toggleBrand = (brandKey: string) => setExpandedBrands(prev => ({ ...prev, [brandKey]: !prev[brandKey] }));
  const toggleNode = (nodeId: string) => setExpandedNodes(prev => ({ ...prev, [nodeId]: !prev[nodeId] }));

  // Supercharged Column Accessor with Multiple Fallbacks
  const getCol = (row: any, ...colNames: string[]) => {
    for (const colName of colNames) {
      if (row[colName] !== undefined && row[colName] !== '') return row[colName];
      const key = Object.keys(row).find(k => k.toLowerCase().trim() === colName.toLowerCase());
      if (key && row[key] !== undefined && row[key] !== '') return row[key];
    }
    return undefined;
  };

  const calculateAchv = (sales: number, target: number) => target > 0 ? ((sales / target) * 100).toFixed(1) + '%' : 'N/A';
  const calculateTrend = (sales: number) => { const validPassed = Math.max(1, daysPassed); return (sales / validPassed) * totalDays; };
  const calculateTrendAchv = (sales: number, target: number) => { if (target <= 0) return 'N/A'; const trend = calculateTrend(sales); return ((trend / target) * 100).toFixed(1) + '%'; };

  const getAchvBadgeClass = (sales: number, target: number, isTrend = false, overrideSalesVal: number | null = null) => {
    if (target <= 0) return "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700";
    const valueToEvaluate = isTrend ? (overrideSalesVal !== null ? overrideSalesVal : calculateTrend(sales)) : sales;
    const pct = (valueToEvaluate / target) * 100;
    if (pct >= 100) return "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/50 dark:text-emerald-400 dark:border-emerald-800/50";
    if (pct >= 80) return "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/50 dark:text-amber-400 dark:border-amber-800/50";
    return "bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-900/50 dark:text-rose-400 dark:border-rose-800/50";
  };

  const getCoverageColor = (cov: string | number) => {
    if (cov === 'N/A') return "text-slate-400";
    const remainingDays = Math.max(0, totalDays - daysPassed);
    if (cov === '\u221e') return "text-emerald-500 dark:text-emerald-400 font-bold";
    const covNum = typeof cov === 'string' ? parseFloat(cov) : cov;
    if (covNum > remainingDays) return "text-emerald-500 dark:text-emerald-400 font-bold"; 
    if (covNum === remainingDays) return "text-slate-800 dark:text-slate-200 font-bold"; 
    if (covNum >= remainingDays - 3) return "text-amber-500 dark:text-amber-400 font-bold"; 
    return "text-rose-500 dark:text-rose-400 font-bold"; 
  };

  const formatCurrency = (val: number) => {
    const num = Number(val) || 0;
    if (minimizeCurrency) {
      const absNum = Math.abs(num);
      if (absNum >= 10000000) return `\u09F3${(num / 10000000).toFixed(2)} Cr`;
      else if (absNum >= 100000) return `\u09F3${(num / 100000).toFixed(2)} L`;
    }
    return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(num);
  };
  const formatAxisCurrency = (val: number) => { if (minimizeCurrency) return formatCurrency(val); return `\u09F3${(val/1000000).toFixed(1)}M`; };
  const formatNumber = (val: number) => new Intl.NumberFormat('en-US').format(val || 0);

  const uniqueTGs = useMemo(() => {
    const tgs = new Set(salesData.map((d: any) => getCol(d, 'TG')).filter(Boolean));
    return ['All', ...Array.from(tgs).sort()];
  }, [salesData]);

  const filteredSalesData = useMemo(() => {
    if (selectedTG === 'All') return salesData;
    return salesData.filter((d: any) => getCol(d, 'TG') === selectedTG);
  }, [salesData, selectedTG]);
  
  const parseCSV = (csvText: string) => {
    if (!csvText) return [];
    if (csvText.charCodeAt(0) === 0xFEFF) csvText = csvText.slice(1); 
    const lines = csvText.split(/\r\n|\n|\r/).filter(l => l.trim() !== '');
    if (lines.length === 0) return [];
    
    const parseLine = (line: string) => {
      const result: string[] = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
          if (inQuotes && line[i+1] === '"') { current += '"'; i++; }
          else { inQuotes = !inQuotes; }
        } else if (char === ',' && !inQuotes) {
          result.push(current);
          current = '';
        } else { current += char; }
      }
      result.push(current);
      return result.map(v => v.trim().replace(/^"|"$/g, '').trim()); 
    };

    const headers = parseLine(lines[0]);
    const parsedData: any[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = parseLine(lines[i]);
      if (values.length <= 1) continue; 
      const rowObj: any = {};
      headers.forEach((header, index) => {
        let val: any = values[index] !== undefined ? values[index] : '';
        if (typeof val === 'string') {
          const lowerH = header ? header.toLowerCase() : '';
          if (lowerH.includes('code') || lowerH.includes('zone') || lowerH.includes('rse') || lowerH.includes('ase') || lowerH.includes('mpe') || lowerH.includes('team') || lowerH.includes('name') || lowerH.includes('brand') || lowerH.includes('tg')) {
              val = val; 
          } else {
              const cleanVal = val.replace(/,/g, ''); 
              if (!isNaN(Number(cleanVal)) && cleanVal.trim() !== '') val = Number(cleanVal);
          }
        }
        rowObj[header] = val;
      });
      parsedData.push(rowObj);
    }
    return parsedData;
  };

  const handleMultiFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadErrors([]);
    setUploadSuccess(false);

    try {
      const parsedFiles = await Promise.all(files.map(file => {
        return new Promise<{ name: string; data: any[] }>((resolve) => {
          const reader = new FileReader();
          reader.onload = (evt) => {
            const text = evt.target?.result as string || '';
            const parsed = parseCSV(text);
            resolve({ name: file.name, data: parsed });
          };
          reader.readAsText(file);
        });
      }));

      let newSalesData: any[] | null = null, newStockData: any[] | null = null, newPeriodData: any[] | null = null, newSalesTrendData: any[] | null = null;
      const unclassified: string[] = [];
      const successLogs: string[] = [];
      const foundTypes = new Set<string>();

      parsedFiles.forEach(fileObj => {
        const data = fileObj.data;
        if (data.length === 0) { unclassified.push(`${fileObj.name} (Empty)`); return; }
        
        const headers = Object.keys(data[0]);
        const hasHeader = (str: string) => headers.some(h => String(h).toLowerCase().trim() === str.toLowerCase());
        const hasPartialHeader = (str: string) => headers.some(h => String(h).toLowerCase().includes(str.toLowerCase()));

        let type = 'unknown';

        if (hasHeader('mpe') || hasHeader('ase') || hasHeader('rse') || hasPartialHeader('proj sales')) type = 'salesTrend';
        else if (hasHeader('depot name') || hasPartialHeader('current month target')) type = 'period';
        else if (hasHeader('in transit') || hasHeader('present stock') || (hasPartialHeader('total stock') && !hasPartialHeader('total sold'))) type = 'stock';
        else if (hasPartialHeader('total sold qty') || hasPartialHeader('total sold value') || hasHeader('total sold value')) type = 'sales';
        else {
          const lowerName = fileObj.name.toLowerCase().replace(/[^a-z]/g, '');
          if (lowerName.includes('nationwidesale') || lowerName.includes('sale')) type = 'sales';
          else if (lowerName.includes('nationwidestock') || lowerName.includes('stock')) type = 'stock';
          else if (lowerName.includes('periodwise') || lowerName.includes('period')) type = 'period';
          else if (lowerName.includes('salestrend') || lowerName.includes('trend')) type = 'salesTrend';
        }

        if (type === 'sales') { newSalesData = data; foundTypes.add('sales'); successLogs.push("Sales Data"); } 
        else if (type === 'stock') { newStockData = data; foundTypes.add('stock'); successLogs.push("Stock Data"); } 
        else if (type === 'period') { newPeriodData = data; foundTypes.add('period'); successLogs.push("Period Targets"); } 
        else if (type === 'salesTrend') { newSalesTrendData = data; foundTypes.add('salesTrend'); successLogs.push("Sales Force Trend Data"); } 
        else { unclassified.push(fileObj.name); }
      });

      if (foundTypes.size === 0) {
        setUploadErrors(["No valid data files recognized. Please check your CSV column headers."]);
      } else {
        if (newSalesData) { setSalesData(newSalesData); setIsUsingDemoData(false); setActiveTab('dashboard'); }
        if (newStockData) setStockData(newStockData);
        if (newPeriodData) setPeriodData(newPeriodData);
        if (newSalesTrendData) setSalesTrendData(newSalesTrendData);
        
        if (unclassified.length > 0) setUploadErrors([`Could not parse or classify: ${unclassified.join(', ')}. Check column headers.`]);
        else setUploadErrors([]);

        if (successLogs.length > 0) {
          setUploadSuccess(true);
          setSuccessMessage(successLogs.join(', '));
          setTimeout(() => setUploadSuccess(false), 5000);
        }
      }
    } catch (err: any) {
      setUploadErrors([`Critical Error during upload: ${err.message}`]);
    }
    e.target.value = '';
  };

  const getDepotData = (skuCode: string) => {
    const salesRecord = salesData.find((r: any) => getCol(r, 'Pcode') === skuCode || getCol(r, 'Product Code') === skuCode) || {};
    const stockRecord = stockData.find((r: any) => getCol(r, 'Pcode') === skuCode || getCol(r, 'Product Code') === skuCode) || {};
    const excludeKeys = ['Sl No', 'Sl No.', 'TG', 'Brand', 'Product Brand', 'Pcode', 'Product Code', 'Product Name', 'Pack Size', 'Price', 'Target', 'Total stock', 'Total Stock', 'Total Sold Qty', 'Total Sold Value', 'Item Id', 'In Transit'];
    const depotMap: Record<string, any> = {};
    let actualTotalStock = 0;
    const normalizeName = (name: string) => name.split('(')[0].replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    const cleanName = (name: string) => name.split('(')[0].trim();

    Object.keys(stockRecord).forEach(key => {
      if (!excludeKeys.includes(key)) {
        const normKey = normalizeName(key);
        if (!depotMap[normKey]) depotMap[normKey] = { name: cleanName(key), stock: 0, sold: 0, target: 0 };
        depotMap[normKey].stock += Number(stockRecord[key]) || 0;
      }
    });

    Object.keys(salesRecord).forEach(key => {
      if (!excludeKeys.includes(key)) {
        const normKey = normalizeName(key);
        if (!depotMap[normKey]) depotMap[normKey] = { name: cleanName(key), stock: 0, sold: 0, target: 0 };
        depotMap[normKey].sold += Number(salesRecord[key]) || 0;
      }
    });

    if (periodData && periodData.length > 0) {
      periodData.forEach((p: any) => {
        if (getCol(p, 'Pcode') === skuCode) {
          const pNameRaw = getCol(p, 'Depot Name') || '';
          if (pNameRaw) {
            const normKey = normalizeName(pNameRaw);
            if (!depotMap[normKey]) depotMap[normKey] = { name: cleanName(pNameRaw), stock: 0, sold: 0, target: 0 };
            depotMap[normKey].target += Math.ceil(Number(getCol(p, 'Current Month Target')) || 0);
          }
        }
      });
    }

    const depots: any[] = [];
    Object.values(depotMap).forEach((d: any) => {
      actualTotalStock += d.stock;
      const normName = normalizeName(d.name);
      const isHub = normName.includes('CENTRAL') || normName.includes('EARSHAD') || normName.includes('ERSHAD');
      const deficit = isHub ? 0 : Math.max(0, d.target - (d.stock + d.sold));
      const validPassed = Math.max(1, daysPassed);
      const dailyRate = isHub ? 0 : d.sold / validPassed;
      const projSales = isHub ? 0 : Math.round(dailyRate * totalDays);
      const projNeed = isHub ? 0 : Math.max(0, projSales - (d.stock + d.sold));
      const daysCoverage = isHub ? 'N/A' : (dailyRate > 0 ? Math.round(d.stock / dailyRate) : (d.stock > 0 ? '\u221e' : 0));
      depots.push({ name: d.name, stock: d.stock, sold: isHub ? 0 : d.sold, target: isHub ? 0 : d.target, deficit, projSales, projNeed, daysCoverage, isHub });
    });

    const inTransit = Number(getCol(stockRecord, 'In Transit')) || Number(getCol(salesRecord, 'In Transit')) || 0;
    return { 
      inTransit, actualTotalStock,
      depots: depots.sort((a, b) => {
        const nA = a.name.toLowerCase(), nB = b.name.toLowerCase();
        const cA = nA.includes('central'), cB = nB.includes('central');
        const eA = nA.includes('earshad') || nA.includes('ershad'), eB = nB.includes('earshad') || nB.includes('ershad');
        if (cA && !cB) return -1; if (!cA && cB) return 1;
        if (eA && !eB) return -1; if (!eA && eB) return 1;
        return a.name.localeCompare(b.name);
      }) 
    };
  };

  // --- SALES FORCE TREND LOGIC (Cascading Filters) ---
  const sfDivisions = useMemo(() => {
    return ['All', ...Array.from(new Set(salesTrendData.map((d: any) => getCol(d, 'Division', 'Product Division')).filter(Boolean))).sort()];
  }, [salesTrendData]);

  const sfTeams = useMemo(() => {
    const filtered = sfDivision === 'All' ? salesTrendData : salesTrendData.filter((d: any) => getCol(d, 'Division', 'Product Division') === sfDivision);
    return ['All', ...Array.from(new Set(filtered.map((d: any) => getCol(d, 'Team')).filter(Boolean))).sort()];
  }, [salesTrendData, sfDivision]);

  const sfTGs = useMemo(() => {
    return ['All', ...Array.from(new Set(salesTrendData.map((d: any) => getCol(d, 'TG')).filter(Boolean))).sort()];
  }, [salesTrendData]);

  const sfBrandsList = useMemo(() => {
    const filtered = salesTrendData.filter((d: any) => {
      if (sfDivision !== 'All' && getCol(d, 'Division', 'Product Division') !== sfDivision) return false;
      if (sfTeam !== 'All' && getCol(d, 'Team') !== sfTeam) return false;
      if (sfTG !== 'All' && getCol(d, 'TG') !== sfTG) return false;
      return true;
    });
    return ['All', ...Array.from(new Set(filtered.map((d: any) => getCol(d, 'Brand')).filter(Boolean))).sort()];
  }, [salesTrendData, sfDivision, sfTeam, sfTG]);

  const sfPcodesList = useMemo(() => {
    const pcodesMap = new Map();
    const filtered = salesTrendData.filter((d: any) => {
      if (sfDivision !== 'All' && getCol(d, 'Division', 'Product Division') !== sfDivision) return false;
      if (sfTeam !== 'All' && getCol(d, 'Team') !== sfTeam) return false;
      if (sfTG !== 'All' && getCol(d, 'TG') !== sfTG) return false;
      if (sfBrand !== 'All' && getCol(d, 'Brand') !== sfBrand) return false;
      return true;
    });
    filtered.forEach((d: any) => { 
      const pcode = getCol(d, 'Pcode', 'Product Code');
      if (pcode) pcodesMap.set(pcode, getCol(d, 'Product Name', 'Product') || pcode); 
    });
    return ['All', ...Array.from(pcodesMap.entries()).map(([code, name]: [any, any]) => ({ code, name })).sort((a: any, b: any) => a.name.localeCompare(b.name))];
  }, [salesTrendData, sfDivision, sfTeam, sfTG, sfBrand]);

  const buildHierarchy = (data: any[], filters: any, sortAlphabetically = false) => {
    const zones: Record<string, any> = {};
    let grandTgtVal = 0, grandSldVal = 0;
    let grandTgtQty = 0, grandSldQty = 0;

    data.forEach(row => {
      const z = getCol(row, 'Zone', 'ZSI');
      
      if (!z || String(z).trim() === '') return; 
      
      const div = getCol(row, 'Division', 'Product Division');
      const team = getCol(row, 'Team') || 'Unassigned';
      const tg = getCol(row, 'TG');
      const brand = getCol(row, 'Brand');
      const pcode = getCol(row, 'Pcode', 'Product Code');
      const r = getCol(row, 'RSE') || 'Unassigned RSE';
      const a = getCol(row, 'ASE') || 'Unassigned ASE';
      const m = getCol(row, 'MPE') || 'Unassigned MPE';

      if (filters.division && filters.division !== 'All' && div !== filters.division) return;
      if (filters.team && filters.team !== 'All' && team !== filters.team) return;
      if (filters.tg && filters.tg !== 'All' && tg !== filters.tg) return;
      if (filters.brand && filters.brand !== 'All' && brand !== filters.brand) return;
      if (filters.pcode && filters.pcode !== 'All' && pcode !== filters.pcode) return;
      if (filters.zone && filters.zone !== 'All' && z !== filters.zone) return;
      if (filters.rses && filters.rses.length > 0 && !filters.rses.includes(r)) return;
      if (filters.ase && filters.ase !== 'All' && a !== filters.ase) return;
      if (filters.mpe && filters.mpe !== 'All' && m !== filters.mpe) return;
      
      const tgtVal = Number(getCol(row, 'Target Value')) || 0;
      const sldVal = Number(getCol(row, 'Sold + Transit Value', 'Sold Value Without Transit', 'Sold Value')) || 0;
      const tgtQty = Number(getCol(row, 'Target unit', 'Target Qty', 'Target Quantity')) || 0;
      const sldQty = Number(getCol(row, 'Sales unit', 'Sold Qty', 'Sold Quantity')) || 0;

      grandTgtVal += tgtVal; grandSldVal += sldVal;
      grandTgtQty += tgtQty; grandSldQty += sldQty;

      if (!zones[z]) zones[z] = { id: z, name: z, tgtVal: 0, sldVal: 0, tgtQty: 0, sldQty: 0, children: {} };
      zones[z].tgtVal += tgtVal; zones[z].sldVal += sldVal;
      zones[z].tgtQty += tgtQty; zones[z].sldQty += sldQty;

      if (r) {
        if (!zones[z].children[r]) zones[z].children[r] = { id: `${z}-${r}`, name: r, tgtVal: 0, sldVal: 0, tgtQty: 0, sldQty: 0, children: {} };
        zones[z].children[r].tgtVal += tgtVal; zones[z].children[r].sldVal += sldVal;
        zones[z].children[r].tgtQty += tgtQty; zones[z].children[r].sldQty += sldQty;
        
        if (a) {
          if (!zones[z].children[r].children[a]) zones[z].children[r].children[a] = { id: `${z}-${r}-${a}`, name: a, tgtVal: 0, sldVal: 0, tgtQty: 0, sldQty: 0, children: {} };
          zones[z].children[r].children[a].tgtVal += tgtVal; zones[z].children[r].children[a].sldVal += sldVal;
          zones[z].children[r].children[a].tgtQty += tgtQty; zones[z].children[r].children[a].sldQty += sldQty;
          
          if (m) {
            if (!zones[z].children[r].children[a].children[m]) zones[z].children[r].children[a].children[m] = { id: `${z}-${r}-${a}-${m}`, name: m, team: team, tgtVal: 0, sldVal: 0, tgtQty: 0, sldQty: 0 };
            zones[z].children[r].children[a].children[m].tgtVal += tgtVal; zones[z].children[r].children[a].children[m].sldVal += sldVal;
            zones[z].children[r].children[a].children[m].tgtQty += tgtQty; zones[z].children[r].children[a].children[m].sldQty += sldQty;
          }
        }
      }
    });

    const sortNodes = (nodeDict: any): any[] => Object.values(nodeDict).sort((n1: any, n2: any) => {
        if (sortAlphabetically) return String(n1.name || '').localeCompare(String(n2.name || ''));
        return sfMetric === 'Value' ? n2.sldVal - n1.sldVal : n2.sldQty - n1.sldQty; 
    }).map((node: any) => ({
      ...node, 
      prjVal: calculateTrend(node.sldVal), 
      prjQty: calculateTrend(node.sldQty),
      children: node.children ? sortNodes(node.children) : undefined
    }));

    return { 
      grandTgtVal, grandSldVal, grandPrjVal: calculateTrend(grandSldVal),
      grandTgtQty, grandSldQty, grandPrjQty: calculateTrend(grandSldQty),
      tree: sortNodes(zones) 
    };
  };

  const salesForceHierarchy = useMemo(() => {
    return buildHierarchy(salesTrendData, { division: sfDivision, team: sfTeam, tg: sfTG, brand: sfBrand, pcode: sfPcode }, false);
  }, [salesTrendData, sfDivision, sfTeam, sfTG, sfBrand, sfPcode, sfMetric, daysPassed, totalDays]);

  // --- DEDICATED PRINT / EXPORT ENGINE (PIVOT FORMAT) ---
  const handlePrintFilterChange = (key: string, val: any) => {
    setPrintFilters((prev: any) => {
      const next = { ...prev, [key]: val };
      if (key === 'division') { next.team = 'All'; next.tg = 'All'; next.brand = 'All'; next.pcode = 'All'; next.zone = 'All'; next.rses = []; next.ase = 'All'; next.mpe = 'All'; }
      if (key === 'team') { next.tg = 'All'; next.brand = 'All'; next.pcode = 'All'; next.zone = 'All'; next.rses = []; next.ase = 'All'; next.mpe = 'All'; }
      if (key === 'tg') { next.brand = 'All'; next.pcode = 'All'; next.zone = 'All'; next.rses = []; next.ase = 'All'; next.mpe = 'All'; }
      if (key === 'brand') { next.pcode = 'All'; next.zone = 'All'; next.rses = []; next.ase = 'All'; next.mpe = 'All'; }
      if (key === 'pcode') { next.zone = 'All'; next.rses = []; next.ase = 'All'; next.mpe = 'All'; }
      if (key === 'zone') { next.rses = []; next.ase = 'All'; next.mpe = 'All'; }
      if (key === 'rses') { next.ase = 'All'; next.mpe = 'All'; }
      if (key === 'ase') { next.mpe = 'All'; }
      return next;
    });
  };

  const handleExpandAll = () => {
    const allIds: Record<string, boolean> = {};
    const traverseArr = (nodes: any[]) => { nodes.forEach((node: any) => { allIds[node.id] = true; if (node.children) traverseArr(node.children); }); }
    traverseArr(salesForceHierarchy.tree);
    setExpandedNodes(allIds);
  };

  const pPrintDivisions = useMemo(() => ['All', ...Array.from(new Set(salesTrendData.map((d: any) => getCol(d, 'Division', 'Product Division')).filter(Boolean))).sort()], [salesTrendData]);
  const pPrintTeams = useMemo(() => {
    const filtered = printFilters.division === 'All' ? salesTrendData : salesTrendData.filter((d: any) => getCol(d, 'Division', 'Product Division') === printFilters.division);
    return ['All', ...Array.from(new Set(filtered.map((d: any) => getCol(d, 'Team')).filter(Boolean))).sort()];
  }, [salesTrendData, printFilters.division]);

  const pPrintTGs = useMemo(() => {
    const filtered = salesTrendData.filter((d: any) => (printFilters.division === 'All' || getCol(d, 'Division', 'Product Division') === printFilters.division) && (printFilters.team === 'All' || getCol(d, 'Team') === printFilters.team));
    return ['All', ...Array.from(new Set(filtered.map((d: any) => getCol(d, 'TG')).filter(Boolean))).sort()];
  }, [salesTrendData, printFilters.division, printFilters.team]);

  const pPrintBrands = useMemo(() => {
    const filtered = salesTrendData.filter((d: any) => (printFilters.division === 'All' || getCol(d, 'Division', 'Product Division') === printFilters.division) && (printFilters.team === 'All' || getCol(d, 'Team') === printFilters.team) && (printFilters.tg === 'All' || getCol(d, 'TG') === printFilters.tg));
    return ['All', ...Array.from(new Set(filtered.map((d: any) => getCol(d, 'Brand')).filter(Boolean))).sort()];
  }, [salesTrendData, printFilters.division, printFilters.team, printFilters.tg]);

  const pPrintPcodes = useMemo(() => {
    const pcodesMap = new Map();
    const filtered = salesTrendData.filter((d: any) => (printFilters.division === 'All' || getCol(d, 'Division', 'Product Division') === printFilters.division) && (printFilters.team === 'All' || getCol(d, 'Team') === printFilters.team) && (printFilters.tg === 'All' || getCol(d, 'TG') === printFilters.tg) && (printFilters.brand === 'All' || getCol(d, 'Brand') === printFilters.brand));
    filtered.forEach((d: any) => { 
      const pcode = getCol(d, 'Pcode', 'Product Code');
      if (pcode) pcodesMap.set(pcode, getCol(d, 'Product Name', 'Product') || pcode); 
    });
    return ['All', ...Array.from(pcodesMap.entries()).map(([code, name]: [any, any]) => ({ code, name })).sort((a: any, b: any) => a.name.localeCompare(b.name))];
  }, [salesTrendData, printFilters.division, printFilters.team, printFilters.tg, printFilters.brand]);

  const pPrintZones = useMemo(() => {
    const filtered = salesTrendData.filter((d: any) => (printFilters.division === 'All' || getCol(d, 'Division', 'Product Division') === printFilters.division) && (printFilters.team === 'All' || getCol(d, 'Team') === printFilters.team) && (printFilters.tg === 'All' || getCol(d, 'TG') === printFilters.tg) && (printFilters.brand === 'All' || getCol(d, 'Brand') === printFilters.brand) && (printFilters.pcode === 'All' || getCol(d, 'Pcode', 'Product Code') === printFilters.pcode));
    return ['All', ...Array.from(new Set(filtered.map((d: any) => getCol(d, 'Zone', 'ZSI')))).filter((z: any) => z && String(z).trim() !== '').sort()];
  }, [salesTrendData, printFilters.division, printFilters.team, printFilters.tg, printFilters.brand, printFilters.pcode]);

  const pPrintRses = useMemo(() => {
    const filtered = salesTrendData.filter((d: any) => (printFilters.division === 'All' || getCol(d, 'Division', 'Product Division') === printFilters.division) && (printFilters.team === 'All' || getCol(d, 'Team') === printFilters.team) && (printFilters.tg === 'All' || getCol(d, 'TG') === printFilters.tg) && (printFilters.brand === 'All' || getCol(d, 'Brand') === printFilters.brand) && (printFilters.pcode === 'All' || getCol(d, 'Pcode', 'Product Code') === printFilters.pcode) && (printFilters.zone === 'All' || getCol(d, 'Zone', 'ZSI') === printFilters.zone));
    return Array.from(new Set(filtered.map((d: any) => getCol(d, 'RSE')))).filter(Boolean).sort();
  }, [salesTrendData, printFilters.division, printFilters.team, printFilters.tg, printFilters.brand, printFilters.pcode, printFilters.zone]);

  const pPrintAses = useMemo(() => {
    const filtered = salesTrendData.filter((d: any) => (printFilters.division === 'All' || getCol(d, 'Division', 'Product Division') === printFilters.division) && (printFilters.team === 'All' || getCol(d, 'Team') === printFilters.team) && (printFilters.tg === 'All' || getCol(d, 'TG') === printFilters.tg) && (printFilters.brand === 'All' || getCol(d, 'Brand') === printFilters.brand) && (printFilters.pcode === 'All' || getCol(d, 'Pcode', 'Product Code') === printFilters.pcode) && (printFilters.zone === 'All' || getCol(d, 'Zone', 'ZSI') === printFilters.zone) && (printFilters.rses.length === 0 || printFilters.rses.includes(getCol(d, 'RSE'))));
    return ['All', ...Array.from(new Set(filtered.map((d: any) => getCol(d, 'ASE')))).filter(Boolean).sort()];
  }, [salesTrendData, printFilters.division, printFilters.team, printFilters.tg, printFilters.brand, printFilters.pcode, printFilters.zone, printFilters.rses]);

  const pPrintMpes = useMemo(() => {
    const filtered = salesTrendData.filter((d: any) => (printFilters.division === 'All' || getCol(d, 'Division', 'Product Division') === printFilters.division) && (printFilters.team === 'All' || getCol(d, 'Team') === printFilters.team) && (printFilters.tg === 'All' || getCol(d, 'TG') === printFilters.tg) && (printFilters.brand === 'All' || getCol(d, 'Brand') === printFilters.brand) && (printFilters.pcode === 'All' || getCol(d, 'Pcode', 'Product Code') === printFilters.pcode) && (printFilters.zone === 'All' || getCol(d, 'Zone', 'ZSI') === printFilters.zone) && (printFilters.rses.length === 0 || printFilters.rses.includes(getCol(d, 'RSE'))) && (printFilters.ase === 'All' || getCol(d, 'ASE') === printFilters.ase));
    return ['All', ...Array.from(new Set(filtered.map((d: any) => getCol(d, 'MPE')))).filter(Boolean).sort()];
  }, [salesTrendData, printFilters.division, printFilters.team, printFilters.tg, printFilters.brand, printFilters.pcode, printFilters.zone, printFilters.rses, printFilters.ase]);

  const printForceHierarchy = useMemo(() => {
    return buildHierarchy(salesTrendData, printFilters, true);
  }, [salesTrendData, printFilters, daysPassed, totalDays, sfMetric]);

  // Builds flat rows, computing necessary rowspans and generating designated "Total" layers
  const buildReportRows = () => {
    const maxLevel = printFilters.reportLevel; 
    const shouldShowZone = printFilters.zone === 'All' && printForceHierarchy.tree.length > 1;
    const rows: any[] = [];
    
    const traverse = (node: any, level: number): any[] => {
        if (level === maxLevel || !node.children || node.children.length === 0) {
            return [{ type: 'leaf', level: level, node: node, cells: [{ text: node.name, type: 'name', level }] }];
        }
        
        const childRows: any[] = [];
        node.children.forEach((child: any) => {
            childRows.push(...traverse(child, level + 1));
        });
        
        if (level === 0) {
            if (childRows.length > 0 && shouldShowZone) {
                childRows[0].cells.unshift({ text: node.name, type: 'zone', rowspan: childRows.length });
            }
            return childRows;
        } else {
            const colspanAmount = maxLevel - level + 1;
            const myRow = {
                type: 'total',
                level: level,
                node: node,
                cells: [{ text: `${node.name} Total`, type: 'total', level, colspan: colspanAmount }]
            };
            
            if (childRows.length > 0) {
                childRows[0].cells.unshift({ text: node.name, type: 'name', level, rowspan: childRows.length + 1 });
            }
            return [...childRows, myRow];
        }
    };
    
    printForceHierarchy.tree.forEach((z: any) => {
        const zRows = traverse(z, 0);
        if (shouldShowZone && maxLevel > 0) {
             const colspanAmount = maxLevel + 1;
             zRows.push({
                 type: 'total', level: 0, node: z,
                 cells: [{ text: `${z.name} Total`, type: 'total', level: 0, colspan: colspanAmount }]
             });
             if (zRows.length > 0) zRows[0].cells[0].rowspan = zRows.length;
        }
        rows.push(...zRows);
    });
    
    return { rows, shouldShowZone, maxLevel };
  };

  const handleExportExcel = () => {
    const { rows, shouldShowZone, maxLevel } = buildReportRows();
    const titleMetric = sfMetric === 'Value' ? 'Value' : 'Qty';

    let tableHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8"></head>
      <body>
        <table border="1" cellpadding="3" cellspacing="0">
          <thead>
            <tr>
    `;
    
    if (shouldShowZone) tableHtml += `<th style="background-color: #cbd5e1; font-weight: bold; text-align: center; vertical-align: middle; border: 1px solid #000;">Zone</th>`;
    if (maxLevel >= 1) tableHtml += `<th style="background-color: #cbd5e1; font-weight: bold; text-align: center; vertical-align: middle; border: 1px solid #000;">RSE</th>`;
    if (maxLevel >= 2) tableHtml += `<th style="background-color: #cbd5e1; font-weight: bold; text-align: center; vertical-align: middle; border: 1px solid #000;">ASE</th>`;
    if (maxLevel >= 3) tableHtml += `<th style="background-color: #cbd5e1; font-weight: bold; text-align: center; vertical-align: middle; border: 1px solid #000;">MPE</th>`;
    
    tableHtml += `
              <th style="background-color: #cbd5e1; font-weight: bold; text-align: center; vertical-align: middle; border: 1px solid #000;">Target ${titleMetric}</th>
              <th style="background-color: #cbd5e1; font-weight: bold; text-align: center; vertical-align: middle; border: 1px solid #000;">Sold ${titleMetric}</th>
              <th style="background-color: #cbd5e1; font-weight: bold; text-align: center; vertical-align: middle; border: 1px solid #000;">Achv %</th>
              <th style="background-color: #cbd5e1; font-weight: bold; text-align: center; vertical-align: middle; border: 1px solid #000;">Projected ${titleMetric}</th>
              <th style="background-color: #cbd5e1; font-weight: bold; text-align: center; vertical-align: middle; border: 1px solid #000;">Proj Achv %</th>
            </tr>
          </thead>
          <tbody>
    `;

    rows.forEach(r => {
         const tgt = sfMetric === 'Value' ? r.node.tgtVal : r.node.tgtQty;
         const sld = sfMetric === 'Value' ? r.node.sldVal : r.node.sldQty;
         const prj = sfMetric === 'Value' ? r.node.prjVal : r.node.prjQty;
         
         const achvPct = tgt > 0 ? (sld / tgt) : 0;
         const prjPct = tgt > 0 ? (prj / tgt) : 0;
         
         const achvColor = tgt > 0 && achvPct < 1 ? '#dc2626' : '#059669';
         const prjColor = tgt > 0 && prjPct < 1 ? '#dc2626' : '#059669';

         let rowBg = "#ffffff";
         let rowText = "#000000";
         if (r.type === 'total') {
            if (r.level === 0) { rowBg = "#cbd5e1"; rowText = "#000000"; }
            if (r.level === 1) { rowBg = "#fef08a"; rowText = "#713f12"; }
            if (r.level === 2) { rowBg = "#fef9c3"; rowText = "#713f12"; }
         }

         tableHtml += `<tr style="background-color: ${rowBg}; color: ${rowText};">`;
         
         r.cells.forEach((c: any) => {
             let cellBg = "";
             if (c.type === 'name') {
                 if (c.level === 0) cellBg = "#94a3b8"; 
                 if (c.level === 1) cellBg = "#bae6fd"; 
                 if (c.level === 2) cellBg = "#e0f2fe"; 
                 if (c.level === 3) { cellBg = "#ffffff"; }
             }
             
             tableHtml += `<td rowspan="${c.rowspan || 1}" colspan="${c.colspan || 1}" align="center" valign="middle" style="vertical-align: middle; text-align: center; border: 1px solid #000; font-weight: ${c.type !== 'leaf' || c.level < 3 ? 'bold' : 'normal'}; color: ${rowText}; ${cellBg ? `background-color: ${cellBg};` : ''}">${c.text}</td>`;
         });

         tableHtml += `<td align="center" valign="middle" style="vertical-align: middle; text-align: center; border: 1px solid #000;">${sfMetric === 'Value' ? formatCurrency(tgt) : formatNumber(tgt)}</td>`;
         tableHtml += `<td align="center" valign="middle" style="vertical-align: middle; text-align: center; border: 1px solid #000; font-weight: bold;">${sfMetric === 'Value' ? formatCurrency(sld) : formatNumber(sld)}</td>`;
         tableHtml += `<td align="center" valign="middle" style="vertical-align: middle; text-align: center; border: 1px solid #000; font-weight: bold; color: ${achvColor};">${calculateAchv(sld, tgt)}</td>`;
         tableHtml += `<td align="center" valign="middle" style="vertical-align: middle; text-align: center; border: 1px solid #000;">${sfMetric === 'Value' ? formatCurrency(prj) : formatNumber(prj)}</td>`;
         tableHtml += `<td align="center" valign="middle" style="vertical-align: middle; text-align: center; border: 1px solid #000; font-weight: bold; color: ${prjColor};">${tgt > 0 ? (prjPct * 100).toFixed(1) + '%' : 'N/A'}</td>`;
         tableHtml += `</tr>`;
    });

    tableHtml += `</tbody></table></body></html>`;

    const blob = new Blob(["\uFEFF" + tableHtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Sales_Report_${printFilters.pcode !== 'All' ? printFilters.pcode : (printFilters.brand !== 'All' ? printFilters.brand : 'All_Products')}.xls`;
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowPrintModal(false);
  };


  // --- MAIN DASHBOARD KPIs ---
  const kpis = useMemo(() => {
    let totalSales = 0, totalTarget = 0, totalStockValue = 0;
    const tgs = new Set(), skus = new Set();
    filteredSalesData.forEach((row: any) => {
      const skuCode = getCol(row, 'Product Code') || getCol(row, 'Pcode');
      const price = Number(getCol(row, 'Price')) || 0;
      totalSales += (Number(getCol(row, 'Total Sold Value')) || 0);
      totalTarget += Math.ceil((Number(getCol(row, 'Target')) || 0) * price);
      const stockRecord = stockData.find((s: any) => getCol(s, 'Pcode') === skuCode || getCol(s, 'Product Code') === skuCode);
      const stockQty = stockRecord ? (Number(getCol(stockRecord, 'Total stock')) || Number(getCol(stockRecord, 'Total Stock')) || 0) : (Number(getCol(row, 'Total Stock')) || Number(getCol(row, 'Total stock')) || 0);
      totalStockValue += (stockQty * price);
      if (getCol(row, 'TG')) tgs.add(getCol(row, 'TG'));
      if (skuCode) skus.add(skuCode);
    });
    return { totalSales, totalTarget, totalStockValue, uniqueTGs: tgs.size, uniqueSKUs: skus.size };
  }, [filteredSalesData, stockData]);

  const tgAnalytics = useMemo(() => {
    const tgMap: Record<string, any> = {};
    filteredSalesData.forEach((row: any) => {
      const tg = getCol(row, 'TG') || 'Unknown';
      if (!tgMap[tg]) tgMap[tg] = { name: tg, value: 0 };
      tgMap[tg].value += (Number(getCol(row, 'Total Sold Value')) || 0);
    });
    return Object.values(tgMap).sort((a: any, b: any) => b.value - a.value);
  }, [filteredSalesData]);

  const topSkus = useMemo(() => {
    return [...filteredSalesData]
      .sort((a: any, b: any) => (Number(getCol(b, 'Total Sold Value')) || 0) - (Number(getCol(a, 'Total Sold Value')) || 0))
      .slice(0, 10).map((row: any) => ({ name: getCol(row, 'Product Code') || getCol(row, 'Pcode') || 'N/A', fullName: getCol(row, 'Product Name'), sales: Number(getCol(row, 'Total Sold Value')) || 0, qty: Number(getCol(row, 'Total Sold Qty')) || 0 }));
  }, [filteredSalesData]);

  const topBrands = useMemo(() => {
    const brandMap: Record<string, any> = {};
    filteredSalesData.forEach((row: any) => {
      const brand = getCol(row, 'Product Brand') || getCol(row, 'Brand') || 'Unknown Brand';
      if (!brandMap[brand]) brandMap[brand] = { name: brand, sales: 0 };
      brandMap[brand].sales += (Number(getCol(row, 'Total Sold Value')) || 0);
    });
    return Object.values(brandMap).sort((a: any, b: any) => b.sales - a.sales).slice(0, 10);
  }, [filteredSalesData]);

  const tgBrandSkuMapping = useMemo(() => {
    const tgMap: Record<string, any> = {};
    filteredSalesData.forEach((row: any) => {
      const tg = getCol(row, 'TG') || 'Unknown TG';
      const brand = getCol(row, 'Product Brand') || getCol(row, 'Brand') || 'Unknown Brand';
      const targetQty = Math.ceil(Number(getCol(row, 'Target')) || 0);
      const targetValue = Math.ceil(targetQty * (Number(getCol(row, 'Price')) || 0));
      const skuCode = getCol(row, 'Product Code') || getCol(row, 'Pcode');
      
      if (!tgMap[tg]) { tgMap[tg] = { tgName: tg, totalSales: 0, totalTarget: 0, brands: {} }; }
      tgMap[tg].totalSales += (Number(getCol(row, 'Total Sold Value')) || 0);
      tgMap[tg].totalTarget += targetValue;
      if (!tgMap[tg].brands[brand]) { tgMap[tg].brands[brand] = { brandName: brand, totalSales: 0, totalTarget: 0, skus: [] }; }
      tgMap[tg].brands[brand].totalSales += (Number(getCol(row, 'Total Sold Value')) || 0);
      tgMap[tg].brands[brand].totalTarget += targetValue;
      
      const stockRecord = stockData.find((s: any) => getCol(s, 'Pcode') === skuCode || getCol(s, 'Product Code') === skuCode);
      const stockQty = stockRecord ? (Number(getCol(stockRecord, 'Total stock')) || Number(getCol(stockRecord, 'Total Stock')) || 0) : (Number(getCol(row, 'Total Stock')) || Number(getCol(row, 'Total stock')) || 0);
      tgMap[tg].brands[brand].skus.push({ code: skuCode, name: getCol(row, 'Product Name'), price: Number(getCol(row, 'Price')) || 0, qty: Number(getCol(row, 'Total Sold Qty')) || 0, sales: Number(getCol(row, 'Total Sold Value')) || 0, target: targetValue, targetQty: targetQty, totalStock: stockQty });
    });
    return Object.values(tgMap).sort((a: any, b: any) => b.totalSales - a.totalSales).map((tgObj: any) => ({ ...tgObj, brands: Object.values(tgObj.brands).sort((a: any, b: any) => b.totalSales - a.totalSales) }));
  }, [filteredSalesData, stockData]);

  // BETA SANDBOX LOGIC (Smart Stock Routing)
  const [betaTransfers, setBetaTransfers] = useState<any[]>([]);
  
  const betaSkus = useMemo(() => {
    const filtered = betaTG === 'All' ? salesData : salesData.filter((d: any) => getCol(d, 'TG') === betaTG);
    const skus = new Set<string>();
    filtered.forEach((d: any) => {
      const code = getCol(d, 'Pcode') || getCol(d, 'Product Code');
      if (code) skus.add(code);
    });
    return Array.from(skus).sort();
  }, [salesData, betaTG]);

  useEffect(() => {
    if (!isBetaEnabled || !betaSelectedPcode) { setBetaTransfers([]); return; }
    const { depots } = getDepotData(betaSelectedPcode);
    const routes: any[] = [];
    
    if (betaRoutingMode === 'target' || betaRoutingMode === 'projected') {
      const hub = depots.find((d: any) => d.isHub);
      const sourceName = hub ? hub.name : 'Central CWH';
      
      const targetDepots = depots.filter((d: any) => !d.isHub);
      
      if (betaRoutingMode === 'target') {
        targetDepots.sort((a: any, b: any) => b.target - a.target);
        targetDepots.forEach((d: any) => {
          if (d.target > 0) routes.push({ from: sourceName, to: d.name, qty: d.target, isHub: true });
        });
      } else {
        targetDepots.sort((a: any, b: any) => b.projNeed - a.projNeed);
        targetDepots.forEach((d: any) => {
          if (d.projNeed > 0) routes.push({ from: sourceName, to: d.name, qty: d.projNeed, isHub: true });
        });
      }
    } else {
      const surpluses: any[] = [];
      const deficits: any[] = [];
      
      depots.forEach((d: any) => {
        if (d.isHub) {
           if (d.stock > 0) surpluses.push({...d}); 
        } else {
           const optimalStock = Math.ceil(d.target * 1.5); 
           if (d.stock > optimalStock) surpluses.push({...d, available: d.stock - optimalStock});
           else if (d.deficit > 0) deficits.push({...d, needed: d.deficit});
        }
      });

      surpluses.sort((a: any, b: any) => (b.isHub ? 1 : 0) - (a.isHub ? 1 : 0));
      deficits.sort((a: any, b: any) => b.sold - a.sold);
      
      for (const def of deficits) {
         for (const sur of surpluses) {
            if (def.needed <= 0) break;
            const available = sur.isHub ? sur.stock : sur.available;
            if (available <= 0) continue;
            
            const qtyToMove = Math.min(def.needed, available);
            routes.push({ from: sur.name, to: def.name, qty: qtyToMove, isHub: sur.isHub });
            
            def.needed -= qtyToMove;
            if (sur.isHub) sur.stock -= qtyToMove; else sur.available -= qtyToMove;
         }
      }
    }
    setBetaTransfers(routes);
  }, [betaSelectedPcode, isBetaEnabled, stockData, periodData, salesData, betaRoutingMode, daysPassed, totalDays]);

  // BETA SANDBOX - ROUTING EXCEL EXPORT
  const handleExportRoutingExcel = () => {
    if (!betaTransfers || betaTransfers.length === 0) return;

    const productName = getCol(salesData.find((r: any) => (getCol(r, 'Pcode') || getCol(r, 'Product Code')) === betaSelectedPcode) || {}, 'Product Name') || betaSelectedPcode;

    let tableHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="UTF-8"></head>
      <body>
        <table border="1" cellpadding="3" cellspacing="0" style="border-collapse: collapse;">
          <thead>
            <tr style="background-color: #ffff00; font-weight: bold; text-align: center;">
              <th style="border: 1px solid #000;">Product Code</th>
              <th style="border: 1px solid #000;">Product Name</th>
              <th style="border: 1px solid #000;">From</th>
              <th style="border: 1px solid #000;">To</th>
              <th style="border: 1px solid #000;">QTY</th>
            </tr>
          </thead>
          <tbody>
    `;

    let lastFrom: string | null = null;
    betaTransfers.forEach((tr, idx) => {
      const isNewFrom = tr.from !== lastFrom;
      lastFrom = tr.from;

      const pCodeCell = idx === 0 ? betaSelectedPcode : "";
      const pNameCell = idx === 0 ? productName : "";
      
      const rawFrom = tr.from.toUpperCase().includes('CENTRAL') ? 'CW' : tr.from;
      const fromCell = isNewFrom ? rawFrom : "";

      tableHtml += `<tr>`;
      tableHtml += `<td style="border: 1px solid #000;">${pCodeCell}</td>`;
      tableHtml += `<td style="border: 1px solid #000;">${pNameCell}</td>`;
      tableHtml += `<td align="center" style="border: 1px solid #000; text-align: center;">${fromCell}</td>`;
      tableHtml += `<td style="border: 1px solid #000;">${tr.to}</td>`;
      tableHtml += `<td align="right" style="border: 1px solid #000; text-align: right;">${tr.qty}</td>`;
      tableHtml += `</tr>`;
    });

    tableHtml += `</tbody></table></body></html>`;

    const blob = new Blob(["\uFEFF" + tableHtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Stock_Routing_${betaSelectedPcode}.xls`;
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyEmailToClipboard = () => {
    const emailContent = document.getElementById('email-content-box');
    if (!emailContent) return;
    const range = document.createRange();
    range.selectNode(emailContent);
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
    try {
      document.execCommand('copy');
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 3000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
    window.getSelection()?.removeAllRanges();
  };

  const chartTextColor = isDarkMode ? '#94a3b8' : '#64748b';
  const chartGridColor = isDarkMode ? '#334155' : '#e2e8f0';
  const tooltipBgColor = isDarkMode ? '#1e293b' : '#ffffff';

  const handleNavClick = (tab: string) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  const { rows: printRows, shouldShowZone: printShowZone, maxLevel: printMaxLevel } = buildReportRows();

  return (
    <div className={isDarkMode ? "dark" : ""}>
      
      {/* --- EMAIL GENERATOR MODAL --- */}
      {showEmailModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm print:hidden">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col transform transition-all border border-slate-200 dark:border-slate-700 max-h-[90vh]">
            <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Mail className="text-purple-500" /> Auto-Generated Email
              </h2>
              <button onClick={() => setShowEmailModal(false)} className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"><X size={20} /></button>
            </div>

            <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <label className="text-sm font-bold text-slate-600 dark:text-slate-300">Units per Shipper Carton:</label>
                <input 
                  type="number" 
                  value={shipperSize} 
                  onChange={(e) => setShipperSize(Number(e.target.value) || 1)} 
                  className="w-24 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded p-1.5 outline-none focus:border-purple-500 font-bold text-center"
                />
              </div>
              <button onClick={copyEmailToClipboard} className={`px-4 py-2 rounded-lg font-bold transition-colors flex items-center gap-2 shadow-sm ${emailCopied ? 'bg-emerald-100 text-emerald-700 border border-emerald-300' : 'bg-purple-600 hover:bg-purple-700 text-white'}`}>
                {emailCopied ? <Check size={18} /> : <Copy size={18} />} {emailCopied ? 'Copied to Clipboard!' : 'Copy Email Body'}
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 bg-white select-all">
              <div id="email-content-box" style={{ fontFamily: 'Arial, sans-serif', color: '#000000', fontSize: '14px', lineHeight: '1.5' }}>
                <p>Dear {warehouseManager},<br/>Greetings and good health to you.</p>
                <p>Please implement the Distribution plan for <span style={{ color: '#dc2626', fontWeight: 'bold' }}>{getCol(salesData.find((r: any) => (getCol(r, 'Pcode') || getCol(r, 'Product Code')) === betaSelectedPcode) || {}, 'Product Name') || betaSelectedPcode} ({betaSelectedPcode})</span> at your earliest convenience.</p>
                
                <table border={1} cellPadding={4} cellSpacing={0} style={{ borderCollapse: 'collapse', marginTop: '15px', width: '100%', minWidth: '600px', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#ffff00', fontWeight: 'bold', textAlign: 'center' }}>
                      <th style={{ border: '1px solid #000', padding: '6px' }}>Product Code</th>
                      <th style={{ border: '1px solid #000', padding: '6px' }}>Product Name</th>
                      <th style={{ border: '1px solid #000', padding: '6px' }}>From</th>
                      <th style={{ border: '1px solid #000', padding: '6px' }}>To</th>
                      <th style={{ border: '1px solid #000', padding: '6px' }}>QTY</th>
                      <th style={{ border: '1px solid #000', padding: '6px' }}>Shipper Carton</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                       const productName = getCol(salesData.find((r: any) => (getCol(r, 'Pcode') || getCol(r, 'Product Code')) === betaSelectedPcode) || {}, 'Product Name') || betaSelectedPcode;
                       let lastFrom: string | null = null;
                       return betaTransfers.map((tr: any, idx: number) => {
                         const isNewFrom = tr.from !== lastFrom;
                         lastFrom = tr.from;
                         const pCodeCell = idx === 0 ? betaSelectedPcode : "";
                         const pNameCell = idx === 0 ? productName : "";
                         const rawFrom = tr.from.toUpperCase().includes('CENTRAL') ? 'CW' : tr.from;
                         const fromCell = isNewFrom ? rawFrom : "";
                         
                         let calculatedCartons: number | string = "";
                         const C = shipperSize; 
                         const Q = tr.qty;

                         if (tr.from.toUpperCase().includes('CENTRAL') || tr.isHub) {
                             if (Q < C * 0.70) {
                                 calculatedCartons = "";
                             } else {
                                 const nextMultiple = Math.ceil(Q / C) * C;
                                 if (nextMultiple - Q <= C * 0.10) {
                                     calculatedCartons = Math.ceil(Q / C);
                                 } else {
                                     calculatedCartons = Math.round(Q / C);
                                 }
                                 if (calculatedCartons === 0) calculatedCartons = "";
                             }
                         }

                         return (
                           <tr key={idx}>
                             <td align="center" style={{ border: '1px solid #000', padding: '6px', textAlign: 'center' }}>{pCodeCell}</td>
                             <td style={{ border: '1px solid #000', padding: '6px' }}>{pNameCell}</td>
                             <td align="center" style={{ border: '1px solid #000', padding: '6px', textAlign: 'center' }}>{fromCell}</td>
                             <td style={{ border: '1px solid #000', padding: '6px', fontWeight: 'bold' }}>{tr.to}</td>
                             <td align="center" style={{ border: '1px solid #000', padding: '6px', textAlign: 'center', color: '#dc2626', fontWeight: 'bold' }}>{tr.qty}</td>
                             <td align="center" style={{ border: '1px solid #000', padding: '6px', textAlign: 'center' }}>{calculatedCartons}</td>
                           </tr>
                         );
                       });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- PRINT MODAL --- */}
      {showPrintModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm print:hidden">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col transform transition-all border border-slate-200 dark:border-slate-700">
            
            <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <FileText className="text-blue-500" /> Report Configurator
              </h2>
              <button onClick={() => setShowPrintModal(false)} className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"><X size={20} /></button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[75vh]">
              
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl mb-6 border border-blue-100 dark:border-blue-800/50 shadow-sm">
                <h3 className="text-sm font-bold text-blue-800 dark:text-blue-300 mb-3 flex items-center gap-2">
                  <Filter size={16} /> Inherited Core Filters
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Division</label>
                    <select value={printFilters.division} onChange={(e) => handlePrintFilterChange('division', e.target.value)} className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-sm rounded-lg p-2 outline-none focus:border-blue-500 transition-colors">
                      {pPrintDivisions.map((div: any) => <option key={div} value={div}>{div === 'All' ? 'All Divisions' : div}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Team</label>
                    <select value={printFilters.team} onChange={(e) => handlePrintFilterChange('team', e.target.value)} className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-sm rounded-lg p-2 outline-none focus:border-blue-500 transition-colors">
                      {pPrintTeams.map((t: any) => <option key={t} value={t}>{t === 'All' ? 'All Teams' : t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Therapeutic Group</label>
                    <select value={printFilters.tg} onChange={(e) => handlePrintFilterChange('tg', e.target.value)} className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-sm rounded-lg p-2 outline-none focus:border-blue-500 transition-colors">
                      {pPrintTGs.map((tg: any) => <option key={tg} value={tg}>{tg === 'All' ? 'All Classes' : tg}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Brand</label>
                    <select value={printFilters.brand} onChange={(e) => handlePrintFilterChange('brand', e.target.value)} className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-sm rounded-lg p-2 outline-none focus:border-blue-500 transition-colors">
                      {pPrintBrands.map((b: any) => <option key={b} value={b}>{b === 'All' ? 'All Brands' : b}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">Product / SKU</label>
                    <select value={printFilters.pcode} onChange={(e) => handlePrintFilterChange('pcode', e.target.value)} className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-sm rounded-lg p-2.5 outline-none focus:border-blue-500 transition-colors shadow-sm font-medium">
                      <option value="All">All Products in Selection</option>
                      {pPrintPcodes.filter((p: any) => p !== 'All').map((p: any) => <option key={p.code} value={p.code}>{p.name} ({p.code})</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-2">
                  <Layers size={16} /> Hierarchy Drilldown
                </h3>
                
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1 text-blue-600 dark:text-blue-400">Report Depth (Detail Level)</label>
                  <select value={printFilters.reportLevel} onChange={(e) => handlePrintFilterChange('reportLevel', Number(e.target.value))} className="w-full bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-100 text-sm font-bold rounded-lg p-2.5 outline-none focus:border-blue-500">
                    <option value={1}>Level 1: RSE Only Summary</option>
                    <option value={2}>Level 2: Deep Dive (Up to ASE)</option>
                    <option value={3}>Level 3: Full Report (Up to MPE)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Select Zone</label>
                  <select value={printFilters.zone} onChange={(e) => handlePrintFilterChange('zone', e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-sm rounded-lg p-2.5 outline-none focus:border-blue-500">
                    {pPrintZones.map((z: any) => <option key={z} value={z}>{z === 'All' ? 'All Zones' : z}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Select RSE (Multi-Select)</label>
                  <div className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg p-2 max-h-40 overflow-y-auto">
                    {pPrintRses.length === 0 ? (
                      <span className="text-slate-400 text-sm p-2 italic">No RSEs found for this selection</span>
                    ) : (
                      <div className="space-y-1">
                        {pPrintRses.map((rse: any) => (
                          <label key={rse} className="flex items-center gap-2.5 p-1.5 hover:bg-white dark:hover:bg-slate-800 rounded cursor-pointer transition-colors">
                            <input 
                              type="checkbox" 
                              className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                              checked={printFilters.rses.includes(rse)}
                              onChange={(e) => {
                                if(e.target.checked) handlePrintFilterChange('rses', [...printFilters.rses, rse]);
                                else handlePrintFilterChange('rses', printFilters.rses.filter((r: string) => r !== rse));
                              }} 
                            />
                            <span className="text-sm text-slate-700 dark:text-slate-300">{rse}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1 italic">Leave all unchecked to include all available RSEs.</p>
                </div>

                <div className={`grid grid-cols-2 gap-4 transition-opacity ${printFilters.reportLevel < 2 ? 'opacity-30 pointer-events-none' : ''}`}>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Select ASE</label>
                    <select value={printFilters.ase} onChange={(e) => handlePrintFilterChange('ase', e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-sm rounded-lg p-2.5 outline-none focus:border-blue-500" disabled={printFilters.reportLevel < 2}>
                      {pPrintAses.map((a: any) => <option key={a} value={a}>{a === 'All' ? 'All ASEs' : a}</option>)}
                    </select>
                  </div>
                  <div className={`transition-opacity ${printFilters.reportLevel < 3 ? 'opacity-30 pointer-events-none' : ''}`}>
                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Select MPE</label>
                    <select value={printFilters.mpe} onChange={(e) => handlePrintFilterChange('mpe', e.target.value)} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-sm rounded-lg p-2.5 outline-none focus:border-blue-500" disabled={printFilters.reportLevel < 3}>
                      {pPrintMpes.map((m: any) => <option key={m} value={m}>{m === 'All' ? 'All MPEs' : m}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3">
              <button onClick={() => setShowPrintModal(false)} className="px-5 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">Cancel</button>
              <button onClick={handleExportExcel} className="px-5 py-2.5 rounded-xl font-bold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-400 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2 transition-colors">
                <Download size={18} /> Export Excel (.xls)
              </button>
              <button onClick={() => { setShowPrintModal(false); setTimeout(() => window.print(), 100); }} className="px-5 py-2.5 rounded-xl font-bold text-white bg-blue-600 hover:bg-blue-700 flex items-center gap-2 shadow-sm transition-colors">
                <Printer size={18} /> Print A4 PDF
              </button>
            </div>

          </div>
        </div>
      )}

      {/* --- A4 PDF PRINT REPORT BLOCK --- */}
      <div className="hidden print:block bg-white text-black w-full min-h-screen p-6 text-sm" style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}>
         <div className="text-center mb-6">
           <h1 className="text-2xl font-extrabold text-slate-900 uppercase tracking-wider">Nexus Analytical Engine</h1>
           <h2 className="text-xl font-bold text-slate-700 mt-1">Sales Force Performance Report ({sfMetric})</h2>
           <div className="flex justify-center flex-wrap gap-4 text-sm text-slate-600 mt-3 bg-slate-100 p-3 rounded-lg border border-slate-200">
             {printFilters.division !== 'All' && <p><strong>Div:</strong> {printFilters.division}</p>}
             {printFilters.tg !== 'All' && <p><strong>TG:</strong> {printFilters.tg}</p>}
             {printFilters.brand !== 'All' && <p><strong>Brand:</strong> {printFilters.brand}</p>}
             <p><strong>SKU:</strong> {printFilters.pcode === 'All' ? 'All Products' : printFilters.pcode}</p>
             {printFilters.zone !== 'All' && <p><strong>Zone:</strong> {printFilters.zone}</p>}
             <p><strong>Period:</strong> {dataPeriod}</p>
           </div>
         </div>

         <div className="grid grid-cols-4 gap-3 mb-6">
            <div className="border border-slate-300 p-3 rounded-lg flex flex-col justify-center">
              <span className="text-xs font-medium text-slate-600 mb-1">Total Target {sfMetric}</span>
              <h3 className="text-lg font-bold text-black truncate">{sfMetric === 'Value' ? formatCurrency(printForceHierarchy.grandTgtVal) : formatNumber(printForceHierarchy.grandTgtQty)}</h3>
            </div>
            <div className="border border-slate-300 p-3 rounded-lg flex flex-col justify-center">
              <span className="text-xs font-medium text-slate-600 mb-1">Total Sold {sfMetric}</span>
              <h3 className="text-lg font-bold text-black truncate">{sfMetric === 'Value' ? formatCurrency(printForceHierarchy.grandSldVal) : formatNumber(printForceHierarchy.grandSldQty)}</h3>
            </div>
            <div className="border border-slate-300 p-3 rounded-lg flex flex-col justify-center">
              <span className="text-xs font-medium text-slate-600 mb-1">Projected {sfMetric}</span>
              <h3 className="text-lg font-bold text-black truncate">{sfMetric === 'Value' ? formatCurrency(printForceHierarchy.grandPrjVal) : formatNumber(printForceHierarchy.grandPrjQty)}</h3>
            </div>
            <div className="border border-slate-300 p-3 rounded-lg flex flex-col justify-center bg-slate-50">
              <span className="text-xs font-medium text-slate-600 mb-1">Overall Achievement</span>
              <div className="flex items-center gap-3">
                 <h3 className="text-xl font-bold text-black">{calculateAchv(sfMetric === 'Value' ? printForceHierarchy.grandSldVal : printForceHierarchy.grandSldQty, sfMetric === 'Value' ? printForceHierarchy.grandTgtVal : printForceHierarchy.grandTgtQty)}</h3>
              </div>
            </div>
         </div>

         <table className="w-full text-left border-collapse text-[10px]">
            <thead>
              <tr className="bg-slate-800 text-white">
                {printShowZone && <th className="p-2 border border-slate-400 font-bold text-center align-middle w-24" style={{ verticalAlign: 'middle' }}>Zone</th>}
                {printMaxLevel >= 1 && <th className="p-2 border border-slate-400 font-bold text-center align-middle w-24" style={{ verticalAlign: 'middle' }}>RSE</th>}
                {printMaxLevel >= 2 && <th className="p-2 border border-slate-400 font-bold text-center align-middle w-24" style={{ verticalAlign: 'middle' }}>ASE</th>}
                {printMaxLevel >= 3 && <th className="p-2 border border-slate-400 font-bold text-center align-middle" style={{ verticalAlign: 'middle' }}>MPE</th>}
                <th className="p-2 border border-slate-400 font-bold text-center align-middle" style={{ verticalAlign: 'middle' }}>Target {sfMetric}</th>
                <th className="p-2 border border-slate-400 font-bold text-center align-middle" style={{ verticalAlign: 'middle' }}>Sold {sfMetric}</th>
                <th className="p-2 border border-slate-400 font-bold text-center align-middle" style={{ verticalAlign: 'middle' }}>Achv %</th>
                <th className="p-2 border border-slate-400 font-bold text-center align-middle" style={{ verticalAlign: 'middle' }}>Projected {sfMetric}</th>
                <th className="p-2 border border-slate-400 font-bold text-center align-middle" style={{ verticalAlign: 'middle' }}>Proj Achv %</th>
              </tr>
            </thead>
            <tbody className="text-black">
              {printRows.length === 0 ? (
                 <tr><td colSpan={printShowZone ? 5 + printMaxLevel : 4 + printMaxLevel} className="p-4 text-center border border-slate-300">No data found for this selection.</td></tr>
              ) : printRows.map((r, rIdx) => {
                 const tgt = sfMetric === 'Value' ? r.node.tgtVal : r.node.tgtQty;
                 const sld = sfMetric === 'Value' ? r.node.sldVal : r.node.sldQty;
                 const prj = sfMetric === 'Value' ? r.node.prjVal : r.node.prjQty;
                 
                 const achvPct = tgt > 0 ? (sld / tgt) : 0;
                 const prjPct = tgt > 0 ? (prj / tgt) : 0;
                 
                 const achvColorClass = tgt > 0 && achvPct < 1 ? 'text-red-600' : 'text-emerald-700';
                 const prjColorClass = tgt > 0 && prjPct < 1 ? 'text-red-600' : 'text-emerald-700';

                 let rowBg = "bg-white";
                 let rowText = "text-black";
                 if (r.type === 'total') {
                     if (r.level === 0) { rowBg = "bg-slate-300"; rowText = "text-black"; }
                     if (r.level === 1) { rowBg = "bg-yellow-200"; rowText = "text-yellow-900"; }
                     if (r.level === 2) { rowBg = "bg-yellow-100"; rowText = "text-yellow-900"; }
                 }

                 return (
                   <tr key={rIdx} className={`${rowBg} ${rowText} border-b border-slate-300 break-inside-avoid`}>
                     {r.cells.map((c: any, cIdx: number) => {
                         let cellBg = "";
                         if (c.type === 'name') {
                             if (c.level === 0) cellBg = "bg-slate-400 text-white";
                             if (c.level === 1) cellBg = "bg-blue-200 text-blue-900";
                             if (c.level === 2) cellBg = "bg-blue-100 text-blue-900";
                             if (c.level === 3) { cellBg = "bg-white text-black"; }
                         }

                         return (
                           <td key={cIdx} rowSpan={c.rowspan || 1} colSpan={c.colspan || 1} className={`p-1.5 border border-slate-400 font-bold text-center align-middle ${cellBg}`} style={{ verticalAlign: 'middle', textAlign: 'center' }}>
                             {c.text}
                           </td>
                         );
                     })}
                     <td className="p-1.5 border border-slate-400 text-center align-middle font-semibold" style={{ verticalAlign: 'middle', textAlign: 'center' }}>{sfMetric === 'Value' ? formatCurrency(tgt) : formatNumber(tgt)}</td>
                     <td className="p-1.5 border border-slate-400 text-center align-middle font-extrabold" style={{ verticalAlign: 'middle', textAlign: 'center' }}>{sfMetric === 'Value' ? formatCurrency(sld) : formatNumber(sld)}</td>
                     <td className={`p-1.5 border border-slate-400 text-center align-middle font-bold ${achvColorClass}`} style={{ verticalAlign: 'middle', textAlign: 'center' }}>{calculateAchv(sld, tgt)}</td>
                     <td className="p-1.5 border border-slate-400 text-center align-middle font-semibold" style={{ verticalAlign: 'middle', textAlign: 'center' }}>{sfMetric === 'Value' ? formatCurrency(prj) : formatNumber(prj)}</td>
                     <td className={`p-1.5 border border-slate-400 text-center align-middle font-bold ${prjColorClass}`} style={{ verticalAlign: 'middle', textAlign: 'center' }}>{tgt > 0 ? (prjPct * 100).toFixed(1) + '%' : 'N/A'}</td>
                   </tr>
                 )
              })}
            </tbody>
         </table>
      </div>

      {/* --- MAIN APPLICATION UI --- */}
      <div className="flex h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans overflow-hidden transition-colors duration-200 print:hidden">
        
        {/* MODAL OVERLAY - DEPOT STOCK VIEWER */}
        {selectedSkuForModal && (() => {
          const { inTransit, depots, actualTotalStock } = getDepotData(selectedSkuForModal.code);
          return (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={() => setSelectedSkuForModal(null)}>
              <div className="bg-white dark:bg-slate-800 w-full max-w-6xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] transform transition-all" onClick={e => e.stopPropagation()}>
                <div className="p-5 md:p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-start bg-slate-50 dark:bg-slate-900/50">
                  <div className="pr-4">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-mono bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400 px-2 py-1 rounded border border-blue-200 dark:border-blue-800 font-bold text-sm">{selectedSkuForModal.code}</span>
                      <h2 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white leading-tight">{selectedSkuForModal.name}</h2>
                    </div>
                    <div className="flex flex-wrap gap-3 md:gap-6 mt-3">
                      <p className="text-slate-600 dark:text-slate-300 text-sm flex items-center gap-1.5"><Package size={16} className="text-blue-500" /> Total Stock: <strong className="text-slate-800 dark:text-white text-base">{formatNumber(actualTotalStock)}</strong></p>
                      <p className="text-slate-600 dark:text-slate-300 text-sm flex items-center gap-1.5"><Activity size={16} className="text-emerald-500" /> Target (Qty): <strong className="text-slate-800 dark:text-white text-base">{formatNumber(selectedSkuForModal.targetQty)}</strong></p>
                      <p className="text-slate-600 dark:text-slate-300 text-sm flex items-center gap-1.5"><AlertCircle size={16} className={selectedSkuForModal.targetQty > actualTotalStock ? "text-rose-500" : "text-slate-400"} /> National Deficit: <strong className={selectedSkuForModal.targetQty > actualTotalStock ? "text-rose-600 dark:text-rose-400 text-base" : "text-slate-800 dark:text-white text-base"}>{formatNumber(Math.max(0, selectedSkuForModal.targetQty - actualTotalStock))}</strong></p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedSkuForModal(null)} className="p-2 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"><X size={24} /></button>
                </div>

                <div className="p-5 md:p-6 overflow-y-auto flex-1 bg-slate-50/30 dark:bg-slate-900/20">
                  {inTransit > 0 && (
                    <div className="mb-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl p-4 flex items-center gap-4">
                      <div className="bg-amber-100 dark:bg-amber-900/50 p-3 rounded-full text-amber-600 dark:text-amber-400 shrink-0"><Truck size={24} /></div>
                      <div>
                        <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Currently In Transit</p>
                        <p className="text-2xl font-bold text-amber-900 dark:text-amber-100">{formatNumber(inTransit)} <span className="text-base font-normal opacity-70">units</span></p>
                      </div>
                    </div>
                  )}
                  <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2"><MapPin size={16} /> Regional Depot Insights</h3>
                  {depots.length > 0 ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4">
                      {depots.map((depot: any) => depot.isHub ? (
                        <div key={depot.name} className="border p-3 md:p-4 rounded-xl shadow-sm flex flex-col justify-center transition-colors group bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700">
                          <span className="text-xs md:text-sm font-bold text-slate-700 dark:text-slate-300 truncate mb-0.5" title={depot.name}>{depot.name}</span>
                          <span className="text-[10px] text-blue-500/80 dark:text-blue-400/80 uppercase tracking-wider mb-3 font-semibold">Central Hub</span>
                          <div className="mt-auto">
                            <p className="text-[10px] text-slate-400 uppercase tracking-wider">Stock</p>
                            <p className={`text-2xl md:text-3xl font-bold ${depot.stock === 0 ? 'text-rose-400 dark:text-rose-500/70' : 'text-slate-800 dark:text-white'}`}>{formatNumber(depot.stock)}</p>
                          </div>
                        </div>
                      ) : (
                        <div key={depot.name} className={`border p-3 md:p-4 rounded-xl shadow-sm flex flex-col justify-between transition-colors group ${depot.stock === 0 && depot.target === 0 && depot.sold === 0 ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 opacity-60' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700'}`}>
                          <span className={`text-xs md:text-sm font-semibold truncate transition-colors mb-2 ${depot.stock === 0 && depot.target === 0 && depot.sold === 0 ? 'text-slate-400 dark:text-slate-500' : 'text-slate-600 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400'}`} title={depot.name}>{depot.name}</span>
                          <div className="grid grid-cols-3 gap-1 border-b border-slate-100 dark:border-slate-700 pb-2 mb-2">
                            <div><p className="text-[9px] sm:text-[10px] text-slate-400 uppercase tracking-wider">Stock</p><p className={`text-sm md:text-base font-bold ${depot.stock === 0 ? 'text-rose-400 dark:text-rose-500/70' : 'text-slate-800 dark:text-white'}`}>{formatNumber(depot.stock)}</p></div>
                            <div><p className="text-[9px] sm:text-[10px] text-slate-400 uppercase tracking-wider">Sold</p><p className="text-sm md:text-base font-bold text-slate-800 dark:text-white">{formatNumber(depot.sold)}</p></div>
                            <div><p className="text-[9px] sm:text-[10px] text-slate-400 uppercase tracking-wider" title="Days Coverage based on daily sales rate">Days Cov.</p><p className={`text-sm md:text-base ${getCoverageColor(depot.daysCoverage)}`} title={depot.daysCoverage !== '\u221e' ? `Stock covers ${depot.daysCoverage} days` : 'Infinite coverage (No sales)'}>{depot.daysCoverage}</p></div>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1" title="Depot Target"><Target size={12} className="text-blue-400" /><strong className="text-slate-700 dark:text-slate-200">{formatNumber(depot.target)}</strong></span>
                              <span className={depot.deficit > 0 ? 'text-rose-600 dark:text-rose-400 font-bold bg-rose-50 dark:bg-rose-900/30 px-1.5 py-0.5 rounded' : 'text-slate-400 font-medium'} title="Calculated Deficit: Target - (Stock + Sold)">T. Def: {formatNumber(depot.deficit)}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs pt-1.5 border-t border-slate-100 dark:border-slate-700">
                              <span className="text-indigo-500 dark:text-indigo-400 flex items-center gap-1" title="Projected Month-End Sales"><TrendingUp size={12} /><strong className="text-indigo-700 dark:text-indigo-300">{formatNumber(depot.projSales)}</strong></span>
                              <span className={depot.projNeed > 0 ? 'text-amber-600 dark:text-amber-400 font-bold bg-amber-50 dark:bg-amber-900/30 px-1.5 py-0.5 rounded' : 'text-emerald-500 dark:text-emerald-400 font-medium'} title="Extra Stock Needed for Projection: Proj Sales - (Stock + Sold)">Need: {formatNumber(depot.projNeed)}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                      <Package size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                      <p className="text-slate-500 dark:text-slate-400 font-medium">No depot data recorded for this SKU.</p>
                      {stockData.length === 0 && <p className="text-sm text-blue-500 mt-2">Upload the "Nation Wide Stock.csv" to see live depot data.</p>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {isMobileMenuOpen && <div className="fixed inset-0 bg-slate-900/60 z-40 md:hidden backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />}

        {/* SIDEBAR */}
        <div className={`fixed inset-y-0 left-0 z-50 w-72 md:w-64 bg-slate-900 dark:bg-slate-950 text-slate-300 flex flex-col shrink-0 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`}>
          <div className="p-6 text-white font-bold text-xl tracking-wider border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2 cursor-pointer select-none" onClick={handleLogoClick} title="NEXUS Analytical Engine">
              <Activity className="text-blue-500" /> NEXUS
            </div>
            <button className="md:hidden text-slate-400 hover:text-white" onClick={() => setIsMobileMenuOpen(false)}><X size={24} /></button>
          </div>
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            <button onClick={() => handleNavClick('dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 hover:text-white'}`}><LayoutDashboard size={20} /> Executive Dashboard</button>
            <button onClick={() => handleNavClick('sales-force')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'sales-force' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 hover:text-white'}`}><Users size={20} /> Sales Force Trend</button>
            <button onClick={() => handleNavClick('therapeutic-segments')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'therapeutic-segments' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 hover:text-white'}`}><Layers size={20} /> Therapeutic Segments</button>
            <button onClick={() => handleNavClick('upload')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'upload' ? 'bg-amber-600 text-white' : 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20'}`}><UploadCloud size={20} /> Batch Ingestion</button>
            
            {isBetaEnabled && (
              <div className="pt-2 mt-2">
                <button onClick={() => handleNavClick('beta')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'beta' ? 'bg-purple-600 text-white' : 'text-purple-400 hover:bg-slate-800 hover:text-purple-300 border border-purple-500/30'}`}>
                  <FlaskConical size={20} /> NEXUS Beta
                </button>
              </div>
            )}

            {isDevMode && (
              <div className="pt-4 mt-4 border-t border-slate-800">
                <button onClick={() => handleNavClick('developer')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'developer' ? 'bg-slate-700 text-white border border-slate-600' : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'}`}>
                  <Settings size={20} /> Developer Settings
                </button>
              </div>
            )}
          </nav>
        </div>

        {/* MAIN CONTENT */}
        <div className="flex-1 flex flex-col min-w-0 w-full relative">
          
          {/* HEADER */}
          <header className="bg-white dark:bg-slate-800 px-4 md:px-8 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center sticky top-0 z-10 transition-colors">
            <div className="flex items-center gap-3 min-w-0 flex-wrap">
              <button className="md:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0" onClick={() => setIsMobileMenuOpen(true)}><Menu size={24} /></button>
              <h1 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white capitalize truncate hidden lg:block mr-2">{activeTab.replace('-', ' ')}</h1>
              
              <div className="flex flex-wrap items-center gap-2 bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                <Calendar size={16} className="text-blue-500 shrink-0" />
                <input type="text" value={dataPeriod} onChange={(e) => setDataPeriod(e.target.value)} className="bg-transparent border-none outline-none text-sm font-semibold text-slate-700 dark:text-slate-300 w-32 md:w-36 placeholder-slate-400" placeholder="e.g. May 1 - May 11" title="Edit Data Period label" />
                <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1 hidden sm:block"></div>
                <div className="flex items-center gap-1.5" title="Days Passed vs Total Days in Month for Trend Calc">
                  <Clock size={16} className="text-emerald-500 shrink-0 ml-2 sm:ml-0" />
                  <input type="number" value={daysPassed} onChange={(e) => setDaysPassed(Number(e.target.value) || 0)} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-1 outline-none text-xs font-semibold text-slate-700 dark:text-slate-300 w-10 text-center focus:border-blue-500" />
                  <span className="text-xs font-bold text-slate-400">/</span>
                  <input type="number" value={totalDays} onChange={(e) => setTotalDays(Number(e.target.value) || 0)} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-1 outline-none text-xs font-semibold text-slate-700 dark:text-slate-300 w-10 text-center focus:border-blue-500" />
                  <span className="text-xs font-medium text-slate-500 ml-1 hidden md:block">Days</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-2 md:gap-4 shrink-0 ml-2">
              {activeTab === 'sales-force' ? (
                 <div className="hidden lg:flex gap-3 items-center">
                   
                   <div className="flex bg-slate-100 dark:bg-slate-900 rounded-lg p-1 border border-slate-200 dark:border-slate-700 shadow-inner">
                     <button onClick={() => setSfMetric('Value')} className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${sfMetric === 'Value' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>Value (\u09F3)</button>
                     <button onClick={() => setSfMetric('Qty')} className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${sfMetric === 'Qty' ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>Qty (U)</button>
                   </div>

                   <div className="w-px h-5 bg-slate-300 dark:bg-slate-700"></div>
                   
                   <select value={sfTG} onChange={(e) => { setSfTG(e.target.value); setSfBrand('All'); setSfPcode('All'); }} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-xs rounded-lg p-2 outline-none cursor-pointer max-w-[140px] truncate" title="Filter by Therapeutic Group">
                     {sfTGs.map((tg: any) => <option key={tg} value={tg}>{tg === 'All' ? 'All Classes' : tg}</option>)}
                   </select>

                   <select value={sfBrand} onChange={(e) => { setSfBrand(e.target.value); setSfPcode('All'); }} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-xs rounded-lg p-2 outline-none cursor-pointer max-w-[140px] truncate" title="Filter by Brand">
                     <option value="All">All Brands</option>
                     {sfBrandsList.filter((b: any) => b !== 'All').map((b: any) => <option key={b} value={b}>{b}</option>)}
                   </select>

                   <select value={sfPcode} onChange={(e) => setSfPcode(e.target.value)} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-xs rounded-lg p-2 outline-none cursor-pointer max-w-[140px] truncate" title="Filter by Product / SKU">
                     <option value="All">All Products</option>
                     {sfPcodesList.filter((p: any) => p !== 'All').map((p: any) => <option key={p.code} value={p.code}>{p.name} ({p.code})</option>)}
                   </select>

                   <select value={sfDivision} onChange={(e) => { setSfDivision(e.target.value); setSfTeam('All'); }} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-xs rounded-lg p-2 outline-none cursor-pointer max-w-[100px] truncate" title="Filter by Division">
                     {sfDivisions.map((div: any) => <option key={div} value={div}>{div === 'All' ? 'All Divs' : div}</option>)}
                   </select>

                   <select value={sfTeam} onChange={(e) => setSfTeam(e.target.value)} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-xs rounded-lg p-2 outline-none cursor-pointer max-w-[100px] truncate" title="Filter by Team">
                     {sfTeams.map((team: any) => <option key={team} value={team}>{team === 'All' ? 'All Teams' : team}</option>)}
                   </select>
                 </div>
              ) : activeTab === 'developer' || activeTab === 'beta' ? null : (
                <select value={selectedTG} onChange={(e) => setSelectedTG(e.target.value)} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-xs md:text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 md:p-2.5 font-medium outline-none cursor-pointer max-w-[90px] sm:max-w-none">
                  {uniqueTGs.map((tg: any) => (<option key={tg} value={tg} className="truncate">{tg === 'All' ? 'All Classes' : tg}</option>))}
                </select>
              )}
              
              <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0">
                {isDarkMode ? <Sun size={20} className="text-amber-400"/> : <Moon size={20} className="text-slate-500 dark:text-slate-400"/>}
              </button>
            </div>
          </header>

          {/* MOBILE FILTERS FOR SALES FORCE */}
          {activeTab === 'sales-force' && (
            <div className="lg:hidden bg-white dark:bg-slate-800 px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex flex-col gap-2">
              <div className="flex bg-slate-100 dark:bg-slate-900 rounded-lg p-1 border border-slate-200 dark:border-slate-700 self-start">
                 <button onClick={() => setSfMetric('Value')} className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${sfMetric === 'Value' ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>Value</button>
                 <button onClick={() => setSfMetric('Qty')} className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${sfMetric === 'Qty' ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>Qty</button>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
               <select value={sfTG} onChange={(e) => { setSfTG(e.target.value); setSfBrand('All'); setSfPcode('All'); }} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-xs rounded-lg p-2 outline-none whitespace-nowrap min-w-max">
                 {sfTGs.map((tg: any) => <option key={tg} value={tg}>{tg === 'All' ? 'All Classes' : tg}</option>)}
               </select>
               <select value={sfBrand} onChange={(e) => { setSfBrand(e.target.value); setSfPcode('All'); }} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-xs rounded-lg p-2 outline-none whitespace-nowrap min-w-max">
                 <option value="All">All Brands</option>
                 {sfBrandsList.filter((b: any) => b !== 'All').map((b: any) => <option key={b} value={b}>{b}</option>)}
               </select>
               <select value={sfPcode} onChange={(e) => setSfPcode(e.target.value)} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-xs rounded-lg p-2 outline-none whitespace-nowrap min-w-[120px]">
                 <option value="All">All Products</option>
                 {sfPcodesList.filter((p: any) => p !== 'All').map((p: any) => <option key={p.code} value={p.code}>{p.code}</option>)}
               </select>
               <select value={sfDivision} onChange={(e) => { setSfDivision(e.target.value); setSfTeam('All'); }} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-xs rounded-lg p-2 outline-none whitespace-nowrap min-w-max">
                 {sfDivisions.map((div: any) => <option key={div} value={div}>{div === 'All' ? 'All Divisions' : div}</option>)}
               </select>
               <select value={sfTeam} onChange={(e) => setSfTeam(e.target.value)} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-xs rounded-lg p-2 outline-none whitespace-nowrap min-w-max">
                 {sfTeams.map((team: any) => <option key={team} value={team}>{team === 'All' ? 'All Teams' : team}</option>)}
               </select>
              </div>
            </div>
          )}

          {isUsingDemoData && activeTab !== 'developer' && activeTab !== 'beta' && (
            <div className="bg-amber-100 dark:bg-amber-900/30 border-b border-amber-200 dark:border-amber-800/50 px-4 md:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 dark:text-amber-200">
              <div className="flex items-start sm:items-center gap-2">
                <Info size={18} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
                <p className="text-xs md:text-sm font-medium"><strong>Demo Mode Active:</strong> You are viewing sample data. Upload your 4 CSV files to see live data.</p>
              </div>
              <button onClick={() => handleNavClick('upload')} className="text-xs md:text-sm bg-amber-500 hover:bg-amber-600 text-white px-4 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap self-start sm:self-auto shrink-0">Batch Upload Data</button>
            </div>
          )}

          <main className="flex-1 p-4 md:p-8 overflow-y-auto">
            
            {/* --- DASHBOARD TAB --- */}
            {activeTab === 'dashboard' && (
              <div className="space-y-6 max-w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                  <div className="bg-white dark:bg-slate-800 p-5 md:p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4 transition-colors">
                    <div className="bg-blue-100 dark:bg-blue-900/40 p-4 rounded-xl text-blue-600 dark:text-blue-400 shrink-0"><TrendingUp size={24} /></div>
                    <div className="min-w-0">
                      <p className="text-xs md:text-sm font-medium text-slate-500 dark:text-slate-400 truncate">Total Sales Value ({dataPeriod})</p>
                      <h3 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white truncate">{formatCurrency(kpis.totalSales)}</h3>
                      <p className="text-xs md:text-sm font-medium text-emerald-600 dark:text-emerald-400 mt-1 truncate">Proj. Trend: {formatCurrency(calculateTrend(kpis.totalSales))}</p>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 md:p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4 transition-colors">
                    <div className="bg-emerald-100 dark:bg-emerald-900/40 p-4 rounded-xl text-emerald-600 dark:text-emerald-400 shrink-0"><Activity size={24} /></div>
                    <div className="min-w-0 w-full">
                      <p className="text-xs md:text-sm font-medium text-slate-500 dark:text-slate-400 truncate">Est. Target Value</p>
                      <h3 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white truncate">{formatCurrency(kpis.totalTarget)}</h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <span className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded border ${getAchvBadgeClass(kpis.totalSales, kpis.totalTarget, false)}`} title="Current Achievement">{calculateAchv(kpis.totalSales, kpis.totalTarget)} Achv</span>
                        <span className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded border ${getAchvBadgeClass(kpis.totalSales, kpis.totalTarget, true)}`} title="Trend Achievement">{calculateTrendAchv(kpis.totalSales, kpis.totalTarget)} Trend</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 md:p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-4 transition-colors sm:col-span-2 lg:col-span-1">
                    <div className="bg-amber-100 dark:bg-amber-900/40 p-4 rounded-xl text-amber-600 dark:text-amber-400 shrink-0"><Box size={24} /></div>
                    <div className="min-w-0">
                      <p className="text-xs md:text-sm font-medium text-slate-500 dark:text-slate-400 truncate">Est. Stock Value</p>
                      <h3 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white truncate">{formatCurrency(kpis.totalStockValue)}</h3>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                  <div className="bg-slate-800 dark:bg-slate-950 p-5 md:p-6 rounded-2xl shadow-sm flex items-center gap-4 text-white border border-transparent dark:border-slate-800">
                    <div className="bg-slate-700 dark:bg-slate-800 p-4 rounded-xl text-blue-400 shrink-0"><Dna size={24} /></div>
                    <div className="min-w-0">
                      <p className="text-xs md:text-sm font-medium text-slate-400 truncate">Therapeutic Classes</p>
                      <h3 className="text-2xl md:text-3xl font-bold">{kpis.uniqueTGs}</h3>
                    </div>
                  </div>
                  <div className="bg-slate-800 dark:bg-slate-950 p-5 md:p-6 rounded-2xl shadow-sm flex items-center gap-4 text-white border border-transparent dark:border-slate-800">
                    <div className="bg-slate-700 dark:bg-slate-800 p-4 rounded-xl text-emerald-400 shrink-0"><QrCode size={24} /></div>
                    <div className="min-w-0">
                      <p className="text-xs md:text-sm font-medium text-slate-400 truncate">Active SKUs</p>
                      <h3 className="text-2xl md:text-3xl font-bold">{kpis.uniqueSKUs}</h3>
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 md:p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors w-full overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 md:mb-6">
                    <h3 className="text-base md:text-lg font-bold text-slate-800 dark:text-white">Top 10 Product Brands</h3>
                    <span className="text-sm font-medium text-slate-500 bg-slate-100 dark:bg-slate-700/50 px-2.5 py-1 rounded-md w-max mt-2 sm:mt-0">Revenue: {dataPeriod}</span>
                  </div>
                  <div className="h-64 md:h-80 w-full min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={topBrands} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridColor} />
                        <XAxis dataKey="name" tick={{fontSize: 12, fill: chartTextColor, fontWeight: 500}} tickLine={false} axisLine={false} interval={0} angle={-45} textAnchor="end" height={60} />
                        <YAxis tickFormatter={formatAxisCurrency} tick={{fontSize: 12, fill: chartTextColor}} tickLine={false} axisLine={false} width={80} />
                        <RechartsTooltip formatter={(value: any) => [formatCurrency(value), 'Revenue']} cursor={{fill: isDarkMode ? '#334155' : '#f8fafc'}} contentStyle={{backgroundColor: tooltipBgColor, color: isDarkMode ? '#f8fafc' : '#0f172a', borderRadius: '8px', border: `1px solid ${chartGridColor}`}} />
                        <Bar dataKey="sales" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={60} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6 w-full">
                  <div className="bg-white dark:bg-slate-800 p-5 md:p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors overflow-hidden">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 md:mb-6">
                      <h3 className="text-base md:text-lg font-bold text-slate-800 dark:text-white">Top 10 SKUs</h3>
                      <span className="text-sm font-medium text-slate-500 bg-slate-100 dark:bg-slate-700/50 px-2.5 py-1 rounded-md w-max mt-2 sm:mt-0">Revenue: {dataPeriod}</span>
                    </div>
                    <div className="h-64 md:h-80 w-full min-w-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={topSkus} layout="vertical" margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={chartGridColor} />
                          <XAxis type="number" tickFormatter={formatAxisCurrency} stroke={chartGridColor} tick={{fontSize: 12, fill: chartTextColor}} />
                          <YAxis dataKey="name" type="category" width={50} fontWeight="bold" stroke={chartGridColor} tick={{fontSize: 12, fill: chartTextColor}} />
                          <RechartsTooltip formatter={(value: any, _name: any, props: any) => [formatCurrency(value), props.payload.fullName]} cursor={{fill: isDarkMode ? '#334155' : '#f1f5f9'}} contentStyle={{backgroundColor: tooltipBgColor, color: isDarkMode ? '#f8fafc' : '#0f172a', borderRadius: '8px', border: `1px solid ${chartGridColor}`}} />
                          <Bar dataKey="sales" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-800 p-5 md:p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 transition-colors overflow-hidden">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 md:mb-6">
                      <h3 className="text-base md:text-lg font-bold text-slate-800 dark:text-white">Revenue by Therapeutic Group</h3>
                      <span className="text-sm font-medium text-slate-500 bg-slate-100 dark:bg-slate-700/50 px-2.5 py-1 rounded-md w-max mt-2 sm:mt-0">Period: {dataPeriod}</span>
                    </div>
                    <div className="h-64 md:h-80 w-full min-w-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={tgAnalytics} cx="50%" cy="50%" innerRadius="55%" outerRadius="80%" paddingAngle={5} dataKey="value">
                            {tgAnalytics.map((_entry: any, index: number) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                          </Pie>
                          <RechartsTooltip formatter={(value: any) => formatCurrency(value)} contentStyle={{backgroundColor: tooltipBgColor, color: isDarkMode ? '#f8fafc' : '#0f172a', borderRadius: '8px', border: `1px solid ${chartGridColor}`}} />
                          <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px', color: chartTextColor }}/>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* --- SALES FORCE TREND TAB --- */}
            {activeTab === 'sales-force' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col justify-center">
                    <span className="text-xs md:text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1"><Target size={14}/> Total Target {sfMetric}</span>
                    <h3 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white truncate">
                      {sfMetric === 'Value' ? formatCurrency(salesForceHierarchy.grandTgtVal) : formatNumber(salesForceHierarchy.grandTgtQty)}
                    </h3>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col justify-center">
                    <span className="text-xs md:text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1"><TrendingUp size={14} className="text-emerald-500"/> Total Sold {sfMetric}</span>
                    <h3 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white truncate">
                      {sfMetric === 'Value' ? formatCurrency(salesForceHierarchy.grandSldVal) : formatNumber(salesForceHierarchy.grandSldQty)}
                    </h3>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col justify-center">
                    <span className="text-xs md:text-sm font-medium text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1"><Activity size={14} className="text-indigo-500"/> Projected {sfMetric}</span>
                    <h3 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-white truncate">
                      {sfMetric === 'Value' ? formatCurrency(salesForceHierarchy.grandPrjVal) : formatNumber(salesForceHierarchy.grandPrjQty)}
                    </h3>
                  </div>
                  <div className="bg-slate-800 dark:bg-slate-950 p-5 rounded-2xl shadow-sm border border-transparent dark:border-slate-800 flex flex-col justify-center text-white">
                    <span className="text-xs md:text-sm font-medium text-slate-400 mb-1 flex items-center gap-1"><CheckCircle size={14} className="text-emerald-400"/> Overall Achievement</span>
                    <div className="flex items-center gap-3">
                       <h3 className="text-2xl md:text-3xl font-bold">
                         {calculateAchv(sfMetric === 'Value' ? salesForceHierarchy.grandSldVal : salesForceHierarchy.grandSldQty, sfMetric === 'Value' ? salesForceHierarchy.grandTgtVal : salesForceHierarchy.grandTgtQty)}
                       </h3>
                       <span className="text-xs bg-slate-700 px-2 py-1 rounded border border-slate-600 text-slate-300">
                         Proj: {calculateTrendAchv(sfMetric === 'Value' ? salesForceHierarchy.grandSldVal : salesForceHierarchy.grandSldQty, sfMetric === 'Value' ? salesForceHierarchy.grandTgtVal : salesForceHierarchy.grandTgtQty)}
                       </span>
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors w-full">
                  <div className="flex flex-wrap justify-between items-center p-4 border-b border-slate-100 dark:border-slate-700 gap-3 bg-slate-50 dark:bg-slate-900/50">
                    <div className="flex items-center gap-2">
                      <button onClick={handleExpandAll} className="px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-sm font-medium transition-colors text-slate-700 dark:text-slate-300 shadow-sm">Expand All</button>
                      <button onClick={() => setExpandedNodes({})} className="px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-sm font-medium transition-colors text-slate-700 dark:text-slate-300 shadow-sm">Collapse All</button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => {
                        setPrintFilters({ division: sfDivision, team: sfTeam, tg: sfTG, brand: sfBrand, pcode: sfPcode, zone: 'All', rses: [], ase: 'All', mpe: 'All', reportLevel: 3 });
                        setShowPrintModal(true);
                      }} className="px-4 py-1.5 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-400 dark:hover:bg-indigo-900/60 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 border border-indigo-200 dark:border-indigo-800">
                        <Filter size={16}/> Filter & Export Report
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse whitespace-nowrap min-w-[1000px]">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base w-1/3">Sales Force Hierarchy (Zone → RSE → ASE → MPE)</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base text-right">Target {sfMetric}</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base text-right">Sold {sfMetric}</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base text-center">Achv %</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base text-right">Projected {sfMetric}</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base text-center">Proj Achv %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {!salesForceHierarchy?.tree || salesForceHierarchy.tree.length === 0 ? (
                           <tr>
                             <td colSpan={6} className="p-8 text-center text-slate-500 dark:text-slate-400">No sales force data found for these filters.</td>
                           </tr>
                        ) : salesForceHierarchy.tree.map((zone: any) => {
                          const isZoneExpanded = expandedNodes[zone.id];
                          const zTgt = sfMetric === 'Value' ? zone.tgtVal : zone.tgtQty;
                          const zSld = sfMetric === 'Value' ? zone.sldVal : zone.sldQty;
                          const zPrj = sfMetric === 'Value' ? zone.prjVal : zone.prjQty;
                          
                          return (
                            <React.Fragment key={zone.id}>
                              <tr onClick={() => toggleNode(zone.id)} className="bg-slate-800 dark:bg-slate-950 text-white cursor-pointer hover:bg-slate-700 dark:hover:bg-slate-900 transition-colors select-none">
                                <td className="px-3 md:px-4 py-3 font-bold uppercase tracking-wider text-xs md:text-sm flex items-center gap-2">
                                  {isZoneExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                                  <MapPin size={16} className="text-blue-400" />
                                  Zone: {zone.name}
                                </td>
                                <td className="px-3 md:px-4 py-3 text-right">{sfMetric === 'Value' ? formatCurrency(zTgt) : formatNumber(zTgt)}</td>
                                <td className="px-3 md:px-4 py-3 text-right text-emerald-400">{sfMetric === 'Value' ? formatCurrency(zSld) : formatNumber(zSld)}</td>
                                <td className="px-3 md:px-4 py-3 text-center"><span className={`px-2 py-1 inline-block min-w-[60px] rounded text-xs font-bold border ${getAchvBadgeClass(zSld, zTgt, false)}`}>{calculateAchv(zSld, zTgt)}</span></td>
                                <td className="px-3 md:px-4 py-3 text-right text-indigo-400">{sfMetric === 'Value' ? formatCurrency(zPrj) : formatNumber(zPrj)}</td>
                                <td className="px-3 md:px-4 py-3 text-center"><span className={`px-2 py-1 inline-block min-w-[60px] rounded text-xs font-bold border ${getAchvBadgeClass(zPrj, zTgt, true, zPrj)}`}>{calculateTrendAchv(zSld, zTgt)}</span></td>
                              </tr>
                              
                              {isZoneExpanded && zone.children && zone.children.map((rse: any) => {
                                const isRseExpanded = expandedNodes[rse.id];
                                const rTgt = sfMetric === 'Value' ? rse.tgtVal : rse.tgtQty;
                                const rSld = sfMetric === 'Value' ? rse.sldVal : rse.sldQty;
                                const rPrj = sfMetric === 'Value' ? rse.prjVal : rse.prjQty;

                                return (
                                  <React.Fragment key={rse.id}>
                                    <tr onClick={() => toggleNode(rse.id)} className="bg-blue-50/50 dark:bg-blue-900/20 border-b border-blue-100 dark:border-blue-800/50 cursor-pointer hover:bg-blue-100/50 dark:hover:bg-blue-900/40 transition-colors select-none">
                                      <td className="px-3 md:px-4 py-2.5 font-bold text-slate-700 dark:text-slate-200 text-sm flex items-center gap-2 pl-8 md:pl-10">
                                        {isRseExpanded ? <ChevronDown size={16} className="text-blue-500" /> : <ChevronRight size={16} className="text-blue-500" />}
                                        <Users size={16} className="text-blue-500" />
                                        RSE: <span className="text-blue-900 dark:text-blue-100">{rse.name}</span>
                                      </td>
                                      <td className="px-3 md:px-4 py-2.5 text-right font-medium text-slate-600 dark:text-slate-400">{sfMetric === 'Value' ? formatCurrency(rTgt) : formatNumber(rTgt)}</td>
                                      <td className="px-3 md:px-4 py-2.5 text-right font-bold text-slate-800 dark:text-white">{sfMetric === 'Value' ? formatCurrency(rSld) : formatNumber(rSld)}</td>
                                      <td className="px-3 md:px-4 py-2.5 text-center"><span className={`px-2 py-1 inline-block min-w-[60px] rounded text-xs font-bold border ${getAchvBadgeClass(rSld, rTgt, false)}`}>{calculateAchv(rSld, rTgt)}</span></td>
                                      <td className="px-3 md:px-4 py-2.5 text-right font-medium text-indigo-600 dark:text-indigo-400">{sfMetric === 'Value' ? formatCurrency(rPrj) : formatNumber(rPrj)}</td>
                                      <td className="px-3 md:px-4 py-2.5 text-center"><span className={`px-2 py-1 inline-block min-w-[60px] rounded text-xs font-bold border ${getAchvBadgeClass(rPrj, rTgt, true, rPrj)}`}>{calculateTrendAchv(rSld, rTgt)}</span></td>
                                    </tr>

                                    {isRseExpanded && rse.children && rse.children.map((ase: any) => {
                                      const isAseExpanded = expandedNodes[ase.id];
                                      const aTgt = sfMetric === 'Value' ? ase.tgtVal : ase.tgtQty;
                                      const aSld = sfMetric === 'Value' ? ase.sldVal : ase.sldQty;
                                      const aPrj = sfMetric === 'Value' ? ase.prjVal : ase.prjQty;

                                      return (
                                        <React.Fragment key={ase.id}>
                                          <tr onClick={() => toggleNode(ase.id)} className="bg-emerald-50/30 dark:bg-emerald-900/10 border-b border-emerald-100/50 dark:border-emerald-800/30 cursor-pointer hover:bg-emerald-100/50 dark:hover:bg-emerald-900/30 transition-colors select-none">
                                            <td className="px-3 md:px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2 pl-12 md:pl-16">
                                              {isAseExpanded ? <ChevronDown size={14} className="text-emerald-500" /> : <ChevronRight size={14} className="text-emerald-500" />}
                                              <Users size={14} className="text-emerald-500" />
                                              ASE: <span className="text-emerald-800 dark:text-emerald-200">{ase.name}</span>
                                            </td>
                                            <td className="px-3 md:px-4 py-2 text-right text-slate-500 dark:text-slate-400">{sfMetric === 'Value' ? formatCurrency(aTgt) : formatNumber(aTgt)}</td>
                                            <td className="px-3 md:px-4 py-2 text-right font-medium text-slate-700 dark:text-slate-200">{sfMetric === 'Value' ? formatCurrency(aSld) : formatNumber(aSld)}</td>
                                            <td className="px-3 md:px-4 py-2 text-center"><span className={`px-2 py-1 inline-block min-w-[60px] rounded text-[11px] font-bold border ${getAchvBadgeClass(aSld, aTgt, false)}`}>{calculateAchv(aSld, aTgt)}</span></td>
                                            <td className="px-3 md:px-4 py-2 text-right text-indigo-500 dark:text-indigo-400">{sfMetric === 'Value' ? formatCurrency(aPrj) : formatNumber(aPrj)}</td>
                                            <td className="px-3 md:px-4 py-2 text-center"><span className={`px-2 py-1 inline-block min-w-[60px] rounded text-[11px] font-bold border ${getAchvBadgeClass(aPrj, aTgt, true, aPrj)}`}>{calculateTrendAchv(aSld, aTgt)}</span></td>
                                          </tr>

                                          {isAseExpanded && ase.children && ase.children.map((mpe: any) => {
                                            const mTgt = sfMetric === 'Value' ? mpe.tgtVal : mpe.tgtQty;
                                            const mSld = sfMetric === 'Value' ? mpe.sldVal : mpe.sldQty;
                                            const mPrj = sfMetric === 'Value' ? mpe.prjVal : mpe.prjQty;

                                            return (
                                            <tr key={mpe.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors text-sm">
                                              <td className="px-3 md:px-4 py-2 flex items-center gap-2 pl-16 md:pl-24 text-slate-500 dark:text-slate-400">
                                                <span className="text-slate-300 dark:text-slate-600 font-light">↳</span> 
                                                MPE: <span className="font-medium text-slate-700 dark:text-slate-300">{mpe.name} ({mpe.team || 'N/A'})</span>
                                              </td>
                                              <td className="px-3 md:px-4 py-2 text-right text-slate-500 dark:text-slate-400">{sfMetric === 'Value' ? formatCurrency(mTgt) : formatNumber(mTgt)}</td>
                                              <td className="px-3 md:px-4 py-2 text-right font-medium text-slate-800 dark:text-white">{sfMetric === 'Value' ? formatCurrency(mSld) : formatNumber(mSld)}</td>
                                              <td className="px-3 md:px-4 py-2 text-center"><span className={`px-2 py-1 inline-block min-w-[60px] rounded text-[11px] font-bold border ${getAchvBadgeClass(mSld, mTgt, false)}`}>{calculateAchv(mSld, mTgt)}</span></td>
                                              <td className="px-3 md:px-4 py-2 text-right text-indigo-500 dark:text-indigo-400">{sfMetric === 'Value' ? formatCurrency(mPrj) : formatNumber(mPrj)}</td>
                                              <td className="px-3 md:px-4 py-2 text-center"><span className={`px-2 py-1 inline-block min-w-[60px] rounded text-[11px] font-bold border ${getAchvBadgeClass(mPrj, mTgt, true, mPrj)}`}>{calculateTrendAchv(mSld, mTgt)}</span></td>
                                            </tr>
                                            );
                                          })}
                                        </React.Fragment>
                                      );
                                    })}
                                  </React.Fragment>
                                );
                              })}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* --- THERAPEUTIC SEGMENTS TAB --- */}
            {activeTab === 'therapeutic-segments' && (
              <div className="space-y-6">
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4 rounded-xl flex items-start gap-3">
                  <Info className="text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" size={20}/>
                  <div>
                    <h4 className="font-bold text-blue-900 dark:text-blue-100">Depot Stock Viewer</h4>
                    <p className="text-blue-800 dark:text-blue-200 text-sm mt-1">
                      <strong>Click on any SKU row below</strong> to open the Depot Viewer and instantly see exactly where the stock is located across the nation.
                    </p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden transition-colors w-full">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse whitespace-nowrap min-w-[1000px]">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base">Brand Grouping</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base">SKU Code</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base">Product Name</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base text-right">Price</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base text-right">Qty Sold</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base text-right">Target</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base text-right">Revenue</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base text-center">Achv %</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base text-right">Trend (Proj.)</th>
                          <th className="p-3 md:p-4 font-semibold text-sm md:text-base text-center">Trend Achv</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {tgBrandSkuMapping.map((tgObj: any, tIndex: number) => {
                          const isTgCollapsed = collapsedTGs[tgObj.tgName];
                          return (
                          <React.Fragment key={`tg-${tIndex}`}>
                            <tr onClick={() => toggleTG(tgObj.tgName)} className="bg-slate-800 dark:bg-slate-950 text-white cursor-pointer hover:bg-slate-700 dark:hover:bg-slate-900 transition-colors select-none">
                               <td colSpan={10} className="px-3 md:px-4 py-3 font-bold uppercase tracking-wider text-xs md:text-sm">
                                 <div className="flex flex-wrap items-center gap-2">
                                   {isTgCollapsed ? <ChevronRight size={18} /> : <ChevronDown size={18} />}
                                   <span>{tgObj.tgName} Segment</span> 
                                   <span className="font-normal text-slate-400 ml-2 hidden lg:inline">| Target: {formatCurrency(tgObj.totalTarget)} | Revenue: {formatCurrency(tgObj.totalSales)} | Achv: {calculateAchv(tgObj.totalSales, tgObj.totalTarget)} | Trend: {formatCurrency(calculateTrend(tgObj.totalSales))} | Trend Achv: {calculateTrendAchv(tgObj.totalSales, tgObj.totalTarget)}</span>
                                 </div>
                               </td>
                            </tr>
                            {!isTgCollapsed && tgObj.brands.map((brandObj: any, bIndex: number) => {
                              const brandKey = `${tgObj.tgName}-${brandObj.brandName}`;
                              const isBrandExpanded = expandedBrands[brandKey];
                              return (
                              <React.Fragment key={`brand-${tIndex}-${bIndex}`}>
                                <tr onClick={() => toggleBrand(brandKey)} className="bg-blue-50/50 dark:bg-blue-900/20 border-b border-blue-100 dark:border-blue-800/50 cursor-pointer hover:bg-blue-100/50 dark:hover:bg-blue-900/40 transition-colors select-none">
                                  <td colSpan={10} className="px-4 md:px-6 py-2 font-bold text-slate-700 dark:text-slate-200">
                                    <div className="flex flex-wrap items-center gap-2 text-sm md:text-base">
                                      {isBrandExpanded ? <ChevronDown size={16} className="text-blue-500 dark:text-blue-400" /> : <ChevronRight size={16} className="text-blue-500 dark:text-blue-400" />}
                                      <Layers size={16} className="text-blue-500 dark:text-blue-400" />
                                      Brand: <span className="text-blue-900 dark:text-blue-100">{brandObj.brandName}</span>
                                      
                                      <div className="flex flex-wrap items-center gap-2 ml-2 md:ml-4">
                                        <span className="text-xs font-medium bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-1 rounded border border-slate-300 dark:border-slate-700" title="Target">
                                          Tgt: {formatCurrency(brandObj.totalTarget)}
                                        </span>
                                        <span className="text-xs font-medium bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400 px-2 py-1 rounded border border-blue-200 dark:border-blue-800/50" title="Revenue">
                                          Rev: {formatCurrency(brandObj.totalSales)}
                                        </span>
                                        <span className={`text-xs font-bold px-2 py-1 rounded border ${getAchvBadgeClass(brandObj.totalSales, brandObj.totalTarget, false)}`} title="Achievement %">
                                          {calculateAchv(brandObj.totalSales, brandObj.totalTarget)}
                                        </span>
                                        <div className="w-px h-3 bg-slate-300 dark:bg-slate-600 hidden sm:block mx-1"></div>
                                        <span className="text-xs font-medium bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-400 px-2 py-1 rounded border border-indigo-200 dark:border-indigo-800/50" title="Projected Trend">
                                          Trnd: {formatCurrency(calculateTrend(brandObj.totalSales))}
                                        </span>
                                        <span className={`text-xs font-bold px-2 py-1 rounded border ${getAchvBadgeClass(brandObj.totalSales, brandObj.totalTarget, true)}`} title="Trend Achievement %">
                                          {calculateTrendAchv(brandObj.totalSales, brandObj.totalTarget)}
                                        </span>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                                {isBrandExpanded && brandObj.skus.map((sku: any, sIndex: number) => (
                                  <tr 
                                    key={`sku-${tIndex}-${bIndex}-${sIndex}`} 
                                    onClick={() => setSelectedSkuForModal(sku)}
                                    className="hover:bg-blue-50/50 dark:hover:bg-slate-700/50 transition-colors text-sm md:text-base cursor-pointer group"
                                    title="Click to view Depot Stock"
                                  >
                                    <td className="p-3 md:p-4 pl-6 md:pl-8 align-middle text-slate-400 dark:text-slate-500 text-lg md:text-xl font-light border-r border-slate-50 dark:border-slate-800 w-12 md:w-16 text-center group-hover:text-blue-500 transition-colors">↳</td>
                                    <td className="p-3 md:p-4 align-middle"><span className="font-mono bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 px-2 py-1 rounded border border-blue-200 dark:border-blue-800 font-bold text-xs md:text-sm group-hover:bg-blue-100 dark:group-hover:bg-blue-900 transition-colors">{sku.code}</span></td>
                                    <td className="p-3 md:p-4 align-middle text-slate-700 dark:text-slate-300 font-medium group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">{sku.name}</td>
                                    <td className="p-3 md:p-4 align-middle text-right text-slate-600 dark:text-slate-400">\u09F3{sku.price}</td>
                                    <td className="p-3 md:p-4 align-middle text-right text-slate-600 dark:text-slate-400">{formatNumber(sku.qty)}</td>
                                    <td className="p-3 md:p-4 align-middle text-right text-slate-500 dark:text-slate-400">{formatCurrency(sku.target)}</td>
                                    <td className="p-3 md:p-4 align-middle text-right font-medium text-slate-800 dark:text-slate-200">{formatCurrency(sku.sales)}</td>
                                    <td className="p-3 md:p-4 align-middle text-center">
                                      <span className={`px-2 py-1 inline-block min-w-[60px] rounded text-xs font-bold border ${getAchvBadgeClass(sku.sales, sku.target, false)}`}>
                                        {calculateAchv(sku.sales, sku.target)}
                                      </span>
                                    </td>
                                    <td className="p-3 md:p-4 align-middle text-right text-indigo-600 dark:text-indigo-400 font-medium bg-indigo-50/30 dark:bg-indigo-900/10 group-hover:bg-transparent">
                                      {formatCurrency(calculateTrend(sku.sales))}
                                    </td>
                                    <td className="p-3 md:p-4 align-middle text-center bg-indigo-50/30 dark:bg-indigo-900/10 group-hover:bg-transparent">
                                      <span className={`px-2 py-1 inline-block min-w-[60px] rounded text-xs font-bold border ${getAchvBadgeClass(sku.sales, sku.target, true)}`}>
                                        {calculateTrendAchv(sku.sales, sku.target)}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </React.Fragment>
                              );
                            })}
                          </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* --- UPLOAD TAB --- */}
            {activeTab === 'upload' && (
              <div className="max-w-6xl mx-auto space-y-8 py-4 md:py-8">
                <div className="text-center mb-6 md:mb-10">
                  <h2 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white">Batch Data Ingestion</h2>
                  <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 mt-2">Upload your CSV files to update the analytical engine. You can upload 1, 2, or all 4 files at once.</p>
                </div>

                <div className={`bg-white dark:bg-slate-800 border-2 border-dashed rounded-2xl p-8 md:p-12 text-center transition-all relative group shadow-sm flex flex-col items-center justify-center ${uploadSuccess ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50/50 dark:bg-emerald-900/10' : uploadErrors.length > 0 ? 'border-rose-400 dark:border-rose-600 bg-rose-50/50 dark:bg-rose-900/10' : 'border-blue-300 dark:border-blue-700/50 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-slate-800/80'}`}>
                  <input type="file" accept=".csv" multiple onChange={handleMultiFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" title="Select CSV files" />
                  
                  <div className={`p-4 rounded-full mb-4 transition-transform group-hover:scale-110 ${uploadSuccess ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400' : uploadErrors.length > 0 ? 'bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400' : 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400'}`}>
                    <UploadCloud size={40} />
                  </div>
                  
                  <h3 className="text-lg md:text-xl font-bold text-slate-800 dark:text-white mb-2">Select or Drop Files Here</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
                    The engine auto-detects: <strong className="text-slate-700 dark:text-slate-300">Sales</strong>, <strong className="text-slate-700 dark:text-slate-300">Stock</strong>, <strong className="text-slate-700 dark:text-slate-300">Period Targets</strong>, and <strong className="text-slate-700 dark:text-slate-300">Sales Trend</strong>.
                  </p>
                  <button className={`mt-6 px-6 py-2.5 rounded-lg font-bold transition-colors pointer-events-none text-sm shadow-sm ${uploadSuccess ? 'bg-emerald-600 text-white' : uploadErrors.length > 0 ? 'bg-rose-600 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}>Browse Files</button>
                </div>

                {uploadSuccess && (
                  <div className="bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800/50 rounded-xl p-4 flex items-start gap-3">
                     <CheckCircle className="text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" size={20} />
                     <div>
                       <h4 className="font-bold text-emerald-900 dark:text-emerald-100">Sync Complete!</h4>
                       <p className="text-sm text-emerald-700 dark:text-emerald-300 mt-1">Successfully updated: {successMessage}</p>
                     </div>
                  </div>
                )}

                {uploadErrors.length > 0 && (
                  <div className="bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800/50 rounded-xl p-4 flex items-start gap-3">
                     <XCircle className="text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" size={20} />
                     <div>
                       <h4 className="font-bold text-rose-900 dark:text-rose-100">Upload Issue</h4>
                       <ul className="list-disc pl-5 mt-1 text-sm text-rose-700 dark:text-rose-300 space-y-1">
                         {uploadErrors.map((err, idx) => <li key={idx}>{err}</li>)}
                       </ul>
                     </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                  <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <TrendingUp className="text-blue-500 shrink-0" size={20} />
                      <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">Sales Data</span>
                    </div>
                    {salesData !== initialSalesData ? <CheckCircle className="text-emerald-500 shrink-0" size={20}/> : <span className="text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-2 py-1 rounded shrink-0">Demo</span>}
                  </div>
                  <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Package className="text-emerald-500 shrink-0" size={20} />
                      <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">Stock Data</span>
                    </div>
                    {stockData !== initialStockData ? <CheckCircle className="text-emerald-500 shrink-0" size={20}/> : <span className="text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-2 py-1 rounded shrink-0">Demo</span>}
                  </div>
                  <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Target className="text-amber-500 shrink-0" size={20} />
                      <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">Period Data</span>
                    </div>
                    {periodData !== initialPeriodData ? <CheckCircle className="text-emerald-500 shrink-0" size={20}/> : <span className="text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-2 py-1 rounded shrink-0">Demo</span>}
                  </div>
                  <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Users className="text-indigo-500 shrink-0" size={20} />
                      <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">Sales Trend</span>
                    </div>
                    {salesTrendData !== initialSalesTrendData ? <CheckCircle className="text-emerald-500 shrink-0" size={20}/> : <span className="text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-2 py-1 rounded shrink-0">Demo</span>}
                  </div>
                </div>
              </div>
            )}

            {/* --- BETA SANDBOX TAB --- */}
            {activeTab === 'beta' && isBetaEnabled && (
              <div className="max-w-5xl mx-auto space-y-6">
                <div className="bg-purple-100 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800 p-6 rounded-2xl flex items-start gap-4">
                  <div className="bg-purple-200 dark:bg-purple-800 p-3 rounded-xl text-purple-700 dark:text-purple-300 shrink-0 mt-1">
                    <FlaskConical size={28} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-purple-900 dark:text-purple-100">NEXUS Beta Sandbox</h2>
                    <p className="text-purple-800 dark:text-purple-200 mt-2">
                      Welcome to the experimental zone. Features here are in active development. Data generated here is purely analytical and <strong>will not overwrite or corrupt your core system files.</strong>
                    </p>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                  <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Lightbulb className="text-amber-500" size={20} /> Smart Stock Routing (Alpha)
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Select an SKU to instantly calculate optimal depot-to-depot stock transfers based on surplus logic.</p>
                    </div>
                    <div className="flex flex-wrap gap-2 w-full md:w-auto items-center">
                      <select 
                        value={betaRoutingMode}
                        onChange={(e) => setBetaRoutingMode(e.target.value)}
                        className="bg-purple-50 dark:bg-purple-900/30 border border-purple-300 dark:border-purple-700 text-purple-900 dark:text-purple-300 text-sm font-bold rounded-lg p-2.5 outline-none focus:border-purple-500 shadow-sm w-full md:w-auto"
                      >
                        <option value="surplus">Surplus Re-routing</option>
                        <option value="target">New Batch (Full Target)</option>
                        <option value="projected">Projected Need Transfer</option>
                      </select>
                      <select 
                        value={betaTG}
                        onChange={(e) => { setBetaTG(e.target.value); setBetaSelectedPcode(''); }}
                        className="bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-sm font-semibold rounded-lg p-2.5 outline-none focus:border-blue-500 shadow-sm flex-1 md:w-32"
                      >
                        {uniqueTGs.map((tg: any) => <option key={tg} value={tg}>{tg === 'All' ? 'All Classes' : tg}</option>)}
                      </select>
                      <select 
                        value={betaSelectedPcode} 
                        onChange={(e) => setBetaSelectedPcode(e.target.value)} 
                        className="bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-200 text-sm font-semibold rounded-lg p-2.5 outline-none focus:border-blue-500 shadow-sm flex-1 md:w-40"
                      >
                        <option value="" disabled>Select SKU</option>
                        {betaSkus.map((p: any) => <option key={p} value={p}>{p}</option>)}
                      </select>

                      {betaTransfers.length > 0 && (
                        <>
                          <button onClick={handleExportRoutingExcel} className="px-4 py-2.5 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/40 dark:text-emerald-400 dark:hover:bg-emerald-900/60 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 border border-emerald-200 dark:border-emerald-800 shrink-0 shadow-sm justify-center">
                            <Download size={16} /> Export
                          </button>
                          <button onClick={() => setShowEmailModal(true)} className="px-4 py-2.5 bg-blue-100 text-blue-700 hover:bg-blue-200 dark:bg-blue-900/40 dark:text-blue-400 dark:hover:bg-blue-900/60 rounded-lg text-sm font-bold transition-colors flex items-center gap-2 border border-blue-200 dark:border-blue-800 shrink-0 shadow-sm justify-center">
                            <Mail size={16} /> Generate Email
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="p-6 bg-slate-50/50 dark:bg-slate-900/30">
                    {!betaSelectedPcode ? (
                      <div className="text-center py-12">
                        <ArrowRightLeft size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-3 opacity-50" />
                        <p className="text-slate-500 dark:text-slate-400 font-medium">No SKU selected for routing analysis.</p>
                      </div>
                    ) : betaTransfers.length === 0 ? (
                      <div className="text-center py-12">
                        <CheckCircle size={48} className="mx-auto text-emerald-400 dark:text-emerald-600 mb-3 opacity-80" />
                        <p className="text-slate-600 dark:text-slate-300 font-bold text-lg">Stock is Optimally Distributed</p>
                        <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">No major deficits detected that require inter-depot routing.</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700">
                          <thead>
                            <tr className="bg-slate-100 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 text-sm border-b border-slate-200 dark:border-slate-700">
                              <th className="p-4 font-bold w-1/3">Source Depot (Surplus)</th>
                              <th className="p-4 font-bold text-center w-16">Action</th>
                              <th className="p-4 font-bold w-1/3">Destination Depot (Deficit)</th>
                              <th className="p-4 font-bold text-right">Transfer Qty</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {betaTransfers.map((tr: any, idx: number) => (
                              <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors">
                                <td className="p-4 font-semibold text-blue-700 dark:text-blue-400 flex items-center gap-2">
                                  {tr.isHub ? <Box size={16} className="text-blue-500"/> : <MapPin size={16} className="text-blue-400"/>}
                                  {tr.from} {tr.isHub && <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded ml-2">HUB</span>}
                                </td>
                                <td className="p-4 text-center text-slate-400"><ArrowRightLeft size={16} className="mx-auto"/></td>
                                <td className="p-4 font-semibold text-rose-700 dark:text-rose-400 flex items-center gap-2"><MapPin size={16} className="text-rose-400"/> {tr.to}</td>
                                <td className="p-4 text-right font-extrabold text-slate-800 dark:text-slate-200 text-lg">{formatNumber(tr.qty)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* --- DEVELOPER TAB --- */}
            {activeTab === 'developer' && isDevMode && (
              <div className="max-w-4xl mx-auto space-y-8 py-4 md:py-8">
                <div className="mb-6 md:mb-10">
                  <h2 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
                    <Settings className="text-blue-500" size={32} /> Developer Settings
                  </h2>
                  <p className="text-sm md:text-base text-slate-500 dark:text-slate-400 mt-2">Advanced configurations and memory management for the Nexus Engine.</p>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 md:p-8">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 border-b border-slate-100 dark:border-slate-700 pb-2">Global System Variables</h3>
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700 gap-4">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-white text-base">Warehouse Manager Name</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Used for auto-generating official email templates.</p>
                      </div>
                      <input 
                        type="text" 
                        value={warehouseManager} 
                        onChange={(e) => setWarehouseManager(e.target.value)} 
                        className="bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-lg p-2 font-medium text-slate-800 dark:text-slate-200 w-full sm:w-64 outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 md:p-8">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 border-b border-slate-100 dark:border-slate-700 pb-2">Visualization Settings</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-700">
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-white text-base">Currency Minimization</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Globally minimize large financial values into South Asian formatting (Lakh and Crore).</p>
                      </div>
                      <button onClick={() => setMinimizeCurrency(!minimizeCurrency)} className={`p-2 rounded-full transition-colors flex items-center justify-center shadow-sm ${minimizeCurrency ? 'text-emerald-600 bg-emerald-100 dark:bg-emerald-900/30' : 'text-slate-400 bg-slate-200 dark:bg-slate-700'}`}>
                        {minimizeCurrency ? <CheckCircle size={32} /> : <XCircle size={32} />}
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-200 dark:border-purple-800/50">
                      <div>
                        <p className="font-semibold text-purple-900 dark:text-purple-100 text-base">Enable Beta Sandbox</p>
                        <p className="text-sm text-purple-700 dark:text-purple-300 mt-0.5">Unlocks experimental algorithms and data testing tools in the sidebar.</p>
                      </div>
                      <button onClick={() => setIsBetaEnabled(!isBetaEnabled)} className={`p-2 rounded-full transition-colors flex items-center justify-center shadow-sm ${isBetaEnabled ? 'text-purple-600 bg-purple-200 dark:bg-purple-900/60' : 'text-slate-400 bg-slate-200 dark:bg-slate-700'}`}>
                        {isBetaEnabled ? <CheckCircle size={32} /> : <XCircle size={32} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-6 md:p-8">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 border-b border-slate-100 dark:border-slate-700 pb-2">System Memory</h3>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-rose-50 dark:bg-rose-900/20 rounded-xl border border-rose-200 dark:border-rose-800/30 gap-4">
                    <div>
                      <p className="font-semibold text-rose-800 dark:text-rose-200 text-base">Clear Application Memory</p>
                      <p className="text-sm text-rose-600 dark:text-rose-400 mt-0.5">Wipe all uploaded CSVs and reset the engine completely back to Demo Mode.</p>
                    </div>
                    <button onClick={handleHardReset} className="bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 rounded-lg font-bold transition-colors flex items-center gap-2 shadow-sm whitespace-nowrap">
                      <Trash2 size={18} /> Hard Reset
                    </button>
                  </div>
                </div>
              </div>
            )}

          </main>
        </div>
      </div>
    </div>
  );
}
