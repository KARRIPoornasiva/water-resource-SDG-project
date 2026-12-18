import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Drill,
  Zap,
  Activity,
  ArrowRight,
  TrendingDown,
  Layers,
  Cylinder,
  ShieldCheck,
  Compass,
  Gauge,
  Sliders,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Power,
  RefreshCw,
  Droplets,
  Building,
  Cpu,
  Info,
  Check
} from 'lucide-react';
import {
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

const CustomBorewellTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-3 rounded-3 shadow-lg border border-light" style={{ fontSize: '0.82rem' }}>
        <div className="fw-bold text-dark mb-1">{data.name}</div>
        <div className="d-flex justify-content-between gap-3 text-primary my-0.5">
          <span>Water Extracted:</span>
          <strong>{data.waterExtractedLitres.toLocaleString()} L</strong>
        </div>
        <div className="d-flex justify-content-between gap-3 text-warning-emphasis my-0.5">
          <span>Energy Consumed:</span>
          <strong>{data.energyUsedKwh} kWh</strong>
        </div>
        <div className="d-flex justify-content-between gap-3 text-success my-0.5">
          <span>Efficiency (L/kWh):</span>
          <strong>{data.litresPerKwh} L/kWh</strong>
        </div>
        <div className="d-flex justify-content-between gap-3 text-muted my-0.5">
          <span>Water Table:</span>
          <strong>{data.waterTableMeters} m</strong>
        </div>
      </div>
    );
  }
  return null;
};

const BorewellsPumpsIntegration = () => {
  const { borewells, pumps, togglePump, toggleBorewell, totalConsumptionToday } = useSimulator();
  const [activeTab, setActiveTab] = useState('borewells-overview'); // 'borewells-overview', 'pumps-telemetry', 'water-balance', 'how-it-works'
  const navigate = useNavigate();

  const totalExtractedLitres = borewells.reduce((acc, b) => acc + b.waterExtractedLitres, 0);
  const totalBwEnergyKwh = borewells.reduce((acc, b) => acc + b.energyUsedKwh, 0);
  const totalBwCostInr = borewells.reduce((acc, b) => acc + b.costInr, 0);
  const activeBwCount = borewells.filter((b) => b.pumpStatus === 'ON').length;

  const totalPumpDischargeLpm = pumps
    .filter((p) => p.status === 'ON')
    .reduce((acc, p) => acc + p.flowRateLpm, 0);
  const activePumpsCount = pumps.filter((p) => p.status === 'ON').length;
  const trippedPumpsCount = pumps.filter((p) => p.status === 'TRIPPED').length;

  // Total pumping energy estimated
  const totalPumpsPowerKw = pumps
    .filter((p) => p.status === 'ON')
    .reduce((acc, p) => acc + p.powerKw, 0);

  // Overall campus balance
  const totalCampusDemand = 1599750;
  const bwShareTotalPct = ((totalExtractedLitres / totalCampusDemand) * 100).toFixed(1);
  const blockConsumptionLitres = totalConsumptionToday || 182240;
  const bwShareBlockPct = ((totalExtractedLitres / blockConsumptionLitres) * 100).toFixed(1);

  return (
    <div className="dash-card mb-4 overflow-hidden border border-primary border-opacity-20 shadow-sm">
      {/* ── Top Header Bar ────────────────────────────────────────── */}
      <div className="dash-card-header flex-wrap gap-3 pb-3 border-bottom border-light">
        <div className="d-flex align-items-center gap-3">
          <div
            className="p-2 rounded-3 text-white shadow-sm d-flex align-items-center justify-content-center"
            style={{
              background: 'linear-gradient(135deg, #0284C7 0%, #0369A1 50%, #1E3A8A 100%)',
              width: 44,
              height: 44,
            }}
          >
            <Drill size={24} />
          </div>
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h5 className="dash-card-title mb-0 font-display fw-bold" style={{ fontSize: '1.15rem' }}>
                Groundwater Borewells &amp; Booster Pump Network Integration
              </h5>
              <span className="badge bg-primary-subtle text-primary border border-primary border-opacity-30">
                SCADA Telemetry Online
              </span>
            </div>
            <div className="text-muted fs-7 mt-1">
              Aquifer extraction volumes, 3-phase motor telemetry, and distribution pumping flow balance across campus.
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <button
            onClick={() => navigate('/borewells')}
            className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1.5 px-3 py-1.5 fw-semibold"
            style={{ borderRadius: '50px', fontSize: '0.8rem' }}
          >
            Borewells ({activeBwCount}/3 Active)
            <ArrowRight size={13} />
          </button>
          <button
            onClick={() => navigate('/pumps')}
            className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1.5 px-3 py-1.5 fw-semibold"
            style={{ borderRadius: '50px', fontSize: '0.8rem' }}
          >
            Pumps ({activePumpsCount}/4 Active)
            <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* ── 4 Primary Metric Cards ─────────────────────────────────── */}
      <div className="p-3 bg-light bg-opacity-40 border-bottom">
        <div className="row g-3">
          {/* Card 1: Groundwater Extracted */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-muted fs-7 fw-semibold text-uppercase">Groundwater Extracted</span>
                <span className="badge bg-primary-subtle text-primary" style={{ fontSize: '0.7rem' }}>
                  {activeBwCount} of 3 Wells ON
                </span>
              </div>
              <div className="fs-3 fw-bold font-display text-dark">{totalExtractedLitres.toLocaleString()} L</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Campus Flow Share:</span>
                <span className="fw-bold text-primary">{bwShareTotalPct}% of Total Campus Flow</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Avg Water Table: <span className="fw-semibold text-dark">42.0 m depth</span>
              </div>
            </div>
          </div>

          {/* Card 2: Active Distribution Pumping */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border border-info border-opacity-40 h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-info fs-7 fw-semibold text-uppercase">Distribution Pumping</span>
                <span className={`badge ${trippedPumpsCount > 0 ? 'bg-danger' : 'bg-success'}`} style={{ fontSize: '0.7rem' }}>
                  {trippedPumpsCount > 0 ? `${trippedPumpsCount} TRIPPED` : `${activePumpsCount} Pumps ON`}
                </span>
              </div>
              <div className="fs-3 fw-bold font-display text-info">{totalPumpDischargeLpm.toFixed(1)} L/min</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Total Pumped Today:</span>
                <span className="fw-bold text-dark">~89,346 L to Tanks</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Active Power: <span className="fw-semibold text-dark">{totalPumpsPowerKw.toFixed(1)} kW</span> load
              </div>
            </div>
          </div>

          {/* Card 3: Extraction Energy & Cost */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-muted fs-7 fw-semibold text-uppercase">Borewell Power &amp; Cost</span>
                <span className="badge bg-secondary-subtle text-secondary" style={{ fontSize: '0.7rem' }}>3-Phase 415V</span>
              </div>
              <div className="fs-3 fw-bold font-display text-primary">{totalBwEnergyKwh.toFixed(1)} kWh</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Electricity Bill:</span>
                <span className="fw-bold text-dark">₹{totalBwCostInr.toFixed(2)} (@ ₹8/kWh)</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Runtime: <span className="fw-semibold text-dark">10.7 total hours</span>
              </div>
            </div>
          </div>

          {/* Card 4: Hydro-Efficiency Index */}
          <div className="col-12 col-sm-6 col-xl-3">
            <div className="bg-white p-3 rounded-3 border border-success border-opacity-40 h-100 shadow-2xs">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="text-success fs-7 fw-semibold text-uppercase">Hydro-Yield Index</span>
                <span className="badge bg-success-subtle text-success" style={{ fontSize: '0.7rem' }}>High Yield</span>
              </div>
              <div className="fs-3 fw-bold font-display text-success">~1,980 L / kWh</div>
              <div className="d-flex align-items-center justify-content-between mt-2 pt-2 border-top fs-7">
                <span className="text-muted">Specific Energy:</span>
                <span className="fw-bold text-success">0.51 kWh / 1,000 L</span>
              </div>
              <div className="mt-2 text-muted fs-7">
                Benchmark: <span className="fw-semibold text-success">+12% vs. regional avg</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Physical Water Flow Pipeline Architecture ────────────────── */}
      <div className="p-4 bg-white border-bottom">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div className="d-flex align-items-center gap-2">
            <Layers size={18} className="text-primary" />
            <span className="fw-bold font-display text-dark" style={{ fontSize: '0.94rem' }}>
              Groundwater Extraction to Overhead Tank Pumping Pipeline
            </span>
          </div>
          <span className="text-muted fs-7">SCADA Automated Relay &amp; Level Cutoff Interlock</span>
        </div>

        <div className="p-3.5 rounded-4" style={{ background: 'linear-gradient(135deg, #F8FAFC 0%, #F1F5F9 100%)', border: '1px solid #E2E8F0' }}>
          <div className="row g-3 align-items-center text-center justify-content-center">
            {/* Step 1: Deep Borewells */}
            <div className="col-12 col-md-3">
              <div className="p-3 bg-white rounded-3 border shadow-2xs h-100">
                <span className="badge bg-primary text-white mb-1" style={{ fontSize: '0.68rem' }}>SOURCE: AQUIFER</span>
                <div className="fw-bold text-dark fs-6 mt-1">3 Deep Borewells</div>
                <div className="fs-5 font-display fw-bold text-primary mt-1">{totalExtractedLitres.toLocaleString()} L</div>
                <div className="text-muted fs-7">Depth: 175m – 195m</div>
                <div className="badge bg-light text-muted border mt-2" style={{ fontSize: '0.68rem' }}>
                  {activeBwCount} Submersibles Pumping
                </div>
              </div>
            </div>

            {/* Arrow 1 */}
            <div className="col-12 col-md-1 d-none d-md-flex justify-content-center">
              <div className="p-2 rounded-circle bg-white border shadow-2xs text-muted">➔</div>
            </div>

            {/* Step 2: Central Sump Buffer */}
            <div className="col-12 col-md-4">
              <div className="p-3 rounded-3 text-white shadow-2xs h-100" style={{ background: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)' }}>
                <span className="badge bg-white text-primary mb-1" style={{ fontSize: '0.68rem' }}>BUFFER RESERVOIR</span>
                <div className="fw-bold fs-6 mt-1">Main Campus Central Sump</div>
                <div className="fs-4 font-display fw-bold mt-1">155,000 / 200,000 L</div>
                <div className="fs-7 opacity-90">Capacity: 200,000 Litres (78% Full)</div>
                <div className="d-flex justify-content-center gap-3 mt-2 pt-2 border-top border-white border-opacity-25 fs-7">
                  <span>Feed: 180 L/min</span>
                  <span>Empty: 140 L/min</span>
                </div>
              </div>
            </div>

            {/* Arrow 2 */}
            <div className="col-12 col-md-1 d-none d-md-flex justify-content-center">
              <div className="p-2 rounded-circle bg-white border shadow-2xs text-muted">➔</div>
            </div>

            {/* Step 3: Distribution Pumps to Tanks */}
            <div className="col-12 col-md-3">
              <div className="d-flex flex-column gap-2 h-100 justify-content-center">
                <div className="p-2.5 rounded-3 bg-white border border-primary border-opacity-40 text-start shadow-2xs">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="fw-bold text-dark fs-7">⚡ 4 Booster Pumps</span>
                    <span className="badge bg-success-subtle text-success" style={{ fontSize: '0.65rem' }}>{activePumpsCount} Active</span>
                  </div>
                  <div className="text-primary fw-bold fs-6 mt-1">{totalPumpDischargeLpm.toFixed(1)} L/min flow</div>
                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>Feeds Bhaskar, BGB, RO, &amp; STP lines</div>
                </div>

                <div className="p-2 rounded-3 bg-light border text-start fs-7">
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Overhead Tanks:</span>
                    <strong className="text-dark">10 Bhavans</strong>
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.68rem' }}>Float valve cutoff auto-interlock</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Interactive Deep-Dive Tabs ────────────────────────────── */}
      <div className="p-4 bg-white">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4 border-bottom pb-2">
          <ul className="nav nav-pills gap-2">
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'borewells-overview' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('borewells-overview')}
              >
                <Drill size={15} />
                Borewells Deep Extraction Analysis
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'pumps-telemetry' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('pumps-telemetry')}
              >
                <Zap size={15} />
                Pump Network &amp; Motor Telemetry
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'water-balance' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('water-balance')}
              >
                <Gauge size={15} />
                Campus Water Source Balance
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link px-3 py-1.5 fw-semibold d-flex align-items-center gap-1.5 ${activeTab === 'how-it-works' ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', borderRadius: '50px' }}
                onClick={() => setActiveTab('how-it-works')}
              >
                <Cpu size={15} />
                Sensor Telemetry &amp; Flow Analysis (How It Works)
              </button>
            </li>
          </ul>

          <div className="text-muted fs-7">
            <Activity size={13} className="text-primary me-1 inline" />
            IoT Gateway Modbus Active
          </div>
        </div>

        {/* ── TAB 1: Borewells Deep Extraction Analysis ────────────── */}
        {activeTab === 'borewells-overview' && (
          <div className="animate-fade-in">
            <div className="row g-4 align-items-center">
              <div className="col-12 col-lg-7">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fw-semibold text-dark fs-7">Water Extracted (Litres) per Borewell</span>
                  <span className="badge bg-light text-muted border">Total: {totalExtractedLitres.toLocaleString()} L</span>
                </div>

                <div style={{ width: '100%', height: 250 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={borewells} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} stroke="#CBD5E1" tickFormatter={(v) => v.split('(')[0]} />
                      <YAxis tick={{ fontSize: 11, fill: '#64748B' }} stroke="#CBD5E1" tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
                      <Tooltip content={<CustomBorewellTooltip />} />
                      <Bar dataKey="waterExtractedLitres" name="Extracted (L)" fill="#0284C7" radius={[6, 6, 0, 0]}>
                        {borewells.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.pumpStatus === 'ON' ? '#0284C7' : '#94A3B8'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="col-12 col-lg-5">
                <h6 className="fw-bold text-dark font-display mb-3">Live Borewell Telemetry &amp; Controls</h6>
                <div className="space-y-2.5">
                  {borewells.map((bw) => (
                    <div key={bw.id} className="p-3 bg-light rounded-3 border">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <strong className="text-dark fs-7">{bw.name}</strong>
                        <div className="d-flex align-items-center gap-2">
                          <span className={`badge ${bw.pumpStatus === 'ON' ? 'bg-success' : 'bg-secondary'}`}>
                            {bw.pumpStatus}
                          </span>
                          <button
                            onClick={() => toggleBorewell(bw.id)}
                            className="btn btn-xs btn-outline-primary py-0.5 px-2 fs-7"
                            title="Toggle Pump ON/OFF"
                          >
                            <Power size={11} className="me-1 inline" />
                            {bw.pumpStatus === 'ON' ? 'Stop' : 'Start'}
                          </button>
                        </div>
                      </div>

                      <div className="row g-2 mt-1 fs-7">
                        <div className="col-6">
                          <span className="text-muted d-block">Yield Today:</span>
                          <strong className="text-dark">{bw.waterExtractedLitres.toLocaleString()} L</strong>
                        </div>
                        <div className="col-6">
                          <span className="text-muted d-block">Power Used:</span>
                          <strong className="text-primary">{bw.energyUsedKwh} kWh (₹{bw.costInr})</strong>
                        </div>
                        <div className="col-6">
                          <span className="text-muted d-block">Operating Time:</span>
                          <strong>{bw.operatingHoursToday} hrs</strong>
                        </div>
                        <div className="col-6">
                          <span className="text-muted d-block">Water Table:</span>
                          <strong className="text-success">{bw.waterTableMeters} m / {bw.depthMeters} m</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 2: Pump Network & Motor Telemetry ─────────────────── */}
        {activeTab === 'pumps-telemetry' && (
          <div className="animate-fade-in">
            <h6 className="fw-bold text-dark font-display mb-3">Active Campus Booster &amp; Transfer Pumps</h6>
            <div className="row g-3">
              {pumps.map((pump) => {
                const isTripped = pump.status === 'TRIPPED';
                const isOn = pump.status === 'ON';

                return (
                  <div key={pump.id} className="col-12 col-md-6">
                    <div className={`p-3.5 rounded-3 border h-100 shadow-2xs ${isTripped ? 'border-danger bg-danger-subtle bg-opacity-25' : 'bg-light'}`}>
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <div>
                          <span className="badge bg-white text-muted border mb-1" style={{ fontSize: '0.68rem' }}>{pump.type}</span>
                          <h6 className="fw-bold text-dark mb-0 font-display">{pump.name}</h6>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          <span className={`badge ${isTripped ? 'bg-danger' : isOn ? 'bg-success' : 'bg-secondary'}`}>
                            {pump.status}
                          </span>
                          <button
                            onClick={() => togglePump(pump.id)}
                            className={`btn btn-sm py-0.5 px-2.5 fs-7 fw-semibold ${isTripped ? 'btn-danger' : isOn ? 'btn-outline-danger' : 'btn-primary'}`}
                          >
                            <Power size={11} className="me-1 inline" />
                            {isTripped ? 'Reset Trip' : isOn ? 'Turn OFF' : 'Turn ON'}
                          </button>
                        </div>
                      </div>

                      <div className="row g-2 bg-white p-2.5 rounded-2 border mt-2 fs-7">
                        <div className="col-6">
                          <span className="text-muted d-block">Flow Rate:</span>
                          <strong className="text-primary fs-6">{pump.flowRateLpm} L/min</strong>
                        </div>
                        <div className="col-6">
                          <span className="text-muted d-block">Motor Rating:</span>
                          <strong className="text-dark">{pump.powerKw} kW (3-Phase)</strong>
                        </div>
                        <div className="col-6">
                          <span className="text-muted d-block">Run Hours Today:</span>
                          <strong className="text-dark">{pump.hoursToday} hrs</strong>
                        </div>
                        <div className="col-6">
                          <span className="text-muted d-block">Automation:</span>
                          <span className="badge bg-primary-subtle text-primary">SCADA Auto-Cutoff</span>
                        </div>
                      </div>

                      {pump.warning && (
                        <div className="p-2 bg-warning bg-opacity-20 text-warning-emphasis border border-warning rounded-2 fs-7 fw-semibold mt-2">
                          ⚠️ {pump.warning}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── TAB 3: Campus Water Source Balance ────────────────────── */}
        {activeTab === 'water-balance' && (
          <div className="animate-fade-in">
            <div className="row g-4 align-items-center">
              <div className="col-12 col-md-6">
                <h6 className="fw-bold text-dark font-display mb-3">Where Does Campus Water Come From?</h6>
                <div className="space-y-3">
                  {/* Source 1 */}
                  <div className="p-3 bg-light rounded-3 border">
                    <div className="d-flex justify-content-between align-items-center mb-1 fs-7">
                      <span className="fw-bold text-dark">🚜 Deep Groundwater Borewells</span>
                      <strong className="text-primary">{totalExtractedLitres.toLocaleString()} L ({bwShareTotalPct}%)</strong>
                    </div>
                    <div className="progress mb-1" style={{ height: 8 }}>
                      <div className="progress-bar bg-primary" style={{ width: `${bwShareTotalPct}%` }}></div>
                    </div>
                    <div className="text-muted fs-7" style={{ fontSize: '0.72rem' }}>
                      Submersible pump extraction from deep confined aquifers (180m). Fulfills {bwShareBlockPct}% of direct building block consumption.
                    </div>
                  </div>

                  {/* Source 2 */}
                  <div className="p-3 bg-light rounded-3 border">
                    <div className="d-flex justify-content-between align-items-center mb-1 fs-7">
                      <span className="fw-bold text-dark">♻️ STP Recycled Non-Potable Water</span>
                      <strong className="text-success">1,250,000 L (78.1%)</strong>
                    </div>
                    <div className="progress mb-1" style={{ height: 8 }}>
                      <div className="progress-bar bg-success" style={{ width: '45.8%' }}></div>
                    </div>
                    <div className="text-muted fs-7" style={{ fontSize: '0.72rem' }}>
                      MBBR biological treated water recycled for toilets, gardens, and bus washing.
                    </div>
                  </div>

                  {/* Source 3 */}
                  <div className="p-3 bg-light rounded-3 border">
                    <div className="d-flex justify-content-between align-items-center mb-1 fs-7">
                      <span className="fw-bold text-dark">🚰 Municipal / Canal Supply Sump Feed</span>
                      <strong className="text-info">643,700 L (45.3%)</strong>
                    </div>
                    <div className="progress mb-1" style={{ height: 8 }}>
                      <div className="progress-bar bg-info" style={{ width: '45.3%' }}></div>
                    </div>
                    <div className="text-muted fs-7" style={{ fontSize: '0.72rem' }}>
                      Bulk institutional intake into Central Sump for RO purification &amp; general lab use.
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12 col-md-6">
                <div className="p-4 bg-light rounded-4 border text-center">
                  <span className="badge bg-primary text-white px-3 py-1.5 fw-bold mb-2">CAMPUS WATER BALANCE</span>
                  <h3 className="fw-bold font-display text-dark mb-1">1,599,750 L</h3>
                  <div className="text-muted fs-7 mb-3">Total Campus Daily Water Demand (Metered Academic Blocks: {blockConsumptionLitres.toLocaleString()} L)</div>

                  <div className="p-3 bg-white rounded-3 border text-start fs-7">
                    <div className="d-flex justify-content-between py-1 border-bottom">
                      <span className="text-muted">Circular Water Proportion:</span>
                      <strong className="text-success">45.8% (STP Recycled)</strong>
                    </div>
                    <div className="d-flex justify-content-between py-1 border-bottom">
                      <span className="text-muted">Freshwater Extraction Pressure:</span>
                      <strong className="text-primary">Reduced by 45.8% via Recycling</strong>
                    </div>
                    <div className="d-flex justify-content-between pt-1">
                      <span className="text-muted">Rainwater Buffer Available:</span>
                      <strong className="text-info">850,000 L Free Volume</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 4: Sensor Telemetry & Flow Analysis (How It Works) ── */}
        {activeTab === 'how-it-works' && (
          <div className="animate-fade-in">
            <h6 className="fw-bold text-dark font-display mb-3">
              IoT Sensor Network &amp; Telemetry Pipeline (Operational Architecture)
            </h6>

            <div className="row g-3">
              <div className="col-12 col-md-6 col-xl-3">
                <div className="p-3 bg-light rounded-3 border h-100 shadow-2xs">
                  <div className="badge bg-primary text-white mb-2">STEP 1: FLOW MEASUREMENT</div>
                  <strong className="text-dark fs-6 d-block">Electromagnetic Flow Meters</strong>
                  <p className="text-muted fs-7 mt-1">
                    Faraday's Law sensors installed on discharge headers measure instantaneous flow velocity ($L/min$) without mechanical impellers, integrating continuous litres extracted.
                  </p>
                </div>
              </div>

              <div className="col-12 col-md-6 col-xl-3">
                <div className="p-3 bg-light rounded-3 border h-100 shadow-2xs">
                  <div className="badge bg-warning text-dark mb-2">STEP 2: POWER TELEMETRY</div>
                  <strong className="text-dark fs-6 d-block">Current Transformer (CT) Meters</strong>
                  <p className="text-muted fs-7 mt-1">
                    Split-core CT coils on 3-phase 415V pump panels compute instantaneous $kW$, operating hours, and calculate the exact hydro-efficiency metric: <strong>Litres per kWh</strong>.
                  </p>
                </div>
              </div>

              <div className="col-12 col-md-6 col-xl-3">
                <div className="p-3 bg-light rounded-3 border h-100 shadow-2xs">
                  <div className="badge bg-info text-white mb-2">STEP 3: WATER TABLE SENSING</div>
                  <strong className="text-dark fs-6 d-block">Hydrostatic Piezometers</strong>
                  <p className="text-muted fs-7 mt-1">
                    Submersible pressure transducers lowered to 180m record hydrostatic head pressure, calculating the static water table depth ($42m$) to detect seasonal aquifer depletion.
                  </p>
                </div>
              </div>

              <div className="col-12 col-md-6 col-xl-3">
                <div className="p-3 bg-light rounded-3 border h-100 shadow-2xs">
                  <div className="badge bg-success text-white mb-2">STEP 4: SCADA AUTO-INTERLOCK</div>
                  <strong className="text-dark fs-6 d-block">ESP32 Level Relay Cutoff</strong>
                  <p className="text-muted fs-7 mt-1">
                    When overhead ultrasonic sensors detect level $\ge 95\%$ (e.g. Bhaskar Bhavan tank), an automated signal dispatches to the pump relay to shut down and avoid tank overflow.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BorewellsPumpsIntegration;
