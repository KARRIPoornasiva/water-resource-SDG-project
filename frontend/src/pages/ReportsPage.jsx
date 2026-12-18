import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet, FileText, Download, Calendar, Filter, CheckCircle2,
  Award, ShieldCheck, UserCheck, Hash, QrCode, Printer, Stamp,
  Building2, Home, Droplets, Sparkles, AlertTriangle, Layers,
  TrendingUp, TrendingDown, Check, Search, ShieldAlert, Cpu, CloudRain
} from 'lucide-react';
import {
  BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Cell, PieChart, Pie
} from 'recharts';
import confetti from 'canvas-confetti';
import { useSimulator } from '../context/SimulatorContext';
import { useAuth } from '../context/AuthContext';
import { CAMPUS_AUDIT_PROFILE } from '../services/mockData';

/* ─── Available Report Types ─── */
const REPORT_TYPES = [
  "Daily Water Consumption & Balance Report",
  "Weekly Conservation & Deviation Audit",
  "Monthly Sustainability & Tariff ROI Audit",
  "College Block Performance & Efficiency Matrix",
  "Acoustic & AI Leakage Incident Audit",
  "Overhead Tank Level & Overflow Security Log",
  "STP Plant Recovery & CPCB Effluent Quality Audit",
  "RO Drinking Water & Reject ZLD Recovery Log",
  "Rainwater Catchment & Monsoon Yield Audit",
  "Campus ESG & SDG 6 Compliance Assessment",
];

/* ─── Campus Water Balance Breakdown ─── */
const WATER_BALANCE_DATA = [
  { source: 'Deep Borewells (Groundwater)', inflowL: 126300, pct: 40.8, color: '#0284C7' },
  { source: 'STP Recycled Non-Potable', inflowL: 145000, pct: 46.9, color: '#10B981' },
  { source: 'Rainwater Harvested (Sumps)', inflowL: 32000, pct: 10.3, color: '#06B6D4' },
  { source: 'Municipal Supply Reserve', inflowL: 6000, pct: 1.9, color: '#8B5CF6' },
];

/* ─── SDG 6 Indicator Progress ─── */
const SDG_COMPLIANCE = [
  { goal: 'SDG 6.1 Safe Drinking Water', score: 100, target: 100, status: 'Exceeded', note: '28 UV+RO stations certified 0.0 NTU' },
  { goal: 'SDG 6.3 Wastewater Recycling', score: 97.7, target: 80, status: 'Exceeded', note: '1.25 MLD planned biological MBBR treatment' },
  { goal: 'SDG 6.4 Water-Use Efficiency', score: 91.5, target: 85, status: 'Compliant', note: 'Per-capita campus consumption < 135 L' },
  { goal: 'SDG 6.6 Aquifer Protection', score: 88.0, target: 75, status: 'Compliant', note: 'Groundwater recharge pits active at 7 bhavans' },
];

const DEMOGRAPHIC_CHART_DATA = [
  { name: 'Day scholars', value: CAMPUS_AUDIT_PROFILE.demographics.dayScholars, color: '#0284C7' },
  { name: 'Commuting staff & faculty', value: CAMPUS_AUDIT_PROFILE.demographics.commutingStaffAndFaculty, color: '#06B6D4' },
  { name: 'Hostel staff & students', value: CAMPUS_AUDIT_PROFILE.demographics.hostelStaffAndStudents, color: '#10B981' },
  { name: 'Resident faculty families', value: CAMPUS_AUDIT_PROFILE.demographics.residentialFacultyFamilies, color: '#8B5CF6' },
];

const DEMAND_CHART_DATA = [
  {
    name: 'Institutional',
    population: CAMPUS_AUDIT_PROFILE.demand.institutionalPopulation,
    litresPerPerson: CAMPUS_AUDIT_PROFILE.demand.institutionalLitresPerCapitaPerDay,
    demand: CAMPUS_AUDIT_PROFILE.demand.institutionalDemandLitresPerDay,
    color: '#0284C7',
  },
  {
    name: 'Residential',
    population: CAMPUS_AUDIT_PROFILE.demand.residentialPopulation,
    litresPerPerson: CAMPUS_AUDIT_PROFILE.demand.residentialLitresPerCapitaPerDay,
    demand: CAMPUS_AUDIT_PROFILE.demand.residentialDemandLitresPerDay,
    color: '#10B981',
  },
];

/* ─── Custom Tooltip ─── */
const ReportTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '8px',
        padding: '8px 12px',
        fontSize: '0.78rem',
        boxShadow: '0 8px 20px rgba(0,0,0,0.1)'
      }}>
        <div className="fw-bold text-dark mb-1">{label}</div>
        {payload.map((p, i) => (
          <div key={i} className="d-flex justify-content-between gap-3 my-1">
            <span style={{ color: p.color || '#64748B' }}>{p.name}:</span>
            <span className="fw-bold text-dark">{p.value?.toLocaleString()} L</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

/* ══════════════════════════════════════════════════════════
   MAIN COMPONENT: ReportsPage
══════════════════════════════════════════════════════════ */
const ReportsPage = () => {
  const { blocks, stpData, roData, activeLeak } = useSimulator();
  const { user } = useAuth();

  const [selectedReport, setSelectedReport] = useState(REPORT_TYPES[0]);
  const [dateRange, setDateRange] = useState('TODAY');
  const [activeTab, setActiveTab] = useState('preview'); // 'preview' | 'table' | 'certificate' | 'esg'
  const [searchFilter, setSearchFilter] = useState('');
  const [exportSuccess, setExportSuccess] = useState('');
  const [isAuditorSigned, setIsAuditorSigned] = useState(true);

  // Auditor details
  const auditorInfo = useMemo(() => {
    return {
      name: user?.name || 'Dr. S. Sushma',
      role: 'Chief Environmental Auditor & Sustainability Officer',
      id: 'AUD-ADITYA-2026-9042',
      department: user?.department || 'Directorate of Sustainable Infrastructure',
      stampCode: 'CPCB-ISO-14001-VERIFIED',
      signedAt: '24 Nov 2026, 05:45 PM IST',
      certHash: 'SHA-256: 7e9f3b821a0c4e5d8f2b7a9e1c3d5f8a0b2c4e6d',
    };
  }, [user]);

  // Total summary figures
  const totalActual = blocks.reduce((acc, b) => acc + b.currentConsumption, 0);
  const totalExpected = blocks.reduce((acc, b) => acc + b.expectedConsumption, 0);
  const totalVariance = totalActual - totalExpected;
  const totalRecycled = stpData?.treatedWaterLpd || 1250000;

  // Filtered block records
  const filteredBlocks = useMemo(() => {
    return blocks.filter(b => 
      b.code?.toLowerCase().includes(searchFilter.toLowerCase()) ||
      b.category?.toLowerCase().includes(searchFilter.toLowerCase())
    );
  }, [blocks, searchFilter]);

  // Handle Export Downloads
  const handleExport = (format) => {
    setExportSuccess(`Preparing verified ${selectedReport} (${format.toUpperCase()})...`);

    if (format === 'csv') {
      const headers = ["Bhavan_Code", "Facility_Name", "Category", "Actual_Water_L", "Baseline_L", "Variance_L", "Tank_Level_Pct", "CPCB_Status", "Auditor_Signoff"];
      const rows = blocks.map(b => [
        `"${b.code}"`,
        `"${b.name}"`,
        `"${b.category || 'Academic'}"`,
        b.currentConsumption,
        b.expectedConsumption,
        b.currentConsumption - b.expectedConsumption,
        `${b.tankPercentage}%`,
        `"${b.status || 'Normal'}"`,
        `"VERIFIED - ${auditorInfo.id}"`
      ]);

      const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `Aditya_Water_Audit_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (format === 'pdf') {
      window.print();
    }

    setTimeout(() => {
      setExportSuccess(`Audit Report successfully exported with official auditor digital sign-off.`);
      setTimeout(() => setExportSuccess(''), 4000);
    }, 1200);
  };

  const handleSignAudit = () => {
    setIsAuditorSigned(true);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#0284C7', '#10B981', '#38BDF8']
    });
  };

  return (
    <div className="page-container animate-fade-in">
      {/* ── HEADER ── */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h3 mb-0 font-display fw-bold text-dark">
            Enterprise Water Audit & Compliance Reports
          </h1>
          <p className="text-muted fs-7 mb-0 mt-1">
            Official sustainability ledger, CPCB compliance certification, and water circularity verification.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="badge px-3 py-2 fw-semibold" style={{ background: 'rgba(16,185,129,0.1)', color: '#059669', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 50, fontSize: '0.74rem' }}>
            <ShieldCheck size={13} className="me-1" /> ISO 14001:2015 Accredited
          </span>
          <span className="data-origin-badge badge-live">
            <span className="pulse-dot"></span> Audit Engine Online
          </span>
        </div>
      </div>

      {/* ── CAMPUS DEMOGRAPHIC & WATER-DEMAND INTELLIGENCE ── */}
      <div className="dash-card mb-4 overflow-hidden" style={{
        border: '1px solid rgba(2, 132, 199, 0.18)',
        background: 'linear-gradient(135deg, #F8FCFF 0%, #FFFFFF 55%, #F2FBF7 100%)'
      }}>
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3 pb-3 border-bottom">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <div className="p-2 rounded-3 text-white d-flex align-items-center justify-content-center"
                style={{ background: 'linear-gradient(135deg, #0284C7, #4F46E5)', width: 38, height: 38 }}>
                <Cpu size={20} />
              </div>
              <div>
                <h5 className="fw-bold text-dark mb-0 font-display">Campus Demographic &amp; Demand Intelligence</h5>
                <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                  Visual summary of Sections 2.2–2.3 · BIS IS 1172 audit calculations
                </span>
              </div>
            </div>
          </div>
          <span className="badge rounded-pill px-3 py-2" style={{
            color: '#0369A1', background: 'rgba(2,132,199,0.08)', border: '1px solid rgba(2,132,199,0.18)',
            fontSize: '0.7rem'
          }}>
            <ShieldCheck size={12} className="me-1" /> Audit profile · 25,650 people
          </span>
        </div>

        <div className="row g-3">
          <div className="col-12 col-lg-6">
            <div className="p-3 rounded-3 bg-white border h-100">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <h6 className="fw-bold text-dark mb-0">Population Composition</h6>
                <span className="text-muted" style={{ fontSize: '0.68rem' }}>Total: {CAMPUS_AUDIT_PROFILE.population.toLocaleString()}</span>
              </div>
              <div style={{ width: '100%', height: 230 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={DEMOGRAPHIC_CHART_DATA}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={88}
                      paddingAngle={2}
                    >
                      {DEMOGRAPHIC_CHART_DATA.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} stroke="#FFFFFF" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value, name) => [`${Number(value).toLocaleString()} people`, name]} />
                    <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '0.67rem' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="row g-2 mt-1">
                {DEMOGRAPHIC_CHART_DATA.map((item) => (
                  <div className="col-6" key={item.name}>
                    <div className="d-flex align-items-center gap-2" style={{ fontSize: '0.7rem' }}>
                      <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
                      <span className="text-muted text-truncate">{item.name}</span>
                      <strong className="text-dark ms-auto">{item.value.toLocaleString()}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <div className="p-3 rounded-3 bg-white border h-100">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <h6 className="fw-bold text-dark mb-0">Daily Demand by User Group</h6>
                <span className="text-muted" style={{ fontSize: '0.68rem' }}>Litres/day</span>
              </div>
              <div style={{ width: '100%', height: 230 }}>
                <ResponsiveContainer>
                  <BarChart data={DEMAND_CHART_DATA} margin={{ top: 16, right: 12, left: 8, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8EEF5" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#64748B' }}
                      tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      formatter={(value, _name, item) => [
                        `${Number(value).toLocaleString()} L/day`,
                        `${item.payload.population.toLocaleString()} people × ${item.payload.litresPerPerson} L/person/day`
                      ]}
                    />
                    <Bar dataKey="demand" name="Daily demand" radius={[7, 7, 0, 0]} maxBarSize={64}>
                      {DEMAND_CHART_DATA.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="d-flex justify-content-between align-items-center mt-2 p-3 rounded-3"
                style={{ background: 'linear-gradient(90deg, rgba(2,132,199,0.08), rgba(16,185,129,0.08))' }}>
                <span className="fw-semibold text-dark" style={{ fontSize: '0.78rem' }}>Total baseline demand</span>
                <span className="fw-bold text-primary font-display">{CAMPUS_AUDIT_PROFILE.baselineDemandLitresPerDay.toLocaleString()} L/day</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {exportSuccess && (
        <div className="alert alert-success d-flex align-items-center gap-2 mb-4 animate-fade-in">
          <CheckCircle2 size={18} />
          <span>{exportSuccess}</span>
        </div>
      )}

      {/* ── PREAMBLE & ACKNOWLEDGMENTS ── */}
      <div className="dash-card mb-4" style={{
        border: '1px solid rgba(2, 132, 199, 0.18)',
        background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.035) 0%, rgba(16, 185, 129, 0.025) 100%)'
      }}>
        <h5 className="dash-card-title mb-3">
          <ShieldCheck className="text-primary" size={20} />
          Preamble and Acknowledgments
        </h5>

        <div className="row g-3">
          <div className="col-12 col-lg-7">
            <p className="text-dark mb-0" style={{ fontSize: '0.82rem', lineHeight: 1.75 }}>
              Aditya University recognizes that sustainable resource management is the cornerstone of modern
              engineering and institutional operation. In alignment with the United Nations Sustainable
              Development Goal 6 for Clean Water and Sanitation, the university has undertaken this comprehensive
              water audit to systematically evaluate, quantify, and optimize its water consumption across its
              180-acre campus.
            </p>
          </div>
          <div className="col-12 col-lg-5">
            <div className="p-3 h-100 rounded-3 bg-white border">
              <div className="fw-bold text-dark mb-2" style={{ fontSize: '0.82rem' }}>
                Acknowledgments
              </div>
              <p className="text-muted mb-0" style={{ fontSize: '0.78rem', lineHeight: 1.7 }}>
                The audit team extends its gratitude to the university administration, the maintenance department,
                and the engineering personnel who assisted in the data collection, infrastructure diagnostics,
                and population mapping required to compile this audit.
              </p>
            </div>
          </div>
        </div>

        <div className="row g-2 mt-3">
          <div className="col-6 col-md-3">
            <div className="p-2 rounded-3 bg-white border text-center h-100">
              <div className="text-muted" style={{ fontSize: '0.68rem' }}>Campus Population</div>
              <div className="fw-bold text-dark font-display">{CAMPUS_AUDIT_PROFILE.population.toLocaleString()} people</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-2 rounded-3 bg-white border text-center h-100">
              <div className="text-muted" style={{ fontSize: '0.68rem' }}>Baseline Water Demand</div>
              <div className="fw-bold text-primary font-display">1.60 MLD</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-2 rounded-3 bg-white border text-center h-100">
              <div className="text-muted" style={{ fontSize: '0.68rem' }}>Estimated Wastewater</div>
              <div className="fw-bold text-info font-display">1.28 MLD</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-2 rounded-3 bg-white border text-center h-100">
              <div className="text-muted" style={{ fontSize: '0.68rem' }}>Rainwater Catchment</div>
              <div className="fw-bold text-success font-display">{CAMPUS_AUDIT_PROFILE.rainwaterCatchmentSqMeters.toLocaleString()} m²</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 1.1 BACKGROUND ── */}
      <div className="dash-card mb-4">
        <h5 className="dash-card-title mb-3">
          <Building2 className="text-primary" size={20} />
          1.1 Background
        </h5>
        <p className="text-dark mb-0" style={{ fontSize: '0.82rem', lineHeight: 1.75 }}>
          Aditya University is situated in Surampalem, Andhra Pradesh and serves as a premier hub for
          technical and professional education. Operating an extensive infrastructure including multiple
          academic blocks, residential hostels, dining halls, and sprawling landscapes requires a highly
          complex water distribution network. To ensure long-term environmental and economic
          sustainability, a formal assessment of this network has been conducted.
        </p>
      </div>

      {/* ── PRIMARY OBJECTIVES ── */}
      <div className="dash-card mb-4">
        <h5 className="dash-card-title mb-3">
          <ShieldCheck className="text-primary" size={20} />
          Primary Objectives
        </h5>
        <p className="text-dark mb-3" style={{ fontSize: '0.82rem', lineHeight: 1.75 }}>
          The primary objectives are to establish the operational water demand of the campus based on exact
          demographics and BIS IS 1172 standards.
        </p>
        <div className="row g-3">
          {[
            'Catalog and map the end-use consumption points across all functional blocks.',
            'Evaluate the efficiency of wastewater generation and treatment.',
            'Establish actionable rainwater-harvesting recommendations based on the available structural plinth area.',
            'Verify 25,650 campus occupants, 210 audited sink points, 1.60 MLD baseline demand, and 51,986 m² catchment area.',
          ].map((objective, index) => (
            <div className="col-12 col-md-6" key={objective}>
              <div className="p-3 rounded-3 border bg-light h-100 d-flex gap-3 align-items-start">
                <span className="badge bg-primary rounded-circle d-inline-flex align-items-center justify-content-center" style={{ minWidth: 28, height: 28 }}>
                  {index + 1}
                </span>
                <span className="text-dark" style={{ fontSize: '0.78rem', lineHeight: 1.65 }}>{objective}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 2.1 GEOGRAPHY AND CLIMATE CONTEXT ── */}
      <div className="dash-card mb-4">
        <h5 className="dash-card-title mb-3">
          <CloudRain className="text-primary" size={20} />
          2.1 Geography and Climate Context
        </h5>
        <p className="text-dark mb-0" style={{ fontSize: '0.82rem', lineHeight: 1.75 }}>
          Aditya University is located centrally between Kakinada and Rajahmundry in the Gandepalli Mandal
          of Andhra Pradesh. The tropical wet and dry climate heavily influences the university water
          architecture due to high summer temperatures and distinct monsoon seasons. This dictates a
          substantial demand for landscaping irrigation and presents a major opportunity for monsoon
          rainwater harvesting.
        </p>
      </div>

      {/* ── 2.2 POPULATION DEMOGRAPHICS ── */}
      <div className="dash-card mb-4">
        <h5 className="dash-card-title mb-3">
          <UserCheck className="text-primary" size={20} />
          2.2 Population Demographics
        </h5>
        <p className="text-muted mb-3" style={{ fontSize: '0.78rem', lineHeight: 1.7 }}>
          The campus sustains a daily population of 25,650 individuals. The exact demographic breakdown
          used to establish daily operational water requirements is summarized below.
        </p>
        <div className="row g-2">
          {[
            ['Day Scholars', CAMPUS_AUDIT_PROFILE.demographics.dayScholars],
            ['Commuting Staff and Faculty', CAMPUS_AUDIT_PROFILE.demographics.commutingStaffAndFaculty],
            ['Hostel Staff and Students', CAMPUS_AUDIT_PROFILE.demographics.hostelStaffAndStudents],
            ['Resident Faculty Families', CAMPUS_AUDIT_PROFILE.demographics.residentialFacultyFamilies],
          ].map(([label, value]) => (
            <div className="col-6 col-xl-3" key={label}>
              <div className="p-3 rounded-3 border bg-light h-100">
                <div className="text-muted" style={{ fontSize: '0.68rem' }}>{label}</div>
                <div className="fw-bold text-dark font-display fs-5 mt-1">{value.toLocaleString()}</div>
                <div className="text-muted" style={{ fontSize: '0.66rem' }}>active individuals</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 2.3 OPERATIONAL WATER DEMAND ── */}
      <div className="dash-card mb-4">
        <h5 className="dash-card-title mb-3">
          <Droplets className="text-primary" size={20} />
          2.3 Operational Water Demand
        </h5>
        <p className="text-muted mb-3" style={{ fontSize: '0.78rem', lineHeight: 1.7 }}>
          Applying Bureau of Indian Standards IS 1172 to the established demographic profile gives the
          daily water requirement for drinking, cooking, sanitation, and campus operations.
        </p>
        <div className="table-responsive">
          <table className="table table-bordered align-middle mb-0" style={{ fontSize: '0.78rem' }}>
            <thead className="table-light">
              <tr>
                <th scope="col">Demand Category</th>
                <th scope="col" className="text-end">Population</th>
                <th scope="col" className="text-end">BIS Allowance</th>
                <th scope="col" className="text-end">Daily Demand</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Institutional (day scholars and commuting staff)</th>
                <td className="text-end">{CAMPUS_AUDIT_PROFILE.demand.institutionalPopulation.toLocaleString()}</td>
                <td className="text-end">{CAMPUS_AUDIT_PROFILE.demand.institutionalLitresPerCapitaPerDay} L/person/day</td>
                <td className="text-end fw-semibold">{CAMPUS_AUDIT_PROFILE.demand.institutionalDemandLitresPerDay.toLocaleString()} L/day</td>
              </tr>
              <tr>
                <th scope="row">Residential (hostel residents and resident faculty)</th>
                <td className="text-end">{CAMPUS_AUDIT_PROFILE.demand.residentialPopulation.toLocaleString()}</td>
                <td className="text-end">{CAMPUS_AUDIT_PROFILE.demand.residentialLitresPerCapitaPerDay} L/person/day</td>
                <td className="text-end fw-semibold">{CAMPUS_AUDIT_PROFILE.demand.residentialDemandLitresPerDay.toLocaleString()} L/day</td>
              </tr>
              <tr className="table-primary">
                <th scope="row" colSpan="3">Total baseline campus demand</th>
                <td className="text-end fw-bold">{CAMPUS_AUDIT_PROFILE.baselineDemandLitresPerDay.toLocaleString()} L/day</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ── CHAPTER 3: WATER SOURCES AND SUPPLY ANALYSIS ── */}
      <div className="dash-card mb-4">
        <h5 className="dash-card-title mb-3">
          <Droplets className="text-primary" size={20} />
          Chapter 3: Water Sources and Supply Analysis
        </h5>

        <section className="mb-4">
          <h6 className="fw-bold text-dark">3.1 Groundwater Extraction</h6>
          <p className="text-muted mb-0" style={{ fontSize: '0.78rem', lineHeight: 1.75 }}>
            Groundwater extraction is the campus’s primary water source. Based on the calculated operational
            demand, the borewell infrastructure is estimated to pump approximately{' '}
            <strong>{(CAMPUS_AUDIT_PROFILE.baselineDemandLitresPerDay / 1000000).toFixed(2)} million liters per day</strong>
            {' '}to sustain the campus population and related facilities.
          </p>
        </section>

        <section className="pt-3 border-top">
          <h6 className="fw-bold text-dark">3.2 Landscape and Horticulture Demand</h6>
          <p className="text-muted mb-3" style={{ fontSize: '0.78rem', lineHeight: 1.75 }}>
            Beyond human consumption, the {CAMPUS_AUDIT_PROFILE.campusAreaAcres}-acre campus maintains
            substantial green cover. Using an estimated {CAMPUS_AUDIT_PROFILE.landscape.greenAreaPercentage}%
            {' '}permeable green-area footprint and evapotranspiration of{' '}
            {CAMPUS_AUDIT_PROFILE.landscape.evapotranspirationLitresPerSqMeterPerDay} liters per square meter per day
            for a tropical climate, peak dry-season irrigation demand is approximately{' '}
            <strong>{(CAMPUS_AUDIT_PROFILE.landscapingDemandLitresPerDay / 1000000).toFixed(2)} million liters per day</strong>.
            {' '}This highlights the importance of treated-wastewater reuse.
          </p>
          <div className="row g-2">
            {[
              ['Estimated green area', `${CAMPUS_AUDIT_PROFILE.landscape.greenAreaSqMeters.toLocaleString()} m²`],
              ['Calculated peak requirement', `${CAMPUS_AUDIT_PROFILE.landscape.calculatedPeakDemandLitresPerDay.toLocaleString()} L/day`],
              ['Rounded audit estimate', `${CAMPUS_AUDIT_PROFILE.landscapingDemandLitresPerDay.toLocaleString()} L/day`],
            ].map(([label, value]) => (
              <div className="col-12 col-md-4" key={label}>
                <div className="p-3 rounded-3 border bg-light h-100">
                  <div className="text-muted" style={{ fontSize: '0.68rem' }}>{label}</div>
                  <div className="fw-bold text-success font-display mt-1">{value}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ── USER & AUDITOR IDENTIFICATION BANNER ── */}
      <div className="dash-card mb-4" style={{
        background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.04) 0%, rgba(16, 185, 129, 0.04) 100%)',
        border: '1px solid rgba(2, 132, 199, 0.2)'
      }}>
        <div className="row g-3 align-items-center">
          <div className="col-12 col-md-7">
            <div className="d-flex align-items-center gap-3">
              <div className="p-2 rounded-circle text-white d-flex align-items-center justify-content-center"
                style={{ background: 'linear-gradient(135deg, #0284C7, #4F46E5)', width: 48, height: 48, boxShadow: '0 4px 14px rgba(2, 132, 199, 0.3)' }}>
                <UserCheck size={24} />
              </div>
              <div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <h6 className="fw-bold text-dark mb-0 font-display" style={{ fontSize: '1.05rem' }}>
                    {auditorInfo.name}
                  </h6>
                  <span className="badge bg-primary-subtle text-primary border" style={{ fontSize: '0.68rem' }}>
                    Authorized Chief Auditor
                  </span>
                  <span className="badge bg-success-subtle text-success" style={{ fontSize: '0.68rem' }}>
                    {auditorInfo.stampCode}
                  </span>
                </div>
                <div className="text-muted mt-1" style={{ fontSize: '0.75rem' }}>
                  {auditorInfo.department} · Auditor License ID: <strong>{auditorInfo.id}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-md-5">
            <div className="p-2 px-3 rounded-3 bg-white border d-flex justify-content-between align-items-center">
              <div>
                <span className="text-muted d-block" style={{ fontSize: '0.68rem' }}>Audit Verification Stamp:</span>
                <span className="fw-bold text-dark d-flex align-items-center gap-1" style={{ fontSize: '0.75rem' }}>
                  <Hash size={12} className="text-primary" /> {auditorInfo.certHash.slice(0, 24)}...
                </span>
                <span className="text-muted" style={{ fontSize: '0.65rem' }}>Stamped: {auditorInfo.signedAt}</span>
              </div>
              <div className="text-end">
                {isAuditorSigned ? (
                  <span className="badge bg-success px-2 py-1 text-white d-flex align-items-center gap-1" style={{ fontSize: '0.72rem' }}>
                    <Check size={12} /> Digitally Signed
                  </span>
                ) : (
                  <button className="btn btn-sm btn-primary" onClick={handleSignAudit}>
                    Sign Report
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── REPORT CONFIGURATION & EXPORT ENGINE ── */}
      <div className="dash-card mb-4">
        <h5 className="dash-card-title mb-3">
          <FileSpreadsheet className="text-primary" size={20} />
          Report Configuration & Export Engine
        </h5>

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-dark fs-7">Select Report Type:</label>
            <select
              className="form-select"
              value={selectedReport}
              onChange={(e) => setSelectedReport(e.target.value)}
            >
              {REPORT_TYPES.map((rpt, idx) => (
                <option key={idx} value={rpt}>{rpt}</option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6">
            <label className="form-label fw-bold text-dark fs-7">Reporting Period:</label>
            <select
              className="form-select"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option value="TODAY">Today (Real-Time Ingestion)</option>
              <option value="YESTERDAY">Yesterday (24h Closed Log)</option>
              <option value="LAST_7_DAYS">Last 7 Days (Weekly Summary)</option>
              <option value="THIS_MONTH">Current Month (Monthly Audit)</option>
              <option value="ANNUAL">Academic Year 2025-2026</option>
            </select>
          </div>

          <div className="col-12 pt-3 border-top d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div className="text-muted fs-7">
              Official audit reports include cryptographic timestamp, certified flow balance, and auditor identification.
            </div>

            <div className="d-flex gap-2 flex-wrap">
              <button
                className="btn btn-outline-danger d-flex align-items-center gap-2 px-3 fw-semibold"
                style={{ fontSize: '0.78rem' }}
                onClick={() => handleExport('pdf')}
              >
                <FileText size={15} /> Export PDF
              </button>
              <button
                className="btn btn-outline-success d-flex align-items-center gap-2 px-3 fw-semibold"
                style={{ fontSize: '0.78rem' }}
                onClick={() => handleExport('excel')}
              >
                <FileSpreadsheet size={15} /> Export Excel (.xlsx)
              </button>
              <button
                className="btn btn-primary d-flex align-items-center gap-2 px-3 fw-semibold"
                style={{ fontSize: '0.78rem' }}
                onClick={() => handleExport('csv')}
              >
                <Download size={15} /> Download CSV
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── KEY AUDIT EXECUTIVE SCORECARD ── */}
      <div className="row g-2 mb-4">
        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <Droplets size={12} className="text-primary me-1" /> Campus Water Audited
            </span>
            <div className="font-display fw-bold text-dark mt-1" style={{ fontSize: '1.3rem' }}>
              {(totalActual / 1000).toFixed(1)} <span style={{ fontSize: '0.74rem' }}>kL</span>
            </div>
            <span className={`badge ${totalVariance > 0 ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'} mt-1`} style={{ fontSize: '0.64rem' }}>
              {totalVariance > 0 ? `+${(totalVariance / 1000).toFixed(1)}k L Over Baseline` : 'Within Nominal Plan'}
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <Sparkles size={12} className="text-success me-1" /> Recycled Water Substituted
            </span>
            <div className="font-display fw-bold text-success mt-1" style={{ fontSize: '1.3rem' }}>
              {(totalRecycled / 1000).toFixed(0)} <span style={{ fontSize: '0.74rem' }}>kL / day</span>
            </div>
            <span className="badge bg-success-subtle text-success mt-1" style={{ fontSize: '0.64rem' }}>
              100% Non-Potable Demand
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <Award size={12} className="text-info me-1" /> Water Circularity Index
            </span>
            <div className="font-display fw-bold text-info mt-1" style={{ fontSize: '1.3rem' }}>
              78.4%
            </div>
            <span className="badge bg-info-subtle text-info mt-1" style={{ fontSize: '0.64rem' }}>
              Tier-1 Circular Campus
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <ShieldCheck size={12} className="text-success me-1" /> Regulatory Compliance
            </span>
            <div className="font-display fw-bold text-success mt-1" style={{ fontSize: '1.3rem' }}>
              Grade A+
            </div>
            <span className="badge bg-success-subtle text-success mt-1" style={{ fontSize: '0.64rem' }}>
              CPCB Permissible Limits
            </span>
          </div>
        </div>
      </div>

      {/* ── REPORT DETAIL TABS ── */}
      <div className="d-flex gap-2 flex-wrap mb-3">
        {[
          { id: 'preview', label: 'Visual Audit Balance', icon: TrendingUp },
          { id: 'table', label: 'Detailed Ledger Table', icon: Layers },
          { id: 'certificate', label: 'Official Audit Certificate Preview', icon: Stamp },
          { id: 'esg', label: 'SDG 6 & ESG Compliance', icon: Award },
        ].map(t => {
          const TIcon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              className="btn btn-sm d-flex align-items-center gap-1 fw-semibold"
              style={{
                fontSize: '0.74rem', borderRadius: 50, padding: '0.35rem 0.95rem',
                background: activeTab === t.id ? '#0284C7' : 'rgba(2,132,199,0.06)',
                color: activeTab === t.id ? '#fff' : '#0284C7',
                border: `1px solid ${activeTab === t.id ? '#0284C7' : 'rgba(2,132,199,0.2)'}`,
                boxShadow: activeTab === t.id ? '0 4px 12px rgba(2,132,199,0.25)' : 'none'
              }}
              onClick={() => setActiveTab(t.id)}
            >
              <TIcon size={13} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* ── TAB 1: VISUAL AUDIT BALANCE & CHARTS ── */}
      {activeTab === 'preview' && (
        <div className="row g-4 animate-fade-in mb-4">
          {/* Left: Water Supply Sources */}
          <div className="col-12 col-lg-5">
            <div className="dash-card h-100">
              <h6 className="fw-bold text-dark mb-1 font-display" style={{ fontSize: '0.9rem' }}>
                Campus Water Source Inflow Audit
              </h6>
              <div className="text-muted mb-3" style={{ fontSize: '0.74rem' }}>
                Breakdown of verified telemetry inputs entering campus storage.
              </div>

              <div style={{ width: '100%', height: 220 }}>
                <ResponsiveContainer>
                  <BarChart data={WATER_BALANCE_DATA} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                    <XAxis type="number" tick={{ fontSize: 10, fill: '#64748B' }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                    <YAxis dataKey="source" type="category" width={110} tick={{ fontSize: 10, fill: '#475569' }} />
                    <Tooltip content={<ReportTooltip />} />
                    <Bar dataKey="inflowL" name="Volume (L)" radius={[0, 4, 4, 0]}>
                      {WATER_BALANCE_DATA.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="pt-2 border-top">
                {WATER_BALANCE_DATA.map((item, i) => (
                  <div key={i} className="d-flex justify-content-between align-items-center py-1" style={{ fontSize: '0.74rem' }}>
                    <span className="d-flex align-items-center gap-2">
                      <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: item.color }}></span>
                      {item.source}
                    </span>
                    <span className="fw-bold text-dark">{item.inflowL.toLocaleString()} L ({item.pct}%)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Actual vs Baseline By Category */}
          <div className="col-12 col-lg-7">
            <div className="dash-card h-100">
              <h6 className="fw-bold text-dark mb-1 font-display" style={{ fontSize: '0.9rem' }}>
                Bhavan Consumption vs Regulatory Baseline
              </h6>
              <div className="text-muted mb-3" style={{ fontSize: '0.74rem' }}>
                Comparison of actual meter readings against allocated quota per academic/residential block.
              </div>

              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={blocks.slice(0, 10)} margin={{ top: 10, right: 10, left: 0, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                    <XAxis dataKey="shortCode" tick={{ fontSize: 10, fill: '#64748B' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748B' }} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                    <Tooltip content={<ReportTooltip />} />
                    <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: '0.74rem', paddingBottom: 6 }} />
                    <Bar dataKey="currentConsumption" name="Audited Consumption (L)" fill="#0284C7" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expectedConsumption" name="Baseline Target (L)" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: DETAILED LEDGER TABLE ── */}
      {activeTab === 'table' && (
        <div className="dash-card mb-4 animate-fade-in">
          <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
            <div className="d-flex align-items-center gap-2">
              <div className="input-group input-group-sm" style={{ width: '260px' }}>
                <span className="input-group-text bg-light border-end-0">
                  <Search size={14} className="text-muted" />
                </span>
                <input
                  type="text"
                  className="form-control bg-light border-start-0"
                  placeholder="Search block or category..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  style={{ fontSize: '0.78rem' }}
                />
              </div>
            </div>

            <span className="text-muted" style={{ fontSize: '0.74rem' }}>
              Showing {filteredBlocks.length} verified facility audit records
            </span>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0" style={{ fontSize: '0.78rem' }}>
              <thead className="table-light">
                <tr>
                  <th>Facility / Bhavan</th>
                  <th>Category</th>
                  <th className="text-end">Actual Ingestion</th>
                  <th className="text-end">Baseline Quota</th>
                  <th className="text-end">Variance (L)</th>
                  <th className="text-center">Compliance</th>
                  <th className="text-center">Auditor Verification</th>
                </tr>
              </thead>
              <tbody>
                {filteredBlocks.map((b, idx) => {
                  const delta = b.currentConsumption - b.expectedConsumption;
                  const isOver = delta > 0;
                  return (
                    <tr key={idx}>
                      <td className="fw-bold text-dark">{b.code}</td>
                      <td>
                        <span className="badge bg-light text-secondary border">
                          {b.category || 'Academic'}
                        </span>
                      </td>
                      <td className="text-end fw-bold text-primary">{b.currentConsumption.toLocaleString()} L</td>
                      <td className="text-end text-muted">{b.expectedConsumption.toLocaleString()} L</td>
                      <td className={`text-end fw-bold ${isOver ? 'text-danger' : 'text-success'}`}>
                        {isOver ? `+${delta.toLocaleString()} L` : `${delta.toLocaleString()} L`}
                      </td>
                      <td className="text-center">
                        <span className={`badge ${b.status === 'Critical' ? 'bg-danger' : b.status === 'Warning' ? 'bg-warning text-dark' : 'bg-success'}`}>
                          {b.status || 'Grade-A'}
                        </span>
                      </td>
                      <td className="text-center">
                        <span className="text-success d-flex align-items-center justify-content-center gap-1" style={{ fontSize: '0.7rem' }}>
                          <CheckCircle2 size={13} /> {auditorInfo.id}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB 3: OFFICIAL AUDIT CERTIFICATE PREVIEW ── */}
      {activeTab === 'certificate' && (
        <div className="dash-card mb-4 animate-fade-in p-4" style={{
          background: '#FFFFFF',
          border: '2px solid #E2E8F0',
          boxShadow: '0 12px 32px rgba(0,0,0,0.06)'
        }}>
          {/* Certificate Header */}
          <div className="text-center border-bottom pb-4 mb-4">
            <div className="d-flex justify-content-center align-items-center gap-2 mb-2">
              <div className="p-2 rounded-circle bg-primary text-white">
                <Building2 size={24} />
              </div>
              <h4 className="fw-bold text-dark mb-0 font-display">ADITYA UNIVERSITY</h4>
            </div>
            <div className="text-muted fw-semibold" style={{ fontSize: '0.84rem', letterSpacing: '0.05em' }}>
              DIRECTORATE OF ENVIRONMENTAL SUSTAINABILITY & WATER RESOURCES
            </div>
            <div className="text-secondary mt-1" style={{ fontSize: '0.74rem' }}>
              Official Comprehensive Campus Water Audit & Environmental Compliance Certificate
            </div>
          </div>

          {/* Certificate Body */}
          <div className="row g-4 my-2">
            <div className="col-12 col-md-6">
              <div className="p-3 rounded-3 bg-light border">
                <span className="text-muted d-block" style={{ fontSize: '0.7rem' }}>Certificate Reference:</span>
                <strong className="text-dark">CERT-WATERGUARD-2026-NOV-0941</strong>
                <div className="mt-2 text-muted" style={{ fontSize: '0.74rem' }}>
                  Audited Period: <strong>{dateRange === 'TODAY' ? 'Current Day Telemetry' : dateRange}</strong>
                </div>
                <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                  Campus Facilities Covered: <strong>18 Bhavans & Residential Dorms</strong>
                </div>
              </div>
            </div>

            <div className="col-12 col-md-6">
              <div className="p-3 rounded-3 bg-light border">
                <span className="text-muted d-block" style={{ fontSize: '0.7rem' }}>CPCB Compliance Grade:</span>
                <span className="badge bg-success px-3 py-2 fs-6">GRADE A+ (FULL COMPLIANCE)</span>
                <div className="mt-2 text-muted" style={{ fontSize: '0.74rem' }}>
                  Effluent BOD: <strong>8.5 mg/L</strong> (Limit: &lt; 10 mg/L) · TSS: <strong>8.2 mg/L</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Statement */}
          <p className="text-dark my-4" style={{ fontSize: '0.82rem', lineHeight: 1.6 }}>
            This is to officially certify that the water distribution, STP recycled substitution, RO drinking purification,
            and nocturnal flow surveillance for <strong>Aditya University Main Campus</strong> have been thoroughly inspected
            via automated 1 Hz Modbus telemetry and physical sensor validation. The campus complies fully with Central Pollution
            Control Board (CPCB) standards and ISO 14001:2015 environmental sustainability guidelines.
          </p>

          {/* Signature Block */}
          <div className="row pt-4 mt-4 border-top text-center align-items-end">
            <div className="col-4">
              <div className="text-dark fw-bold font-display" style={{ fontSize: '0.85rem' }}>{auditorInfo.name}</div>
              <div className="text-muted" style={{ fontSize: '0.7rem' }}>{auditorInfo.role}</div>
              <div className="text-success fw-semibold mt-1" style={{ fontSize: '0.68rem' }}>✓ Verified Signature</div>
            </div>

            <div className="col-4">
              <div className="d-flex justify-content-center">
                <div className="p-2 border rounded-3 bg-light d-inline-block">
                  <QrCode size={36} className="text-primary" />
                </div>
              </div>
              <div className="text-muted mt-1" style={{ fontSize: '0.65rem' }}>Scan to Verify Authenticity</div>
            </div>

            <div className="col-4">
              <div className="text-dark fw-bold font-display" style={{ fontSize: '0.85rem' }}>Campus Registrar & Chancellor</div>
              <div className="text-muted" style={{ fontSize: '0.7rem' }}>Aditya University Directorate</div>
              <div className="text-success fw-semibold mt-1" style={{ fontSize: '0.68rem' }}>✓ Official Seal Affixed</div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 4: SDG 6 & ESG COMPLIANCE ── */}
      {activeTab === 'esg' && (
        <div className="dash-card mb-4 animate-fade-in">
          <h6 className="fw-bold text-dark mb-1 font-display" style={{ fontSize: '0.9rem' }}>
            United Nations SDG 6 & ESG Sustainability Progress
          </h6>
          <div className="text-muted mb-4" style={{ fontSize: '0.74rem' }}>
            Quantitative alignment with UN Sustainable Development Goal 6 (Clean Water and Sanitation).
          </div>

          <div className="row g-3">
            {SDG_COMPLIANCE.map((item, idx) => (
              <div key={idx} className="col-12 col-md-6">
                <div className="p-3 rounded-3 border bg-light h-100">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-bold text-dark" style={{ fontSize: '0.84rem' }}>{item.goal}</span>
                    <span className="badge bg-success-subtle text-success" style={{ fontSize: '0.68rem' }}>{item.status}</span>
                  </div>

                  <div className="d-flex justify-content-between align-items-baseline mt-2">
                    <div className="font-display fw-bold text-success" style={{ fontSize: '1.25rem' }}>
                      {item.score}%
                    </div>
                    <span className="text-muted" style={{ fontSize: '0.72rem' }}>Target: {item.target}%</span>
                  </div>

                  <div className="progress mt-2 mb-2" style={{ height: '6px' }}>
                    <div className="progress-bar bg-success" style={{ width: `${item.score}%` }}></div>
                  </div>

                  <div className="text-muted" style={{ fontSize: '0.72rem' }}>{item.note}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;
