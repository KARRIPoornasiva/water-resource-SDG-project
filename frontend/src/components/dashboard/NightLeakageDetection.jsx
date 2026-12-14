import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Cell, ReferenceLine
} from 'recharts';
import {
  Moon, AlertCircle, ArrowRight, ShieldAlert, Sparkles, Clock,
  Droplets, ShieldCheck, CheckCircle2, TrendingUp, AlertTriangle,
  Building2, Home, Activity, Check, Wrench, Lock, Sliders
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useSimulator } from '../../context/SimulatorContext';

/* ─── 12:00 AM – 05:00 AM Chrono-Stream Telemetry ─── */
const CHRONO_STREAM_HOURLY = [
  { time: '11:00 PM', actual: 4800, baseline: 4500, status: 'Pre-Surveillance Window' },
  { time: '12:00 AM', actual: 1200, baseline: 420, status: 'Campus Lockout Active' },
  { time: '01:00 AM', actual: 2150, baseline: 380, status: 'Anomalous Step-Jump Flagged' },
  { time: '02:00 AM', actual: 2180, baseline: 320, status: 'Flat Mechanical Plateau' },
  { time: '03:00 AM', actual: 2160, baseline: 310, status: 'Unrelenting Micro-Loss' },
  { time: '04:00 AM', actual: 2140, baseline: 340, status: 'Persistent Overnight Loss' },
  { time: '05:00 AM', actual: 3800, baseline: 1200, status: 'Early Custodial Rise' },
];

/* ─── Custom Tooltip for Night-Time Chart ─── */
const CustomNightTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0]?.payload || {};
    const actual = data.nightFlow || data.actual || 0;
    const baseline = data.expectedNightFlow || data.baseline || 0;
    const excess = Math.max(0, actual - baseline);

    return (
      <div style={{
        background: '#1E293B',
        border: '1px solid #334155',
        borderRadius: '10px',
        padding: '10px 14px',
        color: '#F8FAFC',
        fontSize: '0.78rem',
        minWidth: 200,
        boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
      }}>
        <div className="fw-bold mb-1 pb-1 border-bottom border-secondary d-flex justify-content-between align-items-center">
          <span className="text-info">{data.name || data.shortCode || label}</span>
          <span className="badge bg-dark text-secondary border border-secondary" style={{ fontSize: '0.65rem' }}>
            {data.category || 'Night Flow'}
          </span>
        </div>
        <div className="d-flex justify-content-between my-1">
          <span className="text-muted">Actual Night Flow:</span>
          <span className="fw-bold text-white">{actual.toLocaleString()} L/h</span>
        </div>
        <div className="d-flex justify-content-between my-1">
          <span className="text-muted">Expected Standby:</span>
          <span className="fw-semibold text-secondary">{baseline.toLocaleString()} L/h</span>
        </div>
        {excess > 0 && (
          <div className="d-flex justify-content-between pt-1 border-top border-secondary text-danger fw-bold">
            <span>Excess Leak Rate:</span>
            <span>+{excess.toLocaleString()} L/h</span>
          </div>
        )}
      </div>
    );
  }
  return null;
};

/* ══════════════════════════════════════════════════════════
   MAIN COMPONENT: NightLeakageDetection
══════════════════════════════════════════════════════════ */
const NightLeakageDetection = () => {
  const { blocks, activeLeak, nightLeak } = useSimulator();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('all-blocks'); // 'all-blocks' | 'chrono' | 'matrix' | 'mitigate'
  const [filterType, setFilterType] = useState('ALL'); // 'ALL' | 'COLLEGE' | 'HOSTEL' | 'EXCESS'
  const [isValveIsolated, setIsValveIsolated] = useState(false);

  /* Build enriched night flow dataset from blocks */
  const nightBlocksData = useMemo(() => {
    return blocks.map(b => {
      const isHostel = b.category?.toLowerCase().includes('hostel') || b.id.includes('hostel');
      // If active leak, Bhaskar Bhavan has abnormal spike
      let actualFlow = b.nightFlowLph || (isHostel ? 220 : 120);
      let baselineFlow = b.expectedNightFlowLph || (isHostel ? 200 : 110);

      if (b.code === 'Bhaskar Bhavan') {
        actualFlow = activeLeak && !isValveIsolated ? 2100 : 200;
        baselineFlow = 200;
      }

      const excess = Math.max(0, actualFlow - baselineFlow);
      const isCritical = excess >= 500;
      const isWarning = excess >= 100 && excess < 500;

      return {
        ...b,
        nightFlow: actualFlow,
        expectedNightFlow: baselineFlow,
        excess,
        isCritical,
        isWarning,
        isHostel,
        statusTone: isCritical ? 'danger' : isWarning ? 'warning' : 'success',
        color: isCritical ? '#EF4444' : isWarning ? '#F59E0B' : '#06B6D4'
      };
    });
  }, [blocks, activeLeak, isValveIsolated]);

  /* Filtered dataset */
  const filteredData = useMemo(() => {
    let list = [...nightBlocksData];
    if (filterType === 'COLLEGE') list = list.filter(b => !b.isHostel);
    else if (filterType === 'HOSTEL') list = list.filter(b => b.isHostel);
    else if (filterType === 'EXCESS') list = list.filter(b => b.excess > 50);

    return list.sort((a, b) => b.nightFlow - a.nightFlow);
  }, [nightBlocksData, filterType]);

  /* Summary Metrics */
  const totalNightFlow = nightBlocksData.reduce((s, b) => s + b.nightFlow, 0);
  const totalBaseline = nightBlocksData.reduce((s, b) => s + b.expectedNightFlow, 0);
  const totalExcess = Math.max(0, totalNightFlow - totalBaseline);
  const criticalBlocksCount = nightBlocksData.filter(b => b.isCritical).length;

  /* Handle Valve Isolation Simulation */
  const handleToggleValveIsolation = () => {
    const nextState = !isValveIsolated;
    setIsValveIsolated(nextState);

    if (nextState) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#0284C7', '#38BDF8', '#10B981']
      });
    }
  };

  return (
    <div className="dash-card mb-4 animate-fade-in" style={{
      background: 'linear-gradient(180deg, #0B1329 0%, #0F172A 100%)',
      color: '#F8FAFC',
      border: '1px solid rgba(56, 189, 248, 0.2)',
      boxShadow: '0 8px 32px rgba(2, 6, 23, 0.4)'
    }}>
      {/* ── CARD HEADER ── */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 border-bottom border-secondary border-opacity-25">
        <div className="d-flex align-items-center gap-3">
          <div className="p-2 rounded-3 text-white d-flex align-items-center justify-content-center"
            style={{ background: 'linear-gradient(135deg, #1E293B, #0284C7)', width: 44, height: 44, border: '1px solid rgba(56,189,248,0.4)' }}>
            <Moon size={22} className="text-info" />
          </div>
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h5 className="mb-0 text-white font-display fw-bold" style={{ fontSize: '1.1rem' }}>
                Nocturnal Chrono-Surveillance & Night Leakage Analytics
              </h5>
              <span className="badge px-3 py-1 fw-semibold" style={{ background: 'rgba(56,189,248,0.15)', color: '#38BDF8', border: '1px solid rgba(56,189,248,0.3)', borderRadius: 50, fontSize: '0.7rem' }}>
                <Clock size={11} className="me-1" /> 12:00 AM – 05:00 AM Window
              </span>
              {activeLeak && !isValveIsolated && (
                <span className="badge px-3 py-1 fw-semibold animate-pulse" style={{ background: 'rgba(239,68,68,0.2)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.4)', borderRadius: 50, fontSize: '0.7rem' }}>
                  <AlertTriangle size={11} className="me-1" /> Outlier Leak Active
                </span>
              )}
            </div>
            <div className="text-secondary mt-1" style={{ fontSize: '0.78rem' }}>
              Autonomous 1 Hz standby baseline telemetry. Isolates silent micro-seepage, faulty flush valves, and riser fractures when campus is asleep.
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span className="badge bg-dark border border-secondary text-info px-3 py-2" style={{ fontSize: '0.72rem' }}>
            Zero-Occupancy Mode
          </span>
          <button
            className="btn btn-sm btn-info text-dark fw-bold d-flex align-items-center gap-1"
            style={{ fontSize: '0.75rem', borderRadius: 50, padding: '0.35rem 0.9rem' }}
            onClick={() => navigate('/leak-detection')}
          >
            <span>Live Incident Map</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* ── LIVE NIGHT-TIME TELEMETRY RIBBON ── */}
      <div className="row g-2 my-3">
        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3" style={{ background: '#1E293B', border: '1px solid #334155' }}>
            <span className="text-secondary d-block" style={{ fontSize: '0.72rem' }}>
              <Droplets size={12} className="text-info me-1" /> Total Campus Night Flow
            </span>
            <div className="font-display fw-bold mt-1" style={{ fontSize: '1.3rem', color: totalExcess > 200 ? '#EF4444' : '#38BDF8' }}>
              {totalNightFlow.toLocaleString()} <span style={{ fontSize: '0.75rem' }}>L/hour</span>
            </div>
            <span className={`badge ${totalExcess > 0 ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'} mt-1`} style={{ fontSize: '0.64rem' }}>
              {totalExcess > 0 ? `+${totalExcess.toLocaleString()} L/h Excess` : 'Nominal Standby'}
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3" style={{ background: '#1E293B', border: '1px solid #334155' }}>
            <span className="text-secondary d-block" style={{ fontSize: '0.72rem' }}>
              <ShieldCheck size={12} className="text-success me-1" /> Expected Standby Baseline
            </span>
            <div className="font-display fw-bold text-white mt-1" style={{ fontSize: '1.3rem' }}>
              {totalBaseline.toLocaleString()} <span style={{ fontSize: '0.75rem' }}>L/hour</span>
            </div>
            <span className="text-secondary d-block mt-1" style={{ fontSize: '0.66rem' }}>
              Static pipe pressure & sensors
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3" style={{ background: '#1E293B', border: '1px solid #334155' }}>
            <span className="text-secondary d-block" style={{ fontSize: '0.72rem' }}>
              <AlertCircle size={12} className="text-danger me-1" /> Silent Daily Water Loss
            </span>
            <div className="font-display fw-bold text-danger mt-1" style={{ fontSize: '1.3rem' }}>
              {(totalExcess * 5).toLocaleString()} <span style={{ fontSize: '0.75rem' }}>L/night</span>
            </div>
            <span className="text-secondary d-block mt-1" style={{ fontSize: '0.66rem' }}>
              Over 5-hour surveillance window
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3" style={{ background: '#1E293B', border: '1px solid #334155' }}>
            <span className="text-secondary d-block" style={{ fontSize: '0.72rem' }}>
              <ShieldAlert size={12} className="text-warning me-1" /> High-Risk Outlier Block
            </span>
            <div className="font-display fw-bold text-warning mt-1 text-truncate" style={{ fontSize: '1.15rem' }}>
              {activeLeak && !isValveIsolated ? 'Bhaskar Bhavan (BB)' : 'All Blocks Normal'}
            </div>
            <span className="text-secondary d-block mt-1" style={{ fontSize: '0.66rem' }}>
              {activeLeak && !isValveIsolated ? 'Riser 3 Flush Valve (+1,900 L/h)' : 'Zero Critical Outliers'}
            </span>
          </div>
        </div>
      </div>

      {/* ── ANALYSIS NAVIGATION TABS ── */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div className="d-flex gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-2 fw-semibold"
            style={{
              fontSize: '0.74rem', borderRadius: 50, padding: '0.35rem 0.9rem',
              background: activeTab === 'all-blocks' ? '#0284C7' : 'rgba(30,41,59,0.8)',
              color: activeTab === 'all-blocks' ? '#fff' : '#94A3B8',
              border: `1px solid ${activeTab === 'all-blocks' ? '#38BDF8' : '#334155'}`
            }}
            onClick={() => setActiveTab('all-blocks')}
          >
            <Building2 size={13} /> Campus Blocks Night Flow ({filteredData.length})
          </button>

          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-2 fw-semibold"
            style={{
              fontSize: '0.74rem', borderRadius: 50, padding: '0.35rem 0.9rem',
              background: activeTab === 'chrono' ? '#0284C7' : 'rgba(30,41,59,0.8)',
              color: activeTab === 'chrono' ? '#fff' : '#94A3B8',
              border: `1px solid ${activeTab === 'chrono' ? '#38BDF8' : '#334155'}`
            }}
            onClick={() => setActiveTab('chrono')}
          >
            <Activity size={13} /> 12 AM – 5 AM Chrono-Stream
          </button>

          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-2 fw-semibold"
            style={{
              fontSize: '0.74rem', borderRadius: 50, padding: '0.35rem 0.9rem',
              background: activeTab === 'matrix' ? '#0284C7' : 'rgba(30,41,59,0.8)',
              color: activeTab === 'matrix' ? '#fff' : '#94A3B8',
              border: `1px solid ${activeTab === 'matrix' ? '#38BDF8' : '#334155'}`
            }}
            onClick={() => setActiveTab('matrix')}
          >
            <ShieldAlert size={13} /> Riser Health & Risk Matrix
          </button>

          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-2 fw-semibold"
            style={{
              fontSize: '0.74rem', borderRadius: 50, padding: '0.35rem 0.9rem',
              background: activeTab === 'mitigate' ? '#10B981' : 'rgba(30,41,59,0.8)',
              color: activeTab === 'mitigate' ? '#fff' : '#94A3B8',
              border: `1px solid ${activeTab === 'mitigate' ? '#10B981' : '#334155'}`
            }}
            onClick={() => setActiveTab('mitigate')}
          >
            <Wrench size={13} /> Automated Solenoid Isolation
          </button>
        </div>

        {/* Filter buttons for Bar Chart */}
        {activeTab === 'all-blocks' && (
          <div className="btn-group btn-group-sm" role="group">
            {[
              { id: 'ALL', label: 'All Blocks' },
              { id: 'COLLEGE', label: 'College Only' },
              { id: 'HOSTEL', label: 'Hostels Only' },
              { id: 'EXCESS', label: 'Anomalies Only' },
            ].map(f => (
              <button
                key={f.id}
                type="button"
                className={`btn btn-sm ${filterType === f.id ? 'btn-info text-dark fw-bold' : 'btn-dark text-secondary border-secondary'}`}
                style={{ fontSize: '0.7rem' }}
                onClick={() => setFilterType(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── TAB 1: ALL-BLOCKS NIGHT FLOW BAR CHART ── */}
      {activeTab === 'all-blocks' && (
        <div className="animate-fade-in">
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <BarChart
                data={filteredData}
                margin={{ top: 10, right: 10, left: 10, bottom: 30 }}
                barCategoryGap="20%"
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis
                  dataKey="shortCode"
                  tickLine={false}
                  axisLine={{ stroke: '#475569' }}
                  tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 600 }}
                  angle={-25}
                  textAnchor="end"
                  dy={8}
                />
                <YAxis
                  tickLine={false}
                  axisLine={{ stroke: '#475569' }}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                  tickFormatter={val => `${val} L/h`}
                />
                <Tooltip content={<CustomNightTooltip />} cursor={{ fill: 'rgba(51,65,85,0.4)' }} />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '10px', fontSize: '0.76rem', color: '#CBD5E1' }} />

                <Bar name="Actual Night Flow (L/h)" dataKey="nightFlow" radius={[4, 4, 0, 0]}>
                  {filteredData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.isCritical ? '#EF4444' : entry.isWarning ? '#F59E0B' : '#0284C7'}
                    />
                  ))}
                </Bar>

                <Bar name="Expected Standby Baseline (L/h)" dataKey="expectedNightFlow" fill="#64748B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center pt-2 mt-1 border-top border-secondary border-opacity-25" style={{ fontSize: '0.72rem' }}>
            <div className="d-flex flex-wrap gap-3">
              <span className="d-flex align-items-center gap-1">
                <span style={{ width: 10, height: 10, borderRadius: 2, background: '#EF4444', display: 'inline-block' }}></span>
                Critical Outlier (&gt;500 L/h Excess)
              </span>
              <span className="d-flex align-items-center gap-1">
                <span style={{ width: 10, height: 10, borderRadius: 2, background: '#F59E0B', display: 'inline-block' }}></span>
                Warning Spike (100–500 L/h Excess)
              </span>
              <span className="d-flex align-items-center gap-1">
                <span style={{ width: 10, height: 10, borderRadius: 2, background: '#0284C7', display: 'inline-block' }}></span>
                Nominal Baseline (&lt;100 L/h Standby)
              </span>
            </div>
            <span className="text-secondary">
              Surveillance: <strong>Continuous Chrono-Classifier Online</strong>
            </span>
          </div>
        </div>
      )}

      {/* ── TAB 2: 12 AM – 5 AM CHRONO-STREAM TIMELINE ── */}
      {activeTab === 'chrono' && (
        <div className="animate-fade-in">
          <div className="d-flex justify-content-between align-items-center mb-2 px-1">
            <span className="text-secondary" style={{ fontSize: '0.75rem' }}>
              Live telemetry tracking during the zero-occupancy window. Notice the flat continuous plateau from 01:00–04:00 AM denoting physical pipe leakage.
            </span>
            <span className="badge bg-danger-subtle text-danger border border-danger" style={{ fontSize: '0.68rem' }}>
              Signature: Non-Human Flat Discharge
            </span>
          </div>

          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer>
              <AreaChart data={CHRONO_STREAM_HOURLY} margin={{ top: 10, right: 15, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="nightFlowGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="nightBaselineGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="time" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} tickFormatter={val => `${val} L/h`} />
                <Tooltip content={<CustomNightTooltip />} />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '10px', fontSize: '0.76rem', color: '#CBD5E1' }} />

                <ReferenceLine y={450} stroke="#38BDF8" strokeDasharray="4 4"
                  label={{ value: 'Campus Nominal Standby (450 L/h)', position: 'insideTopRight', fill: '#38BDF8', fontSize: 10 }} />

                <Area
                  type="monotone"
                  name="Ingested Night Telemetry (L/h)"
                  dataKey="actual"
                  stroke="#EF4444"
                  strokeWidth={2.6}
                  fill="url(#nightFlowGrad)"
                />

                <Area
                  type="monotone"
                  name="Nominal Standby Baseline (L/h)"
                  dataKey="baseline"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  fill="url(#nightBaselineGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── TAB 3: BLOCK-BY-BLOCK RISER HEALTH & RISK MATRIX ── */}
      {activeTab === 'matrix' && (
        <div className="animate-fade-in">
          <div className="row g-2">
            {nightBlocksData.slice(0, 8).map((b, idx) => (
              <div key={idx} className="col-12 col-sm-6 col-lg-3">
                <div className="p-3 rounded-3 h-100" style={{
                  background: '#1E293B',
                  border: `1px solid ${b.isCritical ? '#EF4444' : b.isWarning ? '#F59E0B' : '#334155'}`,
                  borderLeft: `4px solid ${b.color}`
                }}>
                  <div className="d-flex justify-content-between align-items-start mb-1">
                    <span className="fw-bold text-white text-truncate" style={{ fontSize: '0.82rem' }}>
                      {b.code}
                    </span>
                    <span className={`badge bg-${b.statusTone}-subtle text-${b.statusTone}`} style={{ fontSize: '0.64rem' }}>
                      {b.isCritical ? 'Critical' : b.isWarning ? 'Warning' : 'Normal'}
                    </span>
                  </div>

                  <div className="d-flex justify-content-between align-items-baseline mt-2">
                    <div className="font-display fw-bold" style={{ fontSize: '1.2rem', color: b.color }}>
                      {b.nightFlow.toLocaleString()} <span style={{ fontSize: '0.68rem', color: '#94A3B8' }}>L/h</span>
                    </div>
                    <span className="text-secondary" style={{ fontSize: '0.72rem' }}>
                      Base: {b.expectedNightFlow} L/h
                    </span>
                  </div>

                  <div className="mt-2 pt-2 border-top border-secondary border-opacity-25 d-flex justify-content-between text-secondary" style={{ fontSize: '0.68rem' }}>
                    <span>{b.isHostel ? 'Residential Complex' : 'Academic Bhavan'}</span>
                    <span className={b.excess > 0 ? 'text-danger fw-semibold' : 'text-success'}>
                      {b.excess > 0 ? `+${b.excess} L/h Excess` : 'Zero Leakage'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 4: AUTOMATED SOLENOID ISOLATION ── */}
      {activeTab === 'mitigate' && (
        <div className="animate-fade-in">
          <div className="p-3 rounded-3" style={{ background: '#1E293B', border: '1px solid #334155' }}>
            <div className="row g-4 align-items-center">
              <div className="col-12 col-md-7">
                <div className="d-flex align-items-center gap-2 mb-2">
                  <Lock size={18} className="text-info" />
                  <h6 className="fw-bold text-white mb-0 font-display">
                    Smart Motorized Solenoid Valve Isolation Simulator
                  </h6>
                </div>
                <p className="text-secondary mb-3" style={{ fontSize: '0.78rem', lineHeight: 1.5 }}>
                  When an anomalous continuous night flow is confirmed across 3 consecutive 15-minute polling windows,
                  the AI Prescriptive Engine can trigger remote solenoid shutoff on the affected block's feed riser.
                </p>

                <div className="d-flex align-items-center gap-3">
                  <button
                    type="button"
                    className={`btn btn-sm fw-bold d-flex align-items-center gap-2 px-3 py-2 ${
                      isValveIsolated ? 'btn-danger' : 'btn-success text-dark'
                    }`}
                    style={{ borderRadius: 50, fontSize: '0.76rem' }}
                    onClick={handleToggleValveIsolation}
                  >
                    {isValveIsolated ? <Lock size={14} /> : <CheckCircle2 size={14} />}
                    {isValveIsolated ? 'Re-open Riser Valve (Simulate Normal Flow)' : 'Simulate Remote Solenoid Isolation (Bhaskar Bhavan)'}
                  </button>

                  <span className="text-info" style={{ fontSize: '0.72rem' }}>
                    {isValveIsolated ? '● Valve Isolated: Flow Dropped to 200 L/h' : '● Valve Open: Flow Active'}
                  </span>
                </div>
              </div>

              <div className="col-12 col-md-5">
                <div className="p-3 rounded-3" style={{ background: '#0F172A', border: '1px solid #334155' }}>
                  <div className="text-secondary" style={{ fontSize: '0.72rem' }}>Projected Savings from Auto-Isolation:</div>
                  <div className="font-display fw-bold text-success mt-1" style={{ fontSize: '1.4rem' }}>
                    {isValveIsolated ? '9,500 Litres / Night' : '0 Litres (Active Loss)'}
                  </div>
                  <div className="text-secondary mt-1" style={{ fontSize: '0.7rem' }}>
                    Annual Cost Prevention: <strong>₹ 2,18,000 / year</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── FOOTER DIAGNOSTIC NOTE ── */}
      <div className="mt-3 pt-2 border-top border-secondary border-opacity-25 d-flex flex-wrap justify-content-between align-items-center text-secondary" style={{ fontSize: '0.72rem' }}>
        <span>
          Diagnostic Note: Night-Flow Classifier flags mechanical failure signatures via continuous flat flow plateaus. Physical technician verification mandatory before permanent pipe alteration.
        </span>
        <span className="text-info d-flex align-items-center gap-1">
          <Activity size={12} /> Modbus Polling Rate: 1 Hz
        </span>
      </div>
    </div>
  );
};

export default NightLeakageDetection;
