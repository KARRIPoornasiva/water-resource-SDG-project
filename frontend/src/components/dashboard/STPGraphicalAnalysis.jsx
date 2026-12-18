import React, { useState } from 'react';
import {
  Recycle,
  Droplets,
  Trees,
  Bus,
  Compass,
  Building,
  Activity,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingDown,
  Gauge,
  Sliders,
  ShieldCheck,
  Zap,
  Layers,
  Sparkles,
  Info,
  RefreshCw,
  BarChart3,
  Flame,
  Check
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
  ResponsiveContainer,
  Cell
} from 'recharts';
import { useSimulator } from '../../context/SimulatorContext';

const CustomFlowTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 rounded-3 shadow-lg border border-light" style={{ fontSize: '0.82rem' }}>
        <div className="fw-bold text-dark mb-1">Time: {label}</div>
        {payload.map((entry, index) => (
          <div key={`entry-${index}`} className="d-flex justify-content-between gap-3 my-0.5" style={{ color: entry.color }}>
            <span>{entry.name}:</span>
            <strong>{entry.value ? entry.value.toLocaleString() : 0} L/h</strong>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const CustomSinkTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-3 rounded-3 shadow-lg border border-light" style={{ fontSize: '0.82rem' }}>
        <div className="fw-bold text-dark mb-1">{data.name}</div>
        <div className="text-muted fs-7 mb-1">{data.useCase}</div>
        <div className="d-flex justify-content-between gap-3 text-primary my-0.5">
          <span>Daily Allocation:</span>
          <strong>{data.volume.toLocaleString()} L</strong>
        </div>
        <div className="d-flex justify-content-between gap-3 text-success my-0.5">
          <span>Plant Share:</span>
          <strong>{data.percent}%</strong>
        </div>
      </div>
    );
  }
  return null;
};

const STPGraphicalAnalysis = () => {
  const { stpData, setStpData } = useSimulator();
  const [activeTab, setActiveTab] = useState('flow-kinetics'); // 'flow-kinetics', 'quality', 'distribution', 'stages', 'allocator'
  const [allocationPreset, setAllocationPreset] = useState('STANDARD');

  const inletFlow = stpData?.inletFlowLpd || 780000;
  const treatedWater = stpData?.treatedWaterLpd || 1250000;
  const efficiency = stpData?.efficiencyPct || 94.2;
  const bod = stpData?.bodLevel || 8.5;
  const cod = stpData?.codLevel || 32.0;
  const ph = stpData?.phLevel || 7.3;
  const turbidity = stpData?.turbidityNtu || 2.1;
  const doLevel = stpData?.dissolvedOxygenMgL || 2.8;
  const distribution = stpData?.distribution || {
    gardening: 280000,
    toiletFlushing: 220000,
    busWashing: 75000,
    roadCleaning: 50000,
    otherNonPotable: 25000,
  };
  const distributionStreams = stpData?.distributionStreams || [];
  const hourlyFlowTrend = stpData?.hourlyFlowTrend || [];
  const qualityParameters = stpData?.qualityParameters || [];
  const treatmentStages = stpData?.treatmentStages || [];
  const sumpBuffer = stpData?.sumpBuffer || {
    capacityLitres: 100000,
    currentLitres: 64000,
    percentage: 64,
    pumpFlowRateLpm: 80.0,
    status: 'Automated Booster Feed',
  };
  const sustainability = stpData?.sustainabilityImpact || {
    groundwaterSavedLpd: 1250000,
    monthlyCostSavingInr: 520000,
    co2AvoidedKgPerDay: 310,
    cpcbComplianceStatus: '100% CPCB Grade-A Non-Potable Certified',
  };

  const handleApplyPreset = (presetKey) => {
    setAllocationPreset(presetKey);
    if (!setStpData) return;

    if (presetKey === 'MONSOON') {
      // Monsoon Mode: Lower gardening, shift surplus to Sump Buffer & Toilet flushing
      setStpData((prev) => ({
        ...prev,
        distribution: {
          gardening: 140000,
          toiletFlushing: 260000,
          busWashing: 90000,
          roadCleaning: 40000,
          otherNonPotable: 120000,
        },
        sumpBuffer: {
          ...prev.sumpBuffer,
          currentLitres: 88000,
          percentage: 88,
        },
      }));
    } else if (presetKey === 'CAMPUS_RUSH') {
      // Campus Academic Peak Rush
      setStpData((prev) => ({
        ...prev,
        distribution: {
          gardening: 220000,
          toiletFlushing: 280000,
          busWashing: 85000,
          roadCleaning: 40000,
          otherNonPotable: 25000,
        },
        sumpBuffer: {
          ...prev.sumpBuffer,
          currentLitres: 64000,
          percentage: 64,
        },
      }));
    } else {
      // Standard Operating Baseline
      setStpData((prev) => ({
        ...prev,
        distribution: {
          gardening: 280000,
          toiletFlushing: 220000,
          busWashing: 75000,
          roadCleaning: 50000,
          otherNonPotable: 25000,
        },
        sumpBuffer: {
          ...prev.sumpBuffer,
          currentLitres: 64000,
          percentage: 64,
        },
      }));
    }
  };

  return (
    <div className="dash-card mb-4 overflow-hidden border border-teal-subtle shadow-sm">
      {/* ── Top Header Banner ────────────────────────────────────────── */}
      <div className="dash-card-header flex-wrap gap-3 pb-3 border-bottom border-light">
        <div className="d-flex align-items-center gap-3">
          <div
            className="p-2 rounded-3 text-white shadow-sm d-flex align-items-center justify-content-center"
            style={{
              background: 'linear-gradient(135deg, #0D9488 0%, #14B8A6 50%, #2DD4BF 100%)',
              width: 44,
              height: 44,
            }}
          >
            <Recycle size={24} />
          </div>
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h5 className="dash-card-title mb-0 font-display fw-bold" style={{ fontSize: '1.15rem' }}>
                Sewage Treatment Plant (STP) SCADA &amp; Kinetics Analytics
              </h5>
              <span className="badge bg-warning text-dark border border-warning" style={{ fontSize: '0.72rem' }}>
                NON-POTABLE RECYCLED WATER
              </span>
            </div>
            <div className="text-muted fs-7 mt-1">
              Multi-stage aerobic MBBR bio-digestion, automated clarifier settling, and campus non-potable distribution.
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span className="data-origin-badge badge-live">
            <span className="pulse-dot"></span> SCADA Online: Aeration DO {doLevel} mg/L
          </span>
          <span className="badge bg-success-subtle text-success border border-success border-opacity-25 px-2.5 py-1.5 fs-7">
            CPCB Grade-A Compliant
          </span>
        </div>
      </div>

      {/* ── 4 Primary Metric Cards ─────────────────────────────────── */}
      <div className="p-3 bg-light bg-opacity-40 border-bottom">
        <div className="row g-3">
          {/* Card 1: Raw Wastewater Inlet */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-muted fs-7 fw-semibold text-uppercase">Raw Wastewater Inlet</span>
                <span className="badge bg-secondary-subtle text-secondary" style={{ fontSize: '0.7rem' }}>Sewer Inflow</span>
              </div>
              <div className="fs-3 fw-bold font-display text-dark">{inletFlow.toLocaleString()} L/day</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Inlet BOD / COD:</span>
                <span className="fw-bold text-danger">240 / 480 mg/L</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Source: <span className="fw-semibold text-dark">Academic &amp; Dining Greywater</span>
              </div>
            </div>
          </div>

          {/* Card 2: Treated Non-Potable Water */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border border-info border-opacity-40 h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-info fs-7 fw-semibold text-uppercase">Treated Non-Potable Water</span>
                <span className="badge bg-info-subtle text-info-emphasis" style={{ fontSize: '0.7rem' }}>
                  {efficiency}% Recovery
                </span>
              </div>
              <div className="fs-3 fw-bold font-display text-info">{treatedWater.toLocaleString()} L/day</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Groundwater Offset:</span>
                <span className="fw-bold text-success">100% Non-Potable Need</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Output Rate: <span className="fw-semibold text-dark">{(treatedWater / 24).toFixed(0)} L/hr</span> avg
              </div>
            </div>
          </div>

          {/* Card 3: Treated Quality BOD */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border border-success border-opacity-40 h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-success fs-7 fw-semibold text-uppercase">Treated Water Quality (BOD)</span>
                <span className="badge bg-success-subtle text-success" style={{ fontSize: '0.7rem' }}>
                  -96.5% BOD
                </span>
              </div>
              <div className="fs-3 fw-bold font-display text-success">{bod} mg/L</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">CPCB Permissible Limit:</span>
                <span className="fw-bold text-dark">&lt; 10.0 mg/L</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                COD Cleared: <span className="fw-semibold text-success">{cod} mg/L</span> (Limit &lt; 50)
              </div>
            </div>
          </div>

          {/* Card 4: Effluent pH & Turbidity */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-muted fs-7 fw-semibold text-uppercase">Effluent pH &amp; Turbidity</span>
                <span className="badge bg-success-subtle text-success" style={{ fontSize: '0.7rem' }}>
                  Clarified
                </span>
              </div>
              <div className="fs-3 fw-bold font-display text-dark">{ph} pH / {turbidity} NTU</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Sump Buffer Storage:</span>
                <span className="fw-bold text-primary">{sumpBuffer.currentLitres.toLocaleString()} L ({sumpBuffer.percentage}%)</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Aeration DO: <span className="fw-semibold text-teal">{doLevel} mg/L</span> (Healthy bio-film)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Visual Flow Architecture (User's Exact Diagram, Enhanced) ── */}
      <div className="p-4 bg-white border-bottom">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="d-flex align-items-center gap-2">
            <Layers size={18} className="text-teal" />
            <span className="fw-bold font-display text-dark" style={{ fontSize: '0.94rem' }}>
              Campus Recycled Water Flow Architecture &amp; Multi-Sink Distribution
            </span>
          </div>
          <span className="text-muted fs-7">Continuous Biological MBBR + Ultrafiltration</span>
        </div>

        <div className="p-3.5 rounded-4" style={{ background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)', border: '1px solid #E2E8F0' }}>
          {/* Main 3-stage Flow */}
          <div className="row g-3 align-items-center text-center justify-content-center">
            {/* Stage 1 */}
            <div className="col-12 col-md-3">
              <div className="p-3.5 bg-secondary text-white rounded-3 shadow-2xs h-100">
                <span className="badge bg-dark bg-opacity-40 text-white mb-1" style={{ fontSize: '0.68rem' }}>INFLOW</span>
                <div className="fw-bold fs-6 mt-1">Campus Wastewater</div>
                <div className="fs-4 font-display fw-bold mt-1 text-white">{inletFlow.toLocaleString()} L</div>
                <div className="fs-7 opacity-80 mt-0.5">Academic + Lab Greywater</div>
              </div>
            </div>

            {/* Arrow 1 */}
            <div className="col-12 col-md-1 d-none d-md-flex justify-content-center">
              <div className="p-2 rounded-circle bg-white border shadow-2xs text-muted">➔</div>
            </div>

            {/* Stage 2 */}
            <div className="col-12 col-md-4">
              <div className="p-3.5 rounded-3 shadow-sm border border-2 border-teal text-dark h-100" style={{ background: '#CCFBF1' }}>
                <span className="badge bg-teal text-white mb-1" style={{ fontSize: '0.68rem', background: '#0D9488' }}>BIO-PURIFICATION</span>
                <div className="fw-bold fs-6 mt-1 text-teal-dark" style={{ color: '#0F766E' }}>STP Multi-Stage Treatment</div>
                <div className="fs-4 font-display fw-bold mt-1" style={{ color: '#0F766E' }}>{treatedWater.toLocaleString()} L</div>
                <div className="fs-7 text-teal-dark mt-0.5" style={{ color: '#115E59' }}>Aeration • Clarifier • Sand/Carbon • UV</div>
              </div>
            </div>

            {/* Arrow 2 */}
            <div className="col-12 col-md-1 d-none d-md-flex justify-content-center">
              <div className="p-2 rounded-circle bg-white border shadow-2xs text-muted">➔</div>
            </div>

            {/* Stage 3 */}
            <div className="col-12 col-md-3">
              <div className="p-3.5 rounded-3 shadow-2xs text-white h-100" style={{ background: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)' }}>
                <span className="badge bg-white text-primary mb-1" style={{ fontSize: '0.68rem' }}>BUFFER SUMP</span>
                <div className="fw-bold fs-6 mt-1">Recycled Non-Potable Sump</div>
                <div className="fs-4 font-display fw-bold mt-1">{sumpBuffer.currentLitres.toLocaleString()} L Buffered</div>
                <div className="fs-7 opacity-85 mt-0.5">{sumpBuffer.status}</div>
              </div>
            </div>
          </div>

          <div className="my-3 text-center text-muted fs-7 fw-semibold">
            ↓ Real-Time Non-Potable Distribution Streams ({treatedWater.toLocaleString()} L / Day) ↓
          </div>

          {/* Breakdown Streams Grid */}
          <div className="row g-2.5 justify-content-center">
            {distributionStreams.map((stream, idx) => (
              <div key={idx} className="col-6 col-md-2">
                <div className="p-2.5 bg-white rounded-3 border shadow-2xs h-100 text-center">
                  <div className="text-muted fs-7 fw-semibold">{stream.name}</div>
                  <div className="fw-bold fs-6 mt-1" style={{ color: stream.color }}>
                    {stream.volume.toLocaleString()} L
                  </div>
                  <div className="badge mt-1" style={{ background: `${stream.color}15`, color: stream.color, fontSize: '0.68rem' }}>
                    {stream.percent}% Share
                  </div>
                </div>
              </div>
            ))}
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
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'flow-kinetics' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('flow-kinetics')}
              >
                <Activity size={15} />
                24h Inflow vs Treatment Kinetics
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'quality' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('quality')}
              >
                <ShieldCheck size={15} />
                Biological Quality (BOD / COD / TSS)
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'distribution' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('distribution')}
              >
                <BarChart3 size={15} />
                Recycled Water Sink Breakdown
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'stages' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('stages')}
              >
                <Layers size={15} />
                6-Stage Treatment Train
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'allocator' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('allocator')}
              >
                <Sliders size={15} />
                Distribution Allocator Preset
              </button>
            </li>
          </ul>

          <div className="text-muted fs-7">
            <Zap size={13} className="text-teal me-1 inline" />
            STP Plant SCADA Connected
          </div>
        </div>

        {/* ── TAB 1: 24h Hydraulic Flow Kinetics ──────────────────── */}
        {activeTab === 'flow-kinetics' && (
          <div className="animate-fade-in">
            <div className="row g-4 align-items-center">
              <div className="col-12 col-lg-8">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fw-semibold text-dark fs-7">Hourly Wastewater Inflow vs. Multi-Stage Treated Effluent (L/h)</span>
                  <div className="d-flex align-items-center gap-3 fs-7">
                    <span className="d-flex align-items-center gap-1">
                      <span className="rounded-circle" style={{ width: 8, height: 8, background: '#64748B' }}></span>
                      Sewer Inflow
                    </span>
                    <span className="d-flex align-items-center gap-1">
                      <span className="rounded-circle" style={{ width: 8, height: 8, background: '#0D9488' }}></span>
                      Treated Water
                    </span>
                  </div>
                </div>

                <div style={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={hourlyFlowTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="stpInflowGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#64748B" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#64748B" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="stpTreatedGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0D9488" stopOpacity={0.5} />
                          <stop offset="95%" stopColor="#0D9488" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748B' }} stroke="#CBD5E1" />
                      <YAxis tick={{ fontSize: 11, fill: '#64748B' }} stroke="#CBD5E1" tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                      <Tooltip content={<CustomFlowTooltip />} />
                      <Area type="monotone" dataKey="inflowLph" name="Sewer Inflow" stroke="#64748B" strokeWidth={2} fillOpacity={1} fill="url(#stpInflowGrad)" />
                      <Area type="monotone" dataKey="treatedLph" name="Treated Water" stroke="#0D9488" strokeWidth={2.5} fillOpacity={1} fill="url(#stpTreatedGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="col-12 col-lg-4">
                <div className="bg-light p-3.5 rounded-3 border h-100">
                  <h6 className="fw-bold text-dark font-display mb-3">Kinetics &amp; Operational Metrics</h6>

                  <div className="mb-3 pb-2 border-bottom">
                    <div className="text-muted fs-7">Peak Hydraulic Inflow Surge</div>
                    <div className="fw-bold text-dark fs-6 mt-0.5">08:00 AM (65,000 L/h)</div>
                    <div className="text-muted fs-7">Dining preparation &amp; morning academic washroom demand.</div>
                  </div>

                  <div className="mb-3 pb-2 border-bottom">
                    <div className="text-muted fs-7">Equalization Tank Damping Factor</div>
                    <div className="fw-bold text-teal fs-6 mt-0.5" style={{ color: '#0F766E' }}>
                      4.5 Hours Buffer
                    </div>
                    <div className="text-muted fs-7">Smooths surge peaks, protecting MBBR bacterial culture.</div>
                  </div>

                  <div>
                    <div className="text-muted fs-7">Specific Energy Consumption</div>
                    <div className="fw-bold text-success fs-6 mt-0.5">0.22 kWh / m³ treated</div>
                    <div className="text-muted fs-7">Automated VFD blowers synchronize with DO sensor feedback.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: Water Quality & Biological Purification Spectrometry ── */}
        {activeTab === 'quality' && (
          <div className="animate-fade-in">
            <div className="row g-4">
              <div className="col-12 col-lg-7">
                <h6 className="fw-bold text-dark font-display mb-3">Biological &amp; Chemical Reduction Spectrum (Inlet vs. Effluent)</h6>

                <div className="space-y-3">
                  {qualityParameters.slice(0, 4).map((param, idx) => (
                    <div key={idx} className="p-3 bg-light rounded-3 border">
                      <div className="d-flex justify-content-between align-items-center mb-1 fs-7">
                        <span className="fw-bold text-dark">{param.parameter}</span>
                        <span className="badge bg-success">{param.reductionPct}% Reduction</span>
                      </div>
                      <div className="d-flex align-items-center gap-3 fs-7 my-1">
                        <span className="text-danger fw-semibold">Raw: {param.raw} {param.unit}</span>
                        <span className="text-muted">➔</span>
                        <span className="text-success fw-bold">Treated: {param.treated} {param.unit}</span>
                        <span className="text-muted ms-auto">Permissible Limit: &lt; {param.limit} {param.unit}</span>
                      </div>
                      <div className="progress" style={{ height: 6 }}>
                        <div className="progress-bar bg-success" style={{ width: `${param.reductionPct}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="col-12 col-lg-5">
                <h6 className="fw-bold text-dark font-display mb-3">Bacterial &amp; Sensory Safety Standards</h6>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <div className="p-3 bg-white rounded-3 border text-center">
                      <div className="text-muted fs-7">Dissolved Oxygen (DO)</div>
                      <div className="fs-4 fw-bold font-display text-teal" style={{ color: '#0F766E' }}>{doLevel} <span className="fs-7">mg/L</span></div>
                      <div className="badge bg-success-subtle text-success fs-7" style={{ fontSize: '0.68rem' }}>Optimal Aerobic</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-3 bg-white rounded-3 border text-center">
                      <div className="text-muted fs-7">Fecal Coliform</div>
                      <div className="fs-4 fw-bold font-display text-success">&lt; 10 <span className="fs-7">MPN</span></div>
                      <div className="badge bg-success-subtle text-success fs-7" style={{ fontSize: '0.68rem' }}>Sterilized by UV</div>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-success bg-opacity-10 border border-success border-opacity-30 rounded-3">
                  <div className="d-flex align-items-start gap-2.5">
                    <CheckCircle2 size={20} className="text-success flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-success d-block fs-7">100% CPCB Environmental Norm Compliance</strong>
                      <p className="text-muted fs-7 mb-0 mt-1">
                        Treated effluent meets all statutory parameters for institutional non-potable recycling in gardens, dual-plumbed toilets, and vehicle wash racks. Zero biological hazards.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 3: Recycled Water Sink Breakdown ────────────────── */}
        {activeTab === 'distribution' && (
          <div className="animate-fade-in">
            <div className="row g-4 align-items-center">
              <div className="col-12 col-lg-7">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fw-semibold text-dark fs-7">Non-Potable Water Redistribution Allocation (Litres/Day)</span>
                  <span className="badge bg-light text-muted border fs-7">Total = {treatedWater.toLocaleString()} L</span>
                </div>

                <div style={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={distributionStreams} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="shortCode" tick={{ fontSize: 11, fill: '#64748B' }} stroke="#CBD5E1" interval={0} />
                      <YAxis tick={{ fontSize: 11, fill: '#64748B' }} stroke="#CBD5E1" tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                      <Tooltip content={<CustomSinkTooltip />} />
                      <Bar dataKey="volume" name="Recycled Volume (L)" radius={[6, 6, 0, 0]}>
                        {distributionStreams.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color || '#0D9488'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="col-12 col-lg-5">
                <div className="p-3.5 bg-light rounded-3 border h-100">
                  <h6 className="fw-bold text-dark font-display mb-3">Destination Sinks &amp; Network Infrastructure</h6>

                  <div className="space-y-2">
                    {distributionStreams.map((stream, idx) => (
                      <div key={idx} className="p-2.5 bg-white rounded-3 border d-flex justify-content-between align-items-center">
                        <div>
                          <strong className="text-dark fs-7 d-block">{stream.name}</strong>
                          <span className="text-muted" style={{ fontSize: '0.72rem' }}>{stream.useCase}</span>
                        </div>
                        <div className="text-end">
                          <span className="fw-bold fs-7 d-block" style={{ color: stream.color }}>{stream.volume.toLocaleString()} L</span>
                          <span className="badge bg-light text-muted border" style={{ fontSize: '0.65rem' }}>{stream.percent}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 4: 6-Stage Biological & Physical Treatment Process ── */}
        {activeTab === 'stages' && (
          <div className="animate-fade-in">
            <h6 className="fw-bold text-dark font-display mb-3">Sequential Treatment Barrier Architecture</h6>
            <div className="row g-3">
              {treatmentStages.map((stage) => (
                <div key={stage.step} className="col-12 col-md-6 col-xl-4">
                  <div className="p-3 bg-light rounded-3 border h-100 shadow-2xs">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <span className="badge px-2 py-1 fw-bold" style={{ background: '#0D9488', color: '#fff', fontSize: '0.68rem' }}>
                        STAGE {stage.step}
                      </span>
                      <span className="badge bg-success-subtle text-success fs-7" style={{ fontSize: '0.68rem' }}>
                        {stage.status}
                      </span>
                    </div>
                    <strong className="text-dark fs-6 d-block">{stage.name}</strong>
                    <span className="text-muted fs-7 d-block mt-0.5">{stage.type}</span>
                    <p className="text-muted fs-7 mt-2 mb-2" style={{ minHeight: '38px' }}>
                      {stage.desc}
                    </p>
                    <div className="d-flex justify-content-between align-items-center pt-2 border-top fs-7 text-dark">
                      <span>Efficiency: <strong className="text-success">{stage.efficiency}</strong></span>
                      <span className="text-muted">Retention: {stage.retention}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 5: Interactive Recycled Water Booster Allocator ─── */}
        {activeTab === 'allocator' && (
          <div className="animate-fade-in">
            <div className="p-4 bg-light rounded-4 border">
              <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                <div>
                  <h6 className="fw-bold font-display text-dark mb-0">Automated Recycled Water Booster Allocator</h6>
                  <div className="text-muted fs-7">Simulate distribution priority based on weather, academic schedules, and fleet operations.</div>
                </div>
                <span className="badge bg-teal text-white px-3 py-1.5" style={{ background: '#0D9488' }}>
                  Current Mode: {allocationPreset}
                </span>
              </div>

              <div className="row g-3 mb-4">
                <div className="col-12 col-md-4">
                  <div
                    className={`p-3 rounded-3 border cursor-pointer h-100 ${allocationPreset === 'STANDARD' ? 'border-teal bg-white shadow-sm' : 'bg-white opacity-75'}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleApplyPreset('STANDARD')}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong className="text-dark fs-7">Standard Academic Day</strong>
                      {allocationPreset === 'STANDARD' && <Check size={16} className="text-teal" />}
                    </div>
                    <div className="text-muted fs-7">Balanced flow: 280k L Gardens, 220k L Toilets, 75k L Bus Wash. Normal campus schedule.</div>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div
                    className={`p-3 rounded-3 border cursor-pointer h-100 ${allocationPreset === 'MONSOON' ? 'border-teal bg-white shadow-sm' : 'bg-white opacity-75'}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleApplyPreset('MONSOON')}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong className="text-dark fs-7">Monsoon Rain Forecast Mode</strong>
                      {allocationPreset === 'MONSOON' && <Check size={16} className="text-teal" />}
                    </div>
                    <div className="text-muted fs-7">Reduced garden watering (-50%), redirecting 140k L to buffer sumps and campus flush lines.</div>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div
                    className={`p-3 rounded-3 border cursor-pointer h-100 ${allocationPreset === 'CAMPUS_RUSH' ? 'border-teal bg-white shadow-sm' : 'bg-white opacity-75'}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleApplyPreset('CAMPUS_RUSH')}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong className="text-dark fs-7">Exam / Academic Peak Surge</strong>
                      {allocationPreset === 'CAMPUS_RUSH' && <Check size={16} className="text-teal" />}
                    </div>
                    <div className="text-muted fs-7">Maximum priority to washroom dual-flush sumps (280k L) and bus depot cleaning racks.</div>
                  </div>
                </div>
              </div>

              {/* Dynamic Sump Buffer State */}
              <div className="p-3 bg-white rounded-3 border d-flex justify-content-between align-items-center flex-wrap gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div className="p-2 rounded-circle bg-teal bg-opacity-10 text-teal" style={{ color: '#0D9488' }}>
                    <Gauge size={22} />
                  </div>
                  <div>
                    <span className="text-muted fs-7 d-block">Recycled Water Buffer Tank:</span>
                    <strong className="text-dark fs-6">{sumpBuffer.currentLitres.toLocaleString()} / {sumpBuffer.capacityLitres.toLocaleString()} L ({sumpBuffer.percentage}% full)</strong>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <button
                    className="btn btn-sm btn-outline-secondary px-3 py-1.5 fs-7"
                    onClick={() => handleApplyPreset('STANDARD')}
                  >
                    <RefreshCw size={13} className="me-1 inline" /> Reset
                  </button>
                  <span className="badge bg-success-subtle text-success border border-success border-opacity-30 px-3 py-1.5 fs-7">
                    Booster Pump Interlock Active
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Sustainability & Economic Savings Footer ───────────────── */}
      <div className="p-3.5 bg-light border-top">
        <div className="row g-3 align-items-center text-center text-md-start">
          <div className="col-12 col-md-3">
            <span className="text-muted fs-7 d-block">Groundwater Conserved</span>
            <strong className="text-teal font-display fs-5" style={{ color: '#0F766E' }}>
              1,250,000 L / Day
            </strong>
          </div>
          <div className="col-12 col-md-3">
            <span className="text-muted fs-7 d-block">Monthly Operating Savings</span>
            <strong className="text-dark font-display fs-5">₹5,20,000 / mo</strong>
          </div>
          <div className="col-12 col-md-3">
            <span className="text-muted fs-7 d-block">Carbon Emission Offset</span>
            <strong className="text-success font-display fs-5">310 kg CO₂ / day</strong>
          </div>
          <div className="col-12 col-md-3 text-md-end">
            <span className="badge bg-success px-3 py-2 fw-semibold fs-7 shadow-2xs">
              <CheckCircle2 size={13} className="me-1 inline" />
              SDG 6.3 Clean Water Certified
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default STPGraphicalAnalysis;
