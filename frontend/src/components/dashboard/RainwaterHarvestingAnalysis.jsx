import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CloudRain,
  Calculator,
  Droplets,
  Layers,
  ArrowRight,
  TrendingUp,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Activity,
  Sparkles,
  BarChart3,
  Cylinder,
  ShieldCheck,
  Compass,
  Gauge,
  Info,
  Zap,
  Building,
  RefreshCw
} from 'lucide-react';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { useSimulator } from '../../context/SimulatorContext';

const CustomBhavanTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-3 rounded-3 shadow-lg border border-light" style={{ fontSize: '0.82rem' }}>
        <div className="fw-bold text-dark mb-1">{data.name}</div>
        <div className="text-muted fs-7 mb-1">Roof Type: {data.roofType}</div>
        <div className="d-flex justify-content-between gap-3 text-primary my-0.5">
          <span>Catchment Area:</span>
          <strong>{data.area.toLocaleString()} m²</strong>
        </div>
        <div className="d-flex justify-content-between gap-3 text-success my-0.5">
          <span>Harvested Yield:</span>
          <strong>{data.yield.toLocaleString()} L</strong>
        </div>
        <div className="d-flex justify-content-between gap-3 text-secondary my-0.5">
          <span>Campus Share:</span>
          <strong>{data.percent}%</strong>
        </div>
      </div>
    );
  }
  return null;
};

const CustomTrendTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 rounded-3 shadow-lg border border-light" style={{ fontSize: '0.82rem' }}>
        <div className="fw-bold text-dark mb-1">Month of {label}</div>
        {payload.map((entry, index) => (
          <div key={`entry-${index}`} className="d-flex justify-content-between gap-3 my-0.5" style={{ color: entry.color }}>
            <span>{entry.name}:</span>
            <strong>
              {entry.name.includes('Harvest') ? `${entry.value} ML` : `${entry.value} mm`}
            </strong>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const RainwaterHarvestingAnalysis = () => {
  const { rainwaterData, totalConsumptionToday } = useSimulator();
  const [activeTab, setActiveTab] = useState('bhavan-breakdown'); // 'bhavan-breakdown', 'sump-storage', 'monthly-trend', 'what-if'
  const navigate = useNavigate();

  // Local what-if simulator state
  const [simRainfallMm, setSimRainfallMm] = useState(rainwaterData?.currentRainfallMm || 42.5);
  const [simCatchmentArea, setSimCatchmentArea] = useState(rainwaterData?.catchmentAreaSqMeters || 52000);
  const [simRunoffCoeff, setSimRunoffCoeff] = useState(rainwaterData?.runoffCoefficient || 0.85);

  const rainfallMm = rainwaterData?.currentRainfallMm || 42.5;
  const catchmentArea = rainwaterData?.catchmentAreaSqMeters || 52000;
  const runoffCoeff = rainwaterData?.runoffCoefficient || 0.85;
  const storedWater = rainwaterData?.storedWaterLitres || 1450000;
  const availableBuffer = rainwaterData?.availableStorageLitres || 850000;
  const aquiferRecharge = rainwaterData?.aquiferRechargeLitres || 428500;
  const bhavanCatchments = rainwaterData?.bhavanCatchments || [];
  const monthlyTrend = rainwaterData?.monthlyPrecipitationTrend || [];
  const sumpNodes = rainwaterData?.sumpNodes || [];
  const filtrationStages = rainwaterData?.filtrationStages || [];
  const weatherStation = rainwaterData?.weatherStation || {
    name: "Aditya Campus Automated Weather Station #1",
    location: "Bhaskar Bhavan Terrace Mast",
    rainIntensityMmPerHour: 18.4,
    status: "Active Telemetry",
  };

  // Deterministic formula computation: Q = P * A * C
  const estimatedYieldLitres = Math.round(rainfallMm * catchmentArea * runoffCoeff);
  const estimatedYieldML = (estimatedYieldLitres / 1000000).toFixed(2);

  // What-if simulated yield
  const simYieldLitres = Math.round(simRainfallMm * simCatchmentArea * simRunoffCoeff);
  const simYieldML = (simYieldLitres / 1000000).toFixed(2);
  const dailyCampusDemand = totalConsumptionToday || 1420000;
  const selfSufficiencyDays = (simYieldLitres / dailyCampusDemand).toFixed(1);
  const energyKwhSaved = Math.round(simYieldLitres / 2000);
  const costSavingsInr = Math.round(energyKwhSaved * 8);

  // Sump storage fullness percentage
  const totalSumpCapacity = storedWater + availableBuffer;
  const sumpFullnessPct = Math.round((storedWater / totalSumpCapacity) * 100);

  return (
    <div className="dash-card mb-4 overflow-hidden border border-info border-opacity-25 shadow-sm">
      {/* ── Top Header Bar ────────────────────────────────────────── */}
      <div className="dash-card-header flex-wrap gap-3 pb-3 border-bottom border-light">
        <div className="d-flex align-items-center gap-3">
          <div
            className="p-2 rounded-3 text-white shadow-sm d-flex align-items-center justify-content-center"
            style={{
              background: 'linear-gradient(135deg, #0284C7 0%, #0EA5E9 50%, #38BDF8 100%)',
              width: 44,
              height: 44
            }}
          >
            <CloudRain size={24} />
          </div>
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h5 className="dash-card-title mb-0 font-display fw-bold" style={{ fontSize: '1.15rem' }}>
                Rainwater Harvesting &amp; Rooftop Catchment Analytics
              </h5>
              <span className="badge" style={{ background: 'rgba(2, 132, 199, 0.15)', color: '#0284C7', border: '1px solid rgba(2, 132, 199, 0.3)' }}>
                Q = P × A × C Model
              </span>
            </div>
            <div className="text-muted fs-7 mt-1">
              Deterministic hydrological runoff model, meteorological rain telemetry, and campus buffer kinetics.
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span className="data-origin-badge badge-live">
            <span className="pulse-dot"></span> Weather Station: {weatherStation.rainIntensityMmPerHour} mm/hr
          </span>
          <button
            onClick={() => navigate('/rainwater')}
            className="btn btn-sm btn-outline-info d-flex align-items-center gap-1.5 px-3 py-1.5 fw-semibold"
            style={{ borderRadius: '50px', fontSize: '0.8rem' }}
          >
            Full RWH Suite
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* ── Formula Banner ────────────────────────────────────────── */}
      <div className="px-4 py-3 bg-light border-bottom">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-2.5">
            <div className="p-2 bg-info bg-opacity-15 text-info rounded-circle">
              <Calculator size={18} />
            </div>
            <div>
              <span className="fw-semibold text-dark fs-7 d-block">Hydrological Runoff Law:</span>
              <code className="text-dark fw-bold fs-6">
                Harvested Water (Litres) = Rainfall ({rainfallMm} mm) × Roof Area ({catchmentArea.toLocaleString()} m²) × Coefficient ({runoffCoeff})
              </code>
            </div>
          </div>
          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-white text-dark border px-3 py-1.5 fs-7 shadow-2xs">
              Yield: <strong className="text-primary">{estimatedYieldLitres.toLocaleString()} L</strong> ({estimatedYieldML} ML)
            </span>
            <span className="badge bg-success-subtle text-success border border-success border-opacity-25 px-2.5 py-1.5 fs-7">
              Terracotta Roof C = 0.85
            </span>
          </div>
        </div>
      </div>

      {/* ── 4 Graphical KPI Cards ─────────────────────────────────── */}
      <div className="p-3 bg-light bg-opacity-40 border-bottom">
        <div className="row g-3">
          {/* Card 1: Monsoon Rainfall Depth */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-muted fs-7 fw-semibold text-uppercase">Recorded Precipitation</span>
                <span className="badge bg-info-subtle text-info-emphasis" style={{ fontSize: '0.7rem' }}>
                  Live Gauge
                </span>
              </div>
              <div className="fs-3 fw-bold font-display text-dark">{rainfallMm} mm</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Rain Intensity:</span>
                <span className="fw-bold text-info">{weatherStation.rainIntensityMmPerHour} mm/hr</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Sensor: <span className="fw-semibold text-dark">Terrace Mast #1</span>
              </div>
            </div>
          </div>

          {/* Card 2: Estimated Harvest Yield */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border border-primary border-opacity-40 h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-primary fs-7 fw-semibold text-uppercase">Estimated Harvest Yield</span>
                <span className="badge bg-primary-subtle text-primary" style={{ fontSize: '0.7rem' }}>
                  {estimatedYieldML} ML
                </span>
              </div>
              <div className="fs-3 fw-bold font-display text-primary">{estimatedYieldLitres.toLocaleString()} L</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Campus Self-Sufficiency:</span>
                <span className="fw-bold text-success">~1.32 Days of Flow</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Footprint: <span className="fw-semibold text-dark">{catchmentArea.toLocaleString()} m²</span> roof area
              </div>
            </div>
          </div>

          {/* Card 3: Stored in Campus Sumps */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border border-success border-opacity-40 h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-success fs-7 fw-semibold text-uppercase">Stored in Campus Sumps</span>
                <span className="badge bg-success-subtle text-success" style={{ fontSize: '0.7rem' }}>
                  Filtered &amp; UV
                </span>
              </div>
              <div className="fs-3 fw-bold font-display text-success">{storedWater.toLocaleString()} L</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Sump Storage Level:</span>
                <span className="fw-bold text-success">{sumpFullnessPct}% Full</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Multi-stage filtration: <span className="fw-semibold text-dark">4-tier barrier</span>
              </div>
            </div>
          </div>

          {/* Card 4: Storage Buffer & Aquifer Injection */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border border-info border-opacity-40 h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-info fs-7 fw-semibold text-uppercase">Free Buffer &amp; Aquifer Pit</span>
                <span className="badge bg-secondary-subtle text-secondary" style={{ fontSize: '0.7rem' }}>
                  8 Shafts
                </span>
              </div>
              <div className="fs-3 fw-bold font-display text-info">{availableBuffer.toLocaleString()} L</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Aquifer Recharge Injection:</span>
                <span className="fw-bold text-info">{aquiferRecharge.toLocaleString()} L</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Water table replenishment: <span className="fw-semibold text-success">+0.14 m/season</span>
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
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'bhavan-breakdown' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('bhavan-breakdown')}
              >
                <Building size={15} />
                Bhavan Rooftop Catchment Chart
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'sump-storage' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('sump-storage')}
              >
                <Cylinder size={15} />
                Sump Buffer &amp; Filtration Train
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'monthly-trend' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('monthly-trend')}
              >
                <BarChart3 size={15} />
                Annual Monsoon Precipitation Pattern
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'what-if' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('what-if')}
              >
                <Sliders size={15} />
                Hydrological What-If Simulator
              </button>
            </li>
          </ul>

          <div className="text-muted fs-7">
            <Activity size={13} className="text-primary me-1" />
            Sensor Telemetry Live
          </div>
        </div>

        {/* ── TAB 1: Bhavan Catchment Graphical Breakdown ─────────── */}
        {activeTab === 'bhavan-breakdown' && (
          <div className="animate-fade-in">
            <div className="row g-4 align-items-center">
              <div className="col-12 col-lg-8">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fw-semibold text-dark fs-7">Harvested Water Yield by College Bhavan (Litres)</span>
                  <span className="badge bg-light text-muted border fs-7">Rainfall = {rainfallMm} mm</span>
                </div>

                <div style={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={bhavanCatchments} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis 
                        dataKey="shortCode" 
                        tick={{ fontSize: 11, fill: '#64748B' }} 
                        stroke="#CBD5E1" 
                        interval={0}
                      />
                      <YAxis 
                        tick={{ fontSize: 11, fill: '#64748B' }} 
                        stroke="#CBD5E1"
                        tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                      />
                      <Tooltip content={<CustomBhavanTooltip />} />
                      <Bar dataKey="yield" name="Harvested Yield (L)" radius={[6, 6, 0, 0]}>
                        {bhavanCatchments.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color || '#0284C7'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="col-12 col-lg-4">
                <div className="bg-light p-3.5 rounded-3 border h-100">
                  <h6 className="fw-bold text-dark font-display mb-3">Catchment Highlights</h6>

                  <div className="mb-3 pb-2 border-bottom">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted fs-7">Top Rooftop Contributor:</span>
                      <span className="badge bg-primary-subtle text-primary">18.3%</span>
                    </div>
                    <div className="fw-bold text-dark fs-6 mt-1">Pharmacy &amp; Sciences Complex</div>
                    <div className="text-muted fs-7">9,500 m² rooftop delivering 342,950 L per storm event.</div>
                  </div>

                  <div className="mb-3 pb-2 border-bottom">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="text-muted fs-7">Academic Core Riser:</span>
                      <span className="badge bg-info-subtle text-info">17.7%</span>
                    </div>
                    <div className="fw-bold text-dark fs-6 mt-1">Bhaskar Bhavan</div>
                    <div className="text-muted fs-7">9,200 m² terracotta tiled surface with dual first-flush bypass.</div>
                  </div>

                  <div>
                    <div className="text-muted fs-7">Total Roof Collection Efficiency:</div>
                    <div className="fw-bold text-success fs-6 mt-0.5">85% Drainage Factor</div>
                    <div className="text-muted fs-7">Only 15% lost to evaporation and splash-out during heavy downpours.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: Sump Buffer & Filtration Train ───────────────── */}
        {activeTab === 'sump-storage' && (
          <div className="animate-fade-in">
            <div className="row g-4">
              <div className="col-12 col-lg-7">
                <h6 className="fw-bold text-dark font-display mb-3">Campus Rainwater Storage Sumps</h6>

                <div className="space-y-3">
                  {sumpNodes.map((sump) => {
                    const isHigh = sump.percentage >= 80;
                    const barColor = isHigh ? '#10B981' : '#0284C7';

                    return (
                      <div key={sump.id} className="p-3 bg-light rounded-3 border">
                        <div className="d-flex justify-content-between align-items-center mb-1 fs-7">
                          <span className="fw-bold text-dark">{sump.name}</span>
                          <span className="fw-bold" style={{ color: barColor }}>
                            {sump.current.toLocaleString()} / {sump.capacity.toLocaleString()} L ({sump.percentage}%)
                          </span>
                        </div>
                        <div className="progress mb-1" style={{ height: 8 }}>
                          <div 
                            className="progress-bar" 
                            style={{ width: `${sump.percentage}%`, background: barColor }}
                          ></div>
                        </div>
                        <div className="d-flex justify-content-between text-muted fs-7 mt-1" style={{ fontSize: '0.72rem' }}>
                          <span>Source: {sump.waterSource}</span>
                          <span className="badge bg-white text-dark border">{sump.status}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="col-12 col-lg-5">
                <h6 className="fw-bold text-dark font-display mb-3">4-Stage Purification Train</h6>

                <div className="space-y-2">
                  {filtrationStages.map((stage) => (
                    <div key={stage.step} className="p-2.5 bg-white rounded-3 border shadow-2xs d-flex align-items-start gap-2.5">
                      <div className="p-1.5 rounded-circle bg-primary bg-opacity-10 text-primary flex-shrink-0 mt-0.5">
                        <CheckCircle2 size={15} />
                      </div>
                      <div className="flex-grow-1">
                        <div className="d-flex justify-content-between align-items-center">
                          <strong className="text-dark fs-7">Stage {stage.step}: {stage.name}</strong>
                          <span className="badge bg-success-subtle text-success" style={{ fontSize: '0.65rem' }}>{stage.status}</span>
                        </div>
                        <div className="text-muted" style={{ fontSize: '0.72rem' }}>{stage.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 p-3 bg-info bg-opacity-10 border border-info border-opacity-25 rounded-3 fs-7 text-info-emphasis">
                  <ShieldCheck size={16} className="me-1 inline" />
                  Stored water undergoes secondary chlorination &amp; sand filtration before boosting to academic flush tanks.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 3: Annual Monsoon Precipitation Pattern ─────────── */}
        {activeTab === 'monthly-trend' && (
          <div className="animate-fade-in">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="fw-semibold text-dark fs-7">12-Month Monsoon Rain Gauge (mm) vs. Campus Harvested Yield (ML)</span>
              <div className="d-flex align-items-center gap-3 fs-7">
                <span className="d-flex align-items-center gap-1">
                  <span className="rounded-circle" style={{ width: 8, height: 8, background: '#0284C7' }}></span>
                  Rainfall Depth (mm)
                </span>
                <span className="d-flex align-items-center gap-1">
                  <span className="rounded-circle" style={{ width: 8, height: 8, background: '#10B981' }}></span>
                  Harvest Yield (ML)
                </span>
              </div>
            </div>

            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -10, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} stroke="#CBD5E1" />
                  <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#64748B' }} stroke="#CBD5E1" />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#10B981' }} stroke="#CBD5E1" />
                  <Tooltip content={<CustomTrendTooltip />} />
                  <Bar yAxisId="left" dataKey="rainfallMm" name="Precipitation" fill="#0284C7" radius={[4, 4, 0, 0]} opacity={0.8} />
                  <Line yAxisId="right" type="monotone" dataKey="harvestedML" name="Harvest Yield" stroke="#10B981" strokeWidth={3} dot={{ r: 4, fill: '#10B981' }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="row g-2 mt-2 pt-2 border-top">
              <div className="col-12 col-md-4">
                <div className="p-2.5 bg-light rounded-3 border text-center fs-7">
                  <span className="text-muted d-block">Peak Inflow Month</span>
                  <strong className="text-primary fs-6">July (215 mm / 9.5 ML)</strong>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="p-2.5 bg-light rounded-3 border text-center fs-7">
                  <span className="text-muted d-block">Total Annual Yield</span>
                  <strong className="text-success fs-6">45.96 Megalitres / Year</strong>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="p-2.5 bg-light rounded-3 border text-center fs-7">
                  <span className="text-muted d-block">Annual Groundwater Offset</span>
                  <strong className="text-dark fs-6">32.4% Campus Water Needs</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 4: Hydrological What-If Simulator ───────────────── */}
        {activeTab === 'what-if' && (
          <div className="animate-fade-in">
            <div className="row g-4 align-items-center">
              <div className="col-12 col-lg-6">
                <h6 className="fw-bold text-dark font-display mb-3">Simulate Precipitation Depth &amp; Roof Catchment</h6>

                {/* Slider 1: Rainfall */}
                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="fw-semibold text-dark fs-7">Rainfall Depth (mm):</label>
                    <span className="badge bg-primary fs-7">{simRainfallMm} mm</span>
                  </div>
                  <input
                    type="range"
                    className="form-range"
                    min="5"
                    max="150"
                    step="2.5"
                    value={simRainfallMm}
                    onChange={(e) => setSimRainfallMm(Number(e.target.value))}
                  />
                  <div className="d-flex justify-content-between text-muted fs-7" style={{ fontSize: '0.7rem' }}>
                    <span>5 mm (Drizzle)</span>
                    <span>42.5 mm (Current)</span>
                    <span>150 mm (Extreme Monsoon)</span>
                  </div>
                </div>

                {/* Slider 2: Roof Area */}
                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="fw-semibold text-dark fs-7">Catchment Roof Area (m²):</label>
                    <span className="badge bg-info text-dark fs-7">{simCatchmentArea.toLocaleString()} m²</span>
                  </div>
                  <input
                    type="range"
                    className="form-range"
                    min="10000"
                    max="80000"
                    step="1000"
                    value={simCatchmentArea}
                    onChange={(e) => setSimCatchmentArea(Number(e.target.value))}
                  />
                  <div className="d-flex justify-content-between text-muted fs-7" style={{ fontSize: '0.7rem' }}>
                    <span>10k m² (Bhaskar only)</span>
                    <span>52k m² (All Bhavans)</span>
                    <span>80k m² (Future Expansion)</span>
                  </div>
                </div>

                {/* Dropdown: Runoff Coefficient */}
                <div>
                  <label className="fw-semibold text-dark fs-7 mb-1">Surface Material Coefficient (C):</label>
                  <select
                    className="form-select form-select-sm"
                    value={simRunoffCoeff}
                    onChange={(e) => setSimRunoffCoeff(Number(e.target.value))}
                  >
                    <option value="0.90">0.90 – Reinforced Concrete Slab</option>
                    <option value="0.85">0.85 – Terracotta / Glazed Roof Tiles (Aditya Campus)</option>
                    <option value="0.75">0.75 – Corrugated Sheet Roofing</option>
                    <option value="0.60">0.60 – Paved Campus Walkways &amp; Courts</option>
                  </select>
                </div>
              </div>

              <div className="col-12 col-lg-6">
                <div className="p-4 bg-light rounded-4 border">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="badge px-3 py-1.5 fw-bold" style={{ background: '#0284C7', color: '#fff', fontSize: '0.75rem' }}>
                      SIMULATED HARVEST PROJECTION
                    </span>
                    <button
                      className="btn btn-sm btn-link text-muted p-0 fs-7"
                      onClick={() => {
                        setSimRainfallMm(42.5);
                        setSimCatchmentArea(52000);
                        setSimRunoffCoeff(0.85);
                      }}
                    >
                      <RefreshCw size={12} className="me-1 inline" />
                      Reset to Live
                    </button>
                  </div>

                  <h3 className="fw-bold font-display text-primary mb-1">
                    {simYieldLitres.toLocaleString()} Litres
                  </h3>
                  <div className="text-muted fs-7 mb-3">Equivalent to <strong>{simYieldML} Megalitres</strong> harvested</div>

                  <div className="row g-2">
                    <div className="col-6">
                      <div className="p-2.5 bg-white rounded-3 border">
                        <span className="text-muted fs-7 d-block">Self-Sufficiency</span>
                        <strong className="text-dark fs-6">{selfSufficiencyDays} Days</strong>
                        <span className="text-muted fs-7 d-block" style={{ fontSize: '0.7rem' }}>of total campus flow</span>
                      </div>
                    </div>
                    <div className="col-6">
                      <div className="p-2.5 bg-white rounded-3 border">
                        <span className="text-muted fs-7 d-block">Pumping Energy Saved</span>
                        <strong className="text-success fs-6">{energyKwhSaved.toLocaleString()} kWh</strong>
                        <span className="text-muted fs-7 d-block" style={{ fontSize: '0.7rem' }}>~₹{costSavingsInr.toLocaleString()} saved</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RainwaterHarvestingAnalysis;
