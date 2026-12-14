import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Droplet,
  Droplets,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Zap,
  Gauge,
  Activity,
  Sparkles,
  RefreshCw,
  BarChart3,
  Layers,
  Award,
  ArrowUpRight,
  Flame,
  Filter,
  Check,
  TrendingUp,
  Cpu,
  Info
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import confetti from 'canvas-confetti';
import { useSimulator } from '../../context/SimulatorContext';

const CustomChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 rounded-3 shadow-lg border border-light" style={{ fontSize: '0.82rem' }}>
        <div className="fw-bold text-dark mb-1">{label}</div>
        {payload.map((entry, index) => (
          <div key={`item-${index}`} className="d-flex align-items-center justify-content-between gap-3 my-1">
            <span style={{ color: entry.color, fontWeight: 600 }}>{entry.name}:</span>
            <span className="fw-bold text-dark">{entry.value ? entry.value.toLocaleString() : '0'} L</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const ROWaterAnalysis = () => {
  const { roData, toggleROSecondaryDiverter } = useSimulator();
  const [activeTab, setActiveTab] = useState('mass-balance'); // 'mass-balance', 'purity', 'circular', 'ai-zld'
  const [isDiverting, setIsDiverting] = useState(false);
  const navigate = useNavigate();

  const handleToggleDiverter = () => {
    setIsDiverting(true);
    setTimeout(() => {
      toggleROSecondaryDiverter();
      setIsDiverting(false);
      if (!roData.secondaryDiverterActive) {
        try {
          confetti({
            particleCount: 70,
            spread: 60,
            origin: { y: 0.6 }
          });
        } catch {
          // ignore if canvas-confetti is not loaded
        }
      }
    }, 400);
  };

  // Safe fallbacks from roData
  const inputLitres = roData?.inputLitres || 120000;
  const drinkingLitres = roData?.drinkingWaterLitres || 80000;
  const rejectLitres = roData?.rejectWaterLitres || 40000;
  const recoveredLitres = roData?.recoveredRejectLitres || 32000;
  const unrecoveredLitres = roData?.unrecoveredRejectLitres || 8000;
  const recoveryPct = roData?.recoveryRatePct || 80.0;
  const inletTds = roData?.tdsInlet || 850;
  const outletTds = roData?.tdsOutlet || 65;
  const rejectTds = roData?.tdsReject || 2150;
  const filterHealth = roData?.filtersHealthPct || 88;
  const flowRate = roData?.pumpFlowRateLpm || 50.0;
  const membranePressure = roData?.membranePressureBar || 14.2;
  const distribution = roData?.distribution || {
    toiletFlushing: 18000,
    busWashing: 8000,
    gardeningDustSuppression: 6000,
    unrecoveredDrain: 8000,
  };
  const hourlyTrend = roData?.hourlyTrend || [];
  const isZldActive = roData?.secondaryDiverterActive;

  // Salt rejection efficiency = ((inlet - outlet) / inlet) * 100
  const saltRejectionEfficiency = (((inletTds - outletTds) / inletTds) * 100).toFixed(1);

  // Potable recovery yield = (drinking / input) * 100
  const drinkingYieldPct = ((drinkingLitres / inputLitres) * 100).toFixed(1);

  return (
    <div className="dash-card mb-4 overflow-hidden border border-primary border-opacity-20 shadow-sm">
      {/* ── Top Header Bar ────────────────────────────────────────── */}
      <div className="dash-card-header flex-wrap gap-3 pb-3 border-bottom border-light">
        <div className="d-flex align-items-center gap-3">
          <div 
            className="p-2 rounded-3 text-white shadow-sm d-flex align-items-center justify-content-center"
            style={{ 
              background: 'linear-gradient(135deg, #0284C7 0%, #06B6D4 100%)',
              width: 44, 
              height: 44 
            }}
          >
            <Droplets size={24} />
          </div>
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h5 className="dash-card-title mb-0 font-display fw-bold" style={{ fontSize: '1.15rem' }}>
                RO Drinking Water & Circular Reject Recovery Analysis
              </h5>
              <span className="badge" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#0891B2', border: '1px solid rgba(6, 182, 212, 0.3)' }}>
                SDG 6.3 & 6.4 Clean Water
              </span>
            </div>
            <div className="text-muted fs-7 mt-1">
              Multi-stage reverse osmosis mass balance, real-time potable purity standards, and circular reject brine recovery.
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span className="data-origin-badge badge-live">
            <span className="pulse-dot"></span> Live TDS & Flow Sensors
          </span>
          <button
            onClick={() => navigate('/ro-water')}
            className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1.5 px-3 py-1.5 fw-semibold"
            style={{ borderRadius: '50px', fontSize: '0.8rem' }}
          >
            Full RO Systems
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* ── 4 Primary Metric Cards ─────────────────────────────────── */}
      <div className="p-3 bg-light bg-opacity-40 border-bottom">
        <div className="row g-3">
          {/* Card 1: Raw Water Input */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-muted fs-7 fw-semibold text-uppercase">RO Raw Water Inflow</span>
                <span className="badge bg-secondary-subtle text-secondary" style={{ fontSize: '0.7rem' }}>Borewell Sump</span>
              </div>
              <div className="fs-3 fw-bold font-display text-dark">{inputLitres.toLocaleString()} L</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Inlet TDS (Ground):</span>
                <span className="fw-bold text-dark">{inletTds} ppm</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Feed Pump: <span className="fw-semibold text-primary">{flowRate} L/min</span> @ {membranePressure} bar
              </div>
            </div>
          </div>

          {/* Card 2: Purified Drinking Water */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border border-success border-opacity-40 h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-success fs-7 fw-semibold text-uppercase">Purified Drinking Water</span>
                <span className="badge bg-success-subtle text-success" style={{ fontSize: '0.7rem' }}>
                  <Check size={11} className="me-1" />
                  Potable
                </span>
              </div>
              <div className="fs-3 fw-bold font-display text-success">{drinkingLitres.toLocaleString()} L</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Outlet TDS (Safe):</span>
                <span className="fw-bold text-success">{outletTds} ppm (BIS &lt; 300)</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Yield: <span className="fw-semibold text-success">{drinkingYieldPct}%</span> of raw inlet
              </div>
            </div>
          </div>

          {/* Card 3: Total Reject Stream */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border border-warning border-opacity-40 h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-warning-emphasis fs-7 fw-semibold text-uppercase">Total Reject Brine</span>
                <span className="badge bg-warning-subtle text-warning-emphasis" style={{ fontSize: '0.7rem' }}>Concentrated</span>
              </div>
              <div className="fs-3 fw-bold font-display text-warning-emphasis">{rejectLitres.toLocaleString()} L</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Reject Stream TDS:</span>
                <span className="fw-bold text-warning-emphasis">{rejectTds} ppm</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Brine volume: <span className="fw-semibold">33.3%</span> of intake flow
              </div>
            </div>
          </div>

          {/* Card 4: Circular Reject Recovery */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className={`p-3 rounded-3 border h-100 shadow-2xs ${isZldActive ? 'bg-success bg-opacity-10 border-success' : 'bg-white border-primary border-opacity-40'}`}>
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="fs-7 fw-semibold text-uppercase" style={{ color: isZldActive ? '#15803D' : '#0284C7' }}>
                  Circular Reject Reused
                </span>
                <span className={`badge ${isZldActive ? 'bg-success text-white' : 'bg-info-subtle text-info-emphasis'}`} style={{ fontSize: '0.7rem' }}>
                  {isZldActive ? '100% ZLD Active' : '80% Diverted'}
                </span>
              </div>
              <div className="fs-3 fw-bold font-display" style={{ color: isZldActive ? '#15803D' : '#0284C7' }}>
                {recoveredLitres.toLocaleString()} L
              </div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Unrecovered Drain:</span>
                <span className={`fw-bold ${unrecoveredLitres === 0 ? 'text-success' : 'text-danger'}`}>
                  {unrecoveredLitres.toLocaleString()} L
                </span>
              </div>
              <div className="mt-2 fs-7 text-muted">
                Circular Recovery Rate: <span className="fw-bold" style={{ color: '#0891B2' }}>{recoveryPct.toFixed(1)}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Multi-Stage Mass Balance Flow Diagram (Visual Pipeline) ── */}
      <div className="p-4 bg-white border-bottom">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="d-flex align-items-center gap-2">
            <Layers size={17} className="text-primary" />
            <span className="fw-bold font-display text-dark" style={{ fontSize: '0.92rem' }}>
              RO Process Mass Balance & Circular Diversion Flow
            </span>
          </div>
          <span className="text-muted fs-7">Membrane Salt Rejection: <strong className="text-success">{saltRejectionEfficiency}%</strong></span>
        </div>

        <div className="p-3 rounded-4" style={{ background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)', border: '1px solid #E2E8F0' }}>
          <div className="row g-3 align-items-center text-center">
            {/* Step 1: Input */}
            <div className="col-12 col-md-3">
              <div className="p-3 bg-white rounded-3 border shadow-2xs h-100">
                <span className="badge bg-secondary-subtle text-secondary mb-1" style={{ fontSize: '0.68rem' }}>STAGE 1: FEED</span>
                <div className="fw-bold text-dark fs-6 mt-1">Raw Water Intake</div>
                <div className="fs-4 fw-bold font-display text-primary mt-1">{inputLitres.toLocaleString()} L</div>
                <div className="text-muted fs-7 mt-1">TDS: {inletTds} ppm</div>
                <div className="text-secondary fs-7" style={{ fontSize: '0.72rem' }}>Borewell &amp; Central Sump</div>
              </div>
            </div>

            {/* Arrow 1 */}
            <div className="col-12 col-md-1 d-none d-md-flex justify-content-center">
              <div className="p-2 rounded-circle bg-white border shadow-2xs text-muted">➔</div>
            </div>

            {/* Step 2: RO Skid */}
            <div className="col-12 col-md-4">
              <div className="p-3 rounded-3 shadow-sm text-white h-100" style={{ background: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)' }}>
                <span className="badge bg-white text-primary mb-1" style={{ fontSize: '0.68rem' }}>STAGE 2: FILTRATION</span>
                <div className="fw-bold fs-6 mt-1">High-Pressure RO Unit</div>
                <div className="fs-7 opacity-90 mt-1">Polyamide TFC Spiral Membranes</div>
                <div className="d-flex justify-content-center align-items-center gap-3 mt-2 pt-2 border-top border-white border-opacity-25 fs-7">
                  <span>Membrane Health: <strong>{filterHealth}%</strong></span>
                  <span>Pressure: <strong>{membranePressure} bar</strong></span>
                </div>
              </div>
            </div>

            {/* Arrow 2 */}
            <div className="col-12 col-md-1 d-none d-md-flex justify-content-center">
              <div className="p-2 rounded-circle bg-white border shadow-2xs text-muted">➔</div>
            </div>

            {/* Step 3: Split Outputs */}
            <div className="col-12 col-md-3">
              <div className="d-flex flex-column gap-2 h-100 justify-content-center">
                {/* Potable Stream */}
                <div className="p-2.5 rounded-3 bg-white border border-success border-opacity-50 shadow-2xs text-start">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="text-success fw-bold fs-7">🚰 Drinking Output</span>
                    <span className="badge bg-success-subtle text-success" style={{ fontSize: '0.65rem' }}>{outletTds} ppm</span>
                  </div>
                  <div className="fw-bold text-dark fs-6 mt-1">{drinkingLitres.toLocaleString()} L</div>
                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>Bhavan Coolers &amp; Dining Hall</div>
                </div>

                {/* Reject Stream */}
                <div className={`p-2.5 rounded-3 border shadow-2xs text-start ${isZldActive ? 'bg-success bg-opacity-10 border-success' : 'bg-white border-warning border-opacity-50'}`}>
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-bold fs-7" style={{ color: isZldActive ? '#15803D' : '#D97706' }}>
                      ♻️ Recovered Reject
                    </span>
                    <span className="badge bg-primary-subtle text-primary" style={{ fontSize: '0.65rem' }}>{recoveryPct.toFixed(0)}%</span>
                  </div>
                  <div className="fw-bold text-dark fs-6 mt-1">{recoveredLitres.toLocaleString()} L</div>
                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                    {unrecoveredLitres === 0 ? '100% Zero Liquid Discharge' : `${unrecoveredLitres.toLocaleString()} L unrecovered`}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Interactive Deep-Dive Analytics Tabs ──────────────────── */}
      <div className="p-4 bg-white">
        {/* Nav Tabs */}
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4 border-bottom pb-2">
          <ul className="nav nav-pills gap-2">
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'mass-balance' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('mass-balance')}
              >
                <BarChart3 size={15} />
                Hourly Flow Kinetics
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'purity' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('purity')}
              >
                <ShieldCheck size={15} />
                Water Purity &amp; TDS Analytics
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'circular' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('circular')}
              >
                <RefreshCw size={15} />
                Reject Diversion Breakdown
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'ai-zld' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('ai-zld')}
              >
                <Sparkles size={15} />
                AI Zero-Liquid Discharge ({isZldActive ? '100%' : '80%'})
              </button>
            </li>
          </ul>

          <div className="text-muted fs-7">
            <Activity size={13} className="text-primary me-1" />
            Telemetry updated live
          </div>
        </div>

        {/* ── TAB 1: Hourly Flow Kinetics ─────────────────────────── */}
        {activeTab === 'mass-balance' && (
          <div className="animate-fade-in">
            <div className="row g-4 align-items-center mb-3">
              <div className="col-12 col-lg-8">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fw-semibold text-dark fs-7">24-Hour Production &amp; Recovery Profile</span>
                  <div className="d-flex align-items-center gap-3 fs-7">
                    <span className="d-flex align-items-center gap-1">
                      <span className="rounded-circle" style={{ width: 8, height: 8, background: '#0284C7' }}></span>
                      Raw Inflow
                    </span>
                    <span className="d-flex align-items-center gap-1">
                      <span className="rounded-circle" style={{ width: 8, height: 8, background: '#10B981' }}></span>
                      Purified Drinking
                    </span>
                    <span className="d-flex align-items-center gap-1">
                      <span className="rounded-circle" style={{ width: 8, height: 8, background: '#06B6D4' }}></span>
                      Recovered Reject
                    </span>
                  </div>
                </div>

                <div style={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={hourlyTrend} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                      <defs>
                        <linearGradient id="roInflowGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0284C7" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#0284C7" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="roDrinkingGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.5} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="roRecoveredGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748B' }} stroke="#CBD5E1" />
                      <YAxis tick={{ fontSize: 11, fill: '#64748B' }} stroke="#CBD5E1" />
                      <Tooltip content={<CustomChartTooltip />} />
                      <Area type="monotone" dataKey="input" name="Raw Input" stroke="#0284C7" strokeWidth={2} fillOpacity={1} fill="url(#roInflowGrad)" />
                      <Area type="monotone" dataKey="drinking" name="Drinking Water" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#roDrinkingGrad)" />
                      <Area type="monotone" dataKey="recovered" name="Recovered Reject" stroke="#06B6D4" strokeWidth={2} fillOpacity={1} fill="url(#roRecoveredGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="col-12 col-lg-4">
                <div className="bg-light p-3.5 rounded-3 border h-100">
                  <h6 className="fw-bold text-dark font-display mb-3">Operating Insights</h6>

                  <div className="mb-3 pb-2 border-bottom">
                    <div className="text-muted fs-7">Peak Drinking Demand Window</div>
                    <div className="fw-bold text-dark fs-6 mt-0.5">10:00 AM – 02:00 PM</div>
                    <div className="text-muted fs-7">Class breaks &amp; lunch hour surge in Bhaskar &amp; Bill Gates Bhavans.</div>
                  </div>

                  <div className="mb-3 pb-2 border-bottom">
                    <div className="text-muted fs-7">Specific Energy Consumption</div>
                    <div className="fw-bold text-dark fs-6 mt-0.5">0.35 kWh / 1,000 L Purified</div>
                    <div className="text-success fs-7">
                      <TrendingUp size={12} className="me-1" />
                      14% more energy efficient than campus benchmark
                    </div>
                  </div>

                  <div>
                    <div className="text-muted fs-7">Daily Ground Extraction Offset</div>
                    <div className="fw-bold text-primary fs-6 mt-0.5">{recoveredLitres.toLocaleString()} L saved daily</div>
                    <div className="text-muted fs-7">Secondary reject water displaces borewell extraction for sanitation.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: Water Purity & TDS Analytics ─────────────────── */}
        {activeTab === 'purity' && (
          <div className="animate-fade-in">
            <div className="row g-4">
              <div className="col-12 col-lg-7">
                <h6 className="fw-bold text-dark font-display mb-3">TDS Multi-Point Spectrometry (ppm)</h6>
                
                {/* Visual Comparative TDS Scale */}
                <div className="p-3 bg-light rounded-3 border mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-1 fs-7">
                    <span className="fw-semibold text-dark">Purified Outlet Drinking Water</span>
                    <span className="badge bg-success">{outletTds} ppm (Optimal: 50–150)</span>
                  </div>
                  <div className="progress mb-3" style={{ height: 10 }}>
                    <div className="progress-bar bg-success" style={{ width: `${(outletTds / 2500) * 100}%` }}></div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-1 fs-7">
                    <span className="fw-semibold text-dark">Raw Borewell Ground Input</span>
                    <span className="badge bg-secondary">{inletTds} ppm</span>
                  </div>
                  <div className="progress mb-3" style={{ height: 10 }}>
                    <div className="progress-bar bg-secondary" style={{ width: `${(inletTds / 2500) * 100}%` }}></div>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-1 fs-7">
                    <span className="fw-semibold text-dark">Concentrated Reject Brine</span>
                    <span className="badge bg-warning text-dark">{rejectTds} ppm</span>
                  </div>
                  <div className="progress" style={{ height: 10 }}>
                    <div className="progress-bar bg-warning" style={{ width: `${(rejectTds / 2500) * 100}%` }}></div>
                  </div>

                  <div className="d-flex justify-content-between text-muted fs-7 mt-2" style={{ fontSize: '0.7rem' }}>
                    <span>0 ppm (Pure H2O)</span>
                    <span>300 ppm (BIS Ideal Cap)</span>
                    <span>500 ppm (WHO Max Potable)</span>
                    <span>2,500 ppm (Brine)</span>
                  </div>
                </div>

                <div className="alert alert-success d-flex align-items-center gap-2 mb-0 py-2 fs-7">
                  <CheckCircle2 size={18} className="text-success flex-shrink-0" />
                  <div>
                    <strong>Certified Potable Water (IS 10500:2012 Compliant):</strong> Continuous automated TDS, turbidity, and pH sensing verify complete microbiological and mineral safety for all 25,650 campus members.
                  </div>
                </div>
              </div>

              <div className="col-12 col-lg-5">
                <h6 className="fw-bold text-dark font-display mb-3">Key Chemistry Parameters</h6>
                <div className="row g-2">
                  <div className="col-6">
                    <div className="p-3 bg-white rounded-3 border text-center">
                      <div className="text-muted fs-7">pH Level</div>
                      <div className="fs-4 fw-bold text-success font-display">7.2</div>
                      <div className="badge bg-success-subtle text-success fs-7" style={{ fontSize: '0.68rem' }}>Neutral / Ideal</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-3 bg-white rounded-3 border text-center">
                      <div className="text-muted fs-7">Turbidity</div>
                      <div className="fs-4 fw-bold text-primary font-display">0.28 <span className="fs-7">NTU</span></div>
                      <div className="badge bg-primary-subtle text-primary fs-7" style={{ fontSize: '0.68rem' }}>&lt; 1.0 NTU Standard</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-3 bg-white rounded-3 border text-center">
                      <div className="text-muted fs-7">Hardness (as CaCO3)</div>
                      <div className="fs-4 fw-bold text-dark font-display">18 <span className="fs-7">mg/L</span></div>
                      <div className="badge bg-secondary-subtle text-secondary fs-7" style={{ fontSize: '0.68rem' }}>Soft Potable Water</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-3 bg-white rounded-3 border text-center">
                      <div className="text-muted fs-7">Membrane Health</div>
                      <div className="fs-4 fw-bold font-display" style={{ color: filterHealth >= 80 ? '#10B981' : '#F59E0B' }}>
                        {filterHealth}%
                      </div>
                      <div className="badge bg-success-subtle text-success fs-7" style={{ fontSize: '0.68rem' }}>Clean / Nominal</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 3: Reject Diversion Breakdown ───────────────────── */}
        {activeTab === 'circular' && (
          <div className="animate-fade-in">
            <div className="row g-4 align-items-center">
              <div className="col-12 col-md-6">
                <h6 className="fw-bold text-dark font-display mb-3">Reject Water Sinks &amp; Utilization</h6>
                
                <div className="space-y-3">
                  {/* Sink 1 */}
                  <div className="p-3 bg-light rounded-3 border">
                    <div className="d-flex justify-content-between align-items-center mb-1 fs-7">
                      <span className="fw-bold text-dark">🚽 Toilet Dual-Flush Systems</span>
                      <span className="fw-bold text-primary">{distribution.toiletFlushing.toLocaleString()} L ({((distribution.toiletFlushing / rejectLitres) * 100).toFixed(0)}%)</span>
                    </div>
                    <div className="progress mb-1" style={{ height: 8 }}>
                      <div className="progress-bar bg-primary" style={{ width: `${(distribution.toiletFlushing / rejectLitres) * 100}%` }}></div>
                    </div>
                    <div className="text-muted fs-7" style={{ fontSize: '0.72rem' }}>Piped to ground/first floor washroom sumps in Bhaskar &amp; BGB.</div>
                  </div>

                  {/* Sink 2 */}
                  <div className="p-3 bg-light rounded-3 border">
                    <div className="d-flex justify-content-between align-items-center mb-1 fs-7">
                      <span className="fw-bold text-dark">🚌 Campus Bus &amp; Fleet Washing</span>
                      <span className="fw-bold text-info">{distribution.busWashing.toLocaleString()} L ({((distribution.busWashing / rejectLitres) * 100).toFixed(0)}%)</span>
                    </div>
                    <div className="progress mb-1" style={{ height: 8 }}>
                      <div className="progress-bar bg-info" style={{ width: `${(distribution.busWashing / rejectLitres) * 100}%` }}></div>
                    </div>
                    <div className="text-muted fs-7" style={{ fontSize: '0.72rem' }}>Automated high-pressure bus washing bay near Central Garage.</div>
                  </div>

                  {/* Sink 3 */}
                  <div className="p-3 bg-light rounded-3 border">
                    <div className="d-flex justify-content-between align-items-center mb-1 fs-7">
                      <span className="fw-bold text-dark">🌿 Dust Suppression &amp; Perimeter Grounds</span>
                      <span className="fw-bold text-success">{distribution.gardeningDustSuppression.toLocaleString()} L ({((distribution.gardeningDustSuppression / rejectLitres) * 100).toFixed(0)}%)</span>
                    </div>
                    <div className="progress mb-1" style={{ height: 8 }}>
                      <div className="progress-bar bg-success" style={{ width: `${(distribution.gardeningDustSuppression / rejectLitres) * 100}%` }}></div>
                    </div>
                    <div className="text-muted fs-7" style={{ fontSize: '0.72rem' }}>Perimeter pathway dust suppression and salt-tolerant arbor lines.</div>
                  </div>

                  {/* Sink 4: Unrecovered */}
                  <div className={`p-3 rounded-3 border ${unrecoveredLitres > 0 ? 'bg-danger-subtle bg-opacity-25 border-danger border-opacity-40' : 'bg-success-subtle bg-opacity-25 border-success border-opacity-40'}`}>
                    <div className="d-flex justify-content-between align-items-center mb-1 fs-7">
                      <span className={`fw-bold ${unrecoveredLitres > 0 ? 'text-danger' : 'text-success'}`}>
                        {unrecoveredLitres > 0 ? '⚠️ Unrecovered Discharge to Drain' : '✅ 100% Zero Liquid Discharge Reached'}
                      </span>
                      <span className={`fw-bold ${unrecoveredLitres > 0 ? 'text-danger' : 'text-success'}`}>
                        {unrecoveredLitres.toLocaleString()} L ({((unrecoveredLitres / rejectLitres) * 100).toFixed(0)}%)
                      </span>
                    </div>
                    <div className="progress mb-1" style={{ height: 8 }}>
                      <div className={`progress-bar ${unrecoveredLitres > 0 ? 'bg-danger' : 'bg-success'}`} style={{ width: `${(unrecoveredLitres / rejectLitres) * 100}%` }}></div>
                    </div>
                    <div className="text-muted fs-7" style={{ fontSize: '0.72rem' }}>
                      {unrecoveredLitres > 0 ? 'High-priority target for secondary divert valve activation.' : 'Zero brine lost to ground soaking pits.'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="p-4 bg-light rounded-4 border text-center">
                  <div className="mb-3">
                    <span className="badge px-3 py-1.5 fw-bold" style={{ background: '#0284C7', color: '#fff', fontSize: '0.78rem' }}>
                      CIRCULAR IMPACT
                    </span>
                  </div>
                  <h4 className="fw-bold font-display text-dark mb-1">
                    {recoveredLitres.toLocaleString()} L / Day
                  </h4>
                  <p className="text-muted fs-7 mb-3">Fresh Groundwater Conserved Through Reverse Osmosis Circular Redirection</p>

                  <div className="row g-2 text-start">
                    <div className="col-6">
                      <div className="p-2.5 bg-white rounded-3 border fs-7">
                        <span className="text-muted d-block">Monthly Saving</span>
                        <strong className="text-dark fs-6">₹1,28,000 / mo</strong>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="p-2.5 bg-white rounded-3 border fs-7">
                        <span className="text-muted d-block">Energy Saved</span>
                        <strong className="text-success fs-6">380 kWh / mo</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 4: AI Zero-Liquid Discharge (ZLD) Optimization ───── */}
        {activeTab === 'ai-zld' && (
          <div className="animate-fade-in">
            <div className={`dash-card p-4 border ${isZldActive ? 'border-success bg-success bg-opacity-10' : 'border-warning bg-warning bg-opacity-10'}`}>
              <div className="d-flex align-items-start justify-content-between flex-wrap gap-3">
                <div className="d-flex align-items-start gap-3">
                  <div className={`p-3 rounded-circle text-white shadow-sm flex-shrink-0 ${isZldActive ? 'bg-success' : 'bg-warning text-dark'}`}>
                    {isZldActive ? <CheckCircle2 size={26} /> : <Sparkles size={26} />}
                  </div>
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                      <h5 className="fw-bold text-dark mb-0 font-display">
                        {isZldActive ? 'Zero Liquid Discharge (ZLD) Mode: Active (100% Recovery)' : 'AI Recommendation: Eliminate 8,000 L Unrecovered Reject Discharge'}
                      </h5>
                      <span className={`badge ${isZldActive ? 'bg-success' : 'bg-warning text-dark'}`}>
                        {isZldActive ? '100% Diverted' : 'Optimization Potential'}
                      </span>
                    </div>

                    <p className="text-dark fs-7 mb-3" style={{ maxWidth: '650px' }}>
                      {isZldActive ? (
                        'Automated secondary divert bypass valve is OPEN. All 40,000 L of reject water is distributed to campus washroom flushes and fleet washing bays. Zero liquid discharge standard accomplished.'
                      ) : (
                        'Currently, 8,000 L of reject brine is unrecovered daily. Activating the motorized secondary divert bypass valve will re-channel this stream to Central Utility Cooling Towers and Academic flush sumps, saving ₹32,000/month.'
                      )}
                    </p>

                    <div className="d-flex flex-wrap gap-3 align-items-center">
                      <button
                        onClick={handleToggleDiverter}
                        disabled={isDiverting}
                        className={`btn btn-sm d-flex align-items-center gap-2 px-3.5 py-2 fw-semibold ${isZldActive ? 'btn-outline-danger' : 'btn-dark'}`}
                        style={{ borderRadius: '50px' }}
                      >
                        {isDiverting ? (
                          <>
                            <RefreshCw size={14} className="animate-spin" />
                            Actuating Valve Actuator...
                          </>
                        ) : isZldActive ? (
                          <>
                            <RefreshCw size={14} />
                            Reset Bypass to Baseline (80%)
                          </>
                        ) : (
                          <>
                            <Sparkles size={14} />
                            Engage Motorized Divert Valve (100% ZLD)
                          </>
                        )}
                      </button>

                      <span className="text-muted fs-7">
                        Current Valve Status: <strong className={isZldActive ? 'text-success' : 'text-warning-emphasis'}>{isZldActive ? 'OPEN (Secondary Flush)' : 'CLOSED (Baseline)'}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-3 border shadow-2xs text-end" style={{ minWidth: 160 }}>
                  <div className="text-muted fs-7">Target Recovery</div>
                  <div className="fs-3 fw-bold font-display text-success">100.0%</div>
                  <div className="text-muted fs-7 mt-1">ZLD Campus Mandate</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ROWaterAnalysis;
