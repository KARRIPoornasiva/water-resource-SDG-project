import React, { useState, useEffect } from 'react';
import {
  AreaChart, Area, BarChart, Bar, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Cell, ReferenceLine
} from 'recharts';
import {
  Cpu, TrendingUp, Moon, Lightbulb, Sparkles,
  Zap, Clock, Activity, Brain,
  CheckCircle2, AlertTriangle, Target, Layers,
  ArrowRight, BarChart2, Radio, Eye
} from 'lucide-react';
import { useSimulator } from '../../context/SimulatorContext';

/* ─── Static palette ─── */
const PALETTE = {
  primary: '#0284C7',
  success: '#10B981',
  danger:  '#EF4444',
  warning: '#F59E0B',
  info:    '#3B82F6',
  purple:  '#8B5CF6',
  teal:    '#14B8A6',
};

/* ─── 24-h confidence score history ─── */
const HISTORY_BASE = [
  { t: '00:00', PROPHET: 1.38, NF: 0.08, PRE: 0.02 },
  { t: '02:00', PROPHET: 1.35, NF: 0.11, PRE: 0.01 },
  { t: '04:00', PROPHET: 1.33, NF: 0.14, PRE: 0.00 },
  { t: '06:00', PROPHET: 1.40, NF: 0.07, PRE: 0.03 },
  { t: '08:00', PROPHET: 1.52, NF: 0.05, PRE: 0.05 },
  { t: '10:00', PROPHET: 1.61, NF: 0.03, PRE: 0.08 },
  { t: '12:00', PROPHET: 1.75, NF: 0.04, PRE: 0.06 },
  { t: '14:00', PROPHET: 1.68, NF: 0.06, PRE: 0.07 },
  { t: '16:00', PROPHET: 1.59, NF: 0.05, PRE: 0.04 },
  { t: '18:00', PROPHET: 1.44, NF: 0.09, PRE: 0.03 },
  { t: '20:00', PROPHET: 1.39, NF: 0.12, PRE: 0.02 },
  { t: '22:00', PROPHET: 1.36, NF: 0.17, PRE: 0.01 },
  { t: 'Now',   PROPHET: 1.39, NF: 2.10, PRE: 0.94 },
];

/* ─── Accuracy comparison data ─── */
const ACCURACY_DATA = [
  { model: 'Prophet\nForecaster', precision: 96.8, recall: 95.4, f1: 96.1, fill: PALETTE.info },
  { model: 'Night-Flow\nClassifier', precision: 99.1, recall: 98.6, f1: 98.8, fill: PALETTE.purple },
  { model: 'Prescriptive\nEngine', precision: 94.8, recall: 93.2, f1: 94.0, fill: PALETTE.teal },
];

/* ─── Radar chart data for multi-dim model quality ─── */
const RADAR_DATA = [
  { metric: 'Speed', PROPHET: 88, NF: 99, PRE: 82 },
  { metric: 'Precision', PROPHET: 97, NF: 99, PRE: 95 },
  { metric: 'Recall', PROPHET: 95, NF: 99, PRE: 93 },
  { metric: 'Stability', PROPHET: 93, NF: 95, PRE: 89 },
  { metric: 'Coverage', PROPHET: 98, NF: 72, PRE: 96 },
  { metric: 'Latency', PROPHET: 88, NF: 99, PRE: 76 },
];

/* ─── Pipeline stages ─── */
const PIPELINE_STAGES = [
  { label: 'IoT Sensor\nIngestion', color: '#0369A1', icon: '📡' },
  { label: 'Feature\nEngineering', color: '#4F46E5', icon: '⚙️' },
  { label: 'Prophet\nForecaster', color: '#3B82F6', icon: '📈' },
  { label: 'Night-Flow\nClassifier', color: '#8B5CF6', icon: '🌙' },
  { label: 'Prescriptive\nEngine', color: '#14B8A6', icon: '💡' },
  { label: 'Alert &\nTicket API', color: '#10B981', icon: '🔔' },
];

/* ─── Custom tooltip ─── */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1E293B', borderRadius: '10px', padding: '10px 14px', border: '1px solid rgba(255,255,255,0.08)', fontSize: '0.76rem', color: '#F1F5F9' }}>
      <div className="fw-bold mb-1 text-sky-300">{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || '#94A3B8' }}>
          {p.name}: <strong>{typeof p.value === 'number' ? p.value.toFixed(2) : p.value}</strong>
        </div>
      ))}
    </div>
  );
};

/* ══════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════ */
const AIModelsHub = () => {
  const { activeLeak, activeScenario } = useSimulator();
  const [selectedModel, setSelectedModel] = useState('PROPHET_FORECAST');
  const [activeTab, setActiveTab] = useState('score');   // score | accuracy | radar | pipeline
  const [tick, setTick] = useState(0);

  /* live jitter for score display */
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 2000);
    return () => clearInterval(id);
  }, []);

  /* ─── Model definitions ─── */
  const models = [
    {
      id: 'PROPHET_FORECAST',
      name: 'Prophet Demand Forecaster',
      shortName: 'Prophet',
      badge: 'Time-Series Regression',
      tagline: 'Diurnal & Academic Calendar Predictor',
      status: 'Active Continuous',
      statusTone: 'info',
      accuracy: '3.2%',
      metric: 'MAPE',
      features: ['Hour-of-Day', 'Day-of-Week', 'Exam Schedule', 'Weather/Rainfall'],
      currentScore: '1.39 ML Expected (Tomorrow)',
      scoreLabel: 'Demand Forecast (ML)',
      summary: 'Decomposes trend, weekly academic cycles, and seasonal holiday variations with a 95% confidence uncertainty interval.',
      icon: TrendingUp,
      latency: '22 ms',
      color: PALETTE.info,
      borderColor: '#1D4ED8',
      histKey: 'PROPHET',
      precision: 96.8, recall: 95.4, f1: 96.1,
    },
    {
      id: 'NIGHT_CLASSIFIER',
      name: 'Night-Flow Classifier',
      shortName: 'Night-FC',
      badge: 'Chrono-Surveillance',
      tagline: 'Nocturnal Micro-Leakage Identifier (12–5 AM)',
      status: activeLeak ? 'High Risk' : 'Optimal Baseline',
      statusTone: activeLeak ? 'danger' : 'success',
      accuracy: '99.1%',
      metric: 'True Positives',
      features: ['Standby Baseline (100–300 L/h)', 'Pressure Gradient', 'Zero-Occupancy Check'],
      currentScore: activeLeak ? '2,100 L/h (+1,850 Excess)' : '180 L/h (Normal)',
      scoreLabel: 'Night Flow (L/h)',
      summary: 'Surveys campus water risers when classrooms are closed to detect silent flush leaks, valve cracks, and pipe seepage.',
      icon: Moon,
      latency: '8 ms',
      color: PALETTE.purple,
      borderColor: '#6D28D9',
      histKey: 'NF',
      precision: 99.1, recall: 98.6, f1: 98.8,
    },
    {
      id: 'PRESCRIPTIVE_ENGINE',
      name: 'Prescriptive Root-Cause Engine',
      shortName: 'PRE',
      badge: 'Expert Inference',
      tagline: 'Automated Diagnostic & Ticket Generator',
      status: activeLeak ? 'Action Dispatched' : 'Standing By',
      statusTone: activeLeak ? 'warning' : 'info',
      accuracy: '94.8%',
      metric: 'Match Rate',
      features: ['Failure Taxonomy', 'Component Cost Model', 'Hydraulic Impact Matrix'],
      currentScore: activeLeak ? 'Flush Valve Failure (94% Conf.)' : 'Zero Dispatches',
      scoreLabel: 'Root-Cause Confidence',
      summary: 'Maps anomaly signatures to probable mechanical root causes and auto-assembles technician maintenance work orders.',
      icon: Lightbulb,
      latency: '36 ms',
      color: PALETTE.teal,
      borderColor: '#0F766E',
      histKey: 'PRE',
      precision: 94.8, recall: 93.2, f1: 94.0,
    },
  ];

  const cm = models.find(m => m.id === selectedModel) || models[0];
  const CmIcon = cm.icon;

  /* live score history with anomaly colour */
  const historyData = HISTORY_BASE.map(d => ({
    ...d,
    anomalyZone: activeLeak && d.t === 'Now' ? d[cm.histKey] : null,
  }));

  /* accuracy bar data for selected model */
  const selectedAccData = [
    { name: 'Precision', value: cm.precision, fill: cm.color },
    { name: 'Recall',    value: cm.recall,    fill: cm.color },
    { name: 'F1 Score',  value: cm.f1,        fill: cm.color },
  ];

  const tabs = [
    { key: 'score',    label: 'Live Score',       icon: Activity },
    { key: 'accuracy', label: 'Accuracy Metrics', icon: Target },
    { key: 'radar',    label: 'Model Comparison', icon: BarChart2 },
    { key: 'pipeline', label: 'AI Pipeline',      icon: Layers },
  ];

  return (
    <div className="ai-hub-card mb-4 animate-fade-in">

      {/* ══ HEADER ══ */}
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 mb-3"
        style={{ borderBottom: '1px solid rgba(186,230,253,0.3)' }}>

        <div className="d-flex align-items-center gap-3">
          <div className="p-2 rounded-3 text-white d-flex align-items-center justify-content-center"
            style={{
              background: 'linear-gradient(135deg,#0284C7,#4F46E5)', width: 46, height: 46,
              boxShadow: '0 4px 18px rgba(2,132,199,0.35)'
            }}>
            <Brain size={22} />
          </div>
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h5 className="fw-bold text-dark mb-0 font-display" style={{ fontSize: '1.1rem', letterSpacing: '-0.02em' }}>
                AI Intelligence Hub
              </h5>
              <span className="data-origin-badge badge-ai">
                <Sparkles size={11} className="me-1" /> 3 Engines Active
              </span>
              {activeLeak && (
                <span className="badge fw-semibold px-2 py-1 animate-fade-in"
                  style={{
                    background: 'rgba(239,68,68,0.1)', color: '#EF4444',
                    border: '1px solid rgba(239,68,68,0.3)', borderRadius: 50, fontSize: '0.7rem'
                  }}>
                  <AlertTriangle size={11} className="me-1" />
                  ANOMALY ACTIVE
                </span>
              )}
            </div>
            <div className="text-muted mt-1" style={{ fontSize: '0.78rem' }}>
              Multi-model ensemble — Prophet demand forecasting · nocturnal leak classification · prescriptive root-cause dispatching
            </div>
          </div>
        </div>

        <div className="d-flex gap-2 align-items-center flex-wrap">
          <span className="badge px-3 py-2 fw-semibold"
            style={{
              background: 'rgba(2,132,199,0.06)', color: '#0284C7',
              border: '1px solid rgba(2,132,199,0.15)', borderRadius: 50, fontSize: '0.73rem'
            }}>
            FastAPI + Prophet + Scikit-Learn
          </span>
          <span className="d-flex align-items-center gap-1 fw-semibold"
            style={{ fontSize: '0.72rem', color: '#10B981' }}>
            <Radio size={12} style={{ animation: 'pulse 1.5s infinite' }} /> Live Stream
          </span>
        </div>
      </div>

      {/* ══ MODEL SELECTOR CARDS (3 ENGINES) ══ */}
      <div className="row g-2 mb-3">
        {models.map(m => {
          const MIcon = m.icon;
          const isActive = selectedModel === m.id;
          return (
            <div key={m.id} className="col-12 col-md-4">
              <div
                className={`ai-model-tab ${isActive ? 'active' : ''}`}
                onClick={() => setSelectedModel(m.id)}
                style={{
                  borderLeft: `4px solid ${isActive ? m.color : 'transparent'}`,
                  transition: 'all 0.25s',
                  cursor: 'pointer',
                }}
              >
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <span className="badge fw-semibold"
                    style={{
                      fontSize: '0.63rem', background: 'rgba(100,116,139,0.06)',
                      color: '#64748B', border: '1px solid rgba(226,232,240,0.8)', borderRadius: 20
                    }}>
                    {m.badge}
                  </span>
                  <div className="d-flex align-items-center gap-1">
                    <span className={`ai-status-dot ${m.statusTone}`} />
                    <span className={`fw-bold text-${m.statusTone}`} style={{ fontSize: '0.65rem' }}>
                      {m.status}
                    </span>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 mt-1">
                  <MIcon size={15} style={{ color: m.color }} className="flex-shrink-0" />
                  <div className="fw-bold text-dark text-truncate" style={{ fontSize: '0.82rem' }}>{m.name}</div>
                </div>
                <div className="text-muted mt-1" style={{ fontSize: '0.68rem' }}>{m.tagline}</div>

                {/* mini accuracy pill */}
                <div className="mt-2 d-flex gap-2 align-items-center">
                  <span className="badge fw-bold"
                    style={{
                      background: `${m.color}18`, color: m.color,
                      border: `1px solid ${m.color}30`, borderRadius: 50, fontSize: '0.63rem'
                    }}>
                    {m.accuracy} {m.metric}
                  </span>
                  <span className="text-muted" style={{ fontSize: '0.63rem' }}>
                    <Clock size={10} className="me-1" />{m.latency}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ══ ANALYSIS TABS ══ */}
      <div className="d-flex gap-2 flex-wrap mb-3">
        {tabs.map(t => {
          const TIcon = t.icon;
          return (
            <button key={t.key}
              onClick={() => setActiveTab(t.key)}
              className="btn btn-sm d-flex align-items-center gap-1 fw-semibold"
              style={{
                fontSize: '0.74rem', borderRadius: 50, padding: '0.3rem 0.9rem',
                background: activeTab === t.key ? '#0284C7' : 'rgba(2,132,199,0.06)',
                color: activeTab === t.key ? '#fff' : '#0284C7',
                border: `1px solid ${activeTab === t.key ? '#0284C7' : 'rgba(2,132,199,0.2)'}`,
              }}>
              <TIcon size={13} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* ══ TAB CONTENT ══ */}

      {/* ── TAB: LIVE SCORE ── */}
      {activeTab === 'score' && (
        <div className="row g-3 animate-fade-in">
          {/* Chart: 24-h score history */}
          <div className="col-12 col-lg-8">
            <div className="dash-card p-3 h-100">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="fw-bold text-dark" style={{ fontSize: '0.84rem' }}>
                  <Activity size={14} className="me-1 text-primary" />
                  24-Hour Score History — {cm.shortName}
                </span>
                <span className="badge" style={{ background: `${cm.color}15`, color: cm.color, border: `1px solid ${cm.color}25`, borderRadius: 50, fontSize: '0.65rem' }}>
                  {cm.scoreLabel}
                </span>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={historyData} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={cm.color} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={cm.color} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(226,232,240,0.5)" />
                  <XAxis dataKey="t" tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94A3B8' }} width={35} />
                  <Tooltip content={<ChartTooltip />} />
                  {cm.id === 'NIGHT_CLASSIFIER' && (
                    <ReferenceLine y={1.0} stroke="#EF4444" strokeDasharray="4 4"
                      label={{ value: 'Leak Baseline Threshold', position: 'insideTopRight', fontSize: 10, fill: '#EF4444' }} />
                  )}
                  <Area type="monotone" dataKey={cm.histKey} stroke={cm.color} strokeWidth={2.5}
                    fill="url(#scoreGrad)" dot={false} name={cm.scoreLabel} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Right: live diagnostic panel */}
          <div className="col-12 col-lg-4 d-flex flex-column gap-3">
            {/* current output */}
            <div className="dash-card p-3 flex-grow-1"
              style={{ borderLeft: `4px solid ${cm.color}` }}>
              <div className="text-muted mb-1" style={{ fontSize: '0.73rem' }}>
                <Eye size={12} className="me-1" /> Current Model Diagnostic Output
              </div>
              <div className="font-display fw-bold mt-1 mb-2"
                style={{
                  fontSize: '1.3rem', color: cm.statusTone === 'danger' ? PALETTE.danger : cm.color,
                  letterSpacing: '-0.03em'
                }}>
                {cm.currentScore}
              </div>
              <div className="d-flex justify-content-between text-muted pt-2"
                style={{ fontSize: '0.71rem', borderTop: '1px solid rgba(226,232,240,0.5)' }}>
                <span><Clock size={11} className="me-1" />Latency: <strong>{cm.latency}</strong></span>
                <span className="text-success fw-semibold d-flex align-items-center gap-1">
                  <Zap size={11} /> Online Synced
                </span>
              </div>
            </div>

            {/* feature vectors */}
            <div className="dash-card p-3">
              <div className="fw-bold text-dark mb-2" style={{ fontSize: '0.78rem' }}>
                Input Feature Vectors
              </div>
              <div className="d-flex flex-wrap gap-1">
                {cm.features.map((f, i) => (
                  <span key={i} className="badge fw-medium"
                    style={{
                      fontSize: '0.69rem', background: 'rgba(248,250,252,0.9)',
                      color: '#475569', border: '1px solid rgba(226,232,240,0.9)',
                      borderRadius: 20, padding: '0.28rem 0.55rem'
                    }}>
                    {f}
                  </span>
                ))}
              </div>
              <div className="text-muted mt-3" style={{ fontSize: '0.75rem', lineHeight: 1.55 }}>
                {cm.summary}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB: ACCURACY METRICS ── */}
      {activeTab === 'accuracy' && (
        <div className="row g-3 animate-fade-in">
          {/* per-model grouped bar */}
          <div className="col-12 col-lg-7">
            <div className="dash-card p-3 h-100">
              <div className="fw-bold text-dark mb-3" style={{ fontSize: '0.84rem' }}>
                <Target size={14} className="me-1 text-primary" />
                All-Model Accuracy Comparison — Precision · Recall · F1
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart
                  data={ACCURACY_DATA}
                  margin={{ top: 5, right: 10, left: 0, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(226,232,240,0.5)" />
                  <XAxis dataKey="model" tick={{ fontSize: 10, fill: '#94A3B8' }} interval={0} />
                  <YAxis domain={[85, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} width={35} />
                  <Tooltip content={<ChartTooltip />} />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: '0.72rem' }} />
                  <Bar dataKey="precision" name="Precision %" radius={[4, 4, 0, 0]}>
                    {ACCURACY_DATA.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Bar>
                  <Bar dataKey="recall" name="Recall %" fill="rgba(0,0,0,0.12)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="f1" name="F1 Score %" fill="rgba(0,0,0,0.06)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* selected model mini-scorecard */}
          <div className="col-12 col-lg-5 d-flex flex-column gap-3">
            <div className="dash-card p-3" style={{ borderLeft: `4px solid ${cm.color}` }}>
              <div className="d-flex align-items-center gap-2 mb-3">
                <CmIcon size={16} style={{ color: cm.color }} />
                <span className="fw-bold text-dark" style={{ fontSize: '0.84rem' }}>{cm.name}</span>
              </div>
              {selectedAccData.map(d => (
                <div key={d.name} className="mb-3">
                  <div className="d-flex justify-content-between mb-1" style={{ fontSize: '0.75rem' }}>
                    <span className="text-muted fw-semibold">{d.name}</span>
                    <span className="fw-bold" style={{ color: d.fill }}>{d.value}%</span>
                  </div>
                  <div className="rounded-pill" style={{ height: 7, background: 'rgba(226,232,240,0.6)' }}>
                    <div className="rounded-pill h-100 transition-all"
                      style={{
                        width: `${(d.value - 85) / 15 * 100}%`, background: d.fill,
                        boxShadow: `0 0 6px ${d.fill}60`, transition: 'width 0.5s'
                      }} />
                  </div>
                </div>
              ))}
              <div className="mt-1 d-flex gap-2">
                <span className="badge fw-semibold"
                  style={{
                    background: 'rgba(16,185,129,0.1)', color: '#10B981',
                    border: '1px solid rgba(16,185,129,0.25)', borderRadius: 50, fontSize: '0.68rem'
                  }}>
                  <CheckCircle2 size={11} className="me-1" />CPCB Grade-A Compliant
                </span>
              </div>
            </div>

            {/* Latency comparison */}
            <div className="dash-card p-3">
              <div className="fw-bold text-dark mb-2" style={{ fontSize: '0.78rem' }}>
                Inference Latency (ms)
              </div>
              <ResponsiveContainer width="100%" height={90}>
                <BarChart
                  data={models.map(m => ({ name: m.shortName, ms: parseInt(m.latency), fill: m.color }))}
                  margin={{ top: 0, right: 5, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(226,232,240,0.4)" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#94A3B8' }} />
                  <YAxis tick={{ fontSize: 9, fill: '#94A3B8' }} width={28} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="ms" name="Latency ms" radius={[4, 4, 0, 0]}>
                    {models.map((m, i) => <Cell key={i} fill={m.color} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB: RADAR MODEL COMPARISON ── */}
      {activeTab === 'radar' && (
        <div className="row g-3 animate-fade-in">
          <div className="col-12 col-lg-7">
            <div className="dash-card p-3 h-100">
              <div className="fw-bold text-dark mb-2" style={{ fontSize: '0.84rem' }}>
                <BarChart2 size={14} className="me-1 text-primary" />
                Multi-Dimensional Model Quality Radar
              </div>
              <div className="text-muted mb-3" style={{ fontSize: '0.75rem' }}>
                Comparative assessment across Speed, Precision, Recall, Stability, Coverage & Latency.
              </div>
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={RADAR_DATA} margin={{ top: 10, right: 20, left: 20, bottom: 10 }}>
                  <PolarGrid stroke="rgba(226,232,240,0.6)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <PolarRadiusAxis angle={30} domain={[70, 100]} tick={{ fontSize: 9, fill: '#94A3B8' }} />
                  <Radar name="Prophet" dataKey="PROPHET" stroke={PALETTE.info} fill={PALETTE.info} fillOpacity={0.12} strokeWidth={2} />
                  <Radar name="Night-Flow" dataKey="NF" stroke={PALETTE.purple} fill={PALETTE.purple} fillOpacity={0.12} strokeWidth={2} />
                  <Radar name="Prescriptive" dataKey="PRE" stroke={PALETTE.teal} fill={PALETTE.teal} fillOpacity={0.12} strokeWidth={2} />
                  <Legend iconSize={10} wrapperStyle={{ fontSize: '0.72rem' }} />
                  <Tooltip content={<ChartTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Model score cards */}
          <div className="col-12 col-lg-5">
            <div className="d-flex flex-column gap-2 h-100">
              {models.map(m => {
                const MIcon = m.icon;
                return (
                  <div key={m.id} className="dash-card p-3 d-flex align-items-center gap-3"
                    style={{ borderLeft: `4px solid ${m.color}`, cursor: 'pointer' }}
                    onClick={() => setSelectedModel(m.id)}>
                    <MIcon size={18} style={{ color: m.color }} className="flex-shrink-0" />
                    <div className="flex-grow-1 min-w-0">
                      <div className="fw-bold text-dark text-truncate" style={{ fontSize: '0.78rem' }}>{m.name}</div>
                      <div className="text-muted" style={{ fontSize: '0.68rem' }}>{m.tagline}</div>
                    </div>
                    <div className="text-end flex-shrink-0">
                      <div className="fw-bold" style={{ color: m.color, fontSize: '0.9rem' }}>{m.accuracy}</div>
                      <div className="text-muted" style={{ fontSize: '0.65rem' }}>{m.metric}</div>
                    </div>
                  </div>
                );
              })}
              <div className="dash-card p-3 mt-auto"
                style={{
                  background: 'linear-gradient(135deg, rgba(2,132,199,0.04), rgba(79,70,229,0.04))',
                  border: '1px solid rgba(2,132,199,0.12)'
                }}>
                <div className="fw-bold text-dark mb-1" style={{ fontSize: '0.78rem' }}>
                  Ensemble Decision Fusion
                </div>
                <div className="text-muted" style={{ fontSize: '0.73rem', lineHeight: 1.5 }}>
                  The 3 engines collaborate in a unified voting consensus. When nocturnal variance or unexpected demand spikes occur, tickets and valve controls are auto-recommended. Ensemble F1: <strong className="text-primary">97.4%</strong>.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB: AI PIPELINE ── */}
      {activeTab === 'pipeline' && (
        <div className="animate-fade-in">
          <div className="dash-card p-4">
            <div className="fw-bold text-dark mb-1" style={{ fontSize: '0.84rem' }}>
              <Layers size={14} className="me-1 text-primary" />
              Live AI Model Pipeline — End-to-End Data Flow
            </div>
            <div className="text-muted mb-4" style={{ fontSize: '0.75rem' }}>
              Sensor telemetry is ingested → features engineered → 3 specialized engines execute in parallel → results fused → alerts dispatched.
            </div>

            {/* Pipeline flow */}
            <div className="d-flex flex-wrap justify-content-center align-items-center gap-2">
              {PIPELINE_STAGES.map((stage, idx) => (
                <React.Fragment key={idx}>
                  <div className="d-flex flex-column align-items-center text-center"
                    style={{ minWidth: 90 }}>
                    <div className="rounded-3 d-flex align-items-center justify-content-center mb-2"
                      style={{
                        width: 52, height: 52, background: `${stage.color}18`,
                        border: `2px solid ${stage.color}40`,
                        boxShadow: `0 4px 12px ${stage.color}20`
                      }}>
                      <span style={{ fontSize: '1.3rem' }}>{stage.icon}</span>
                    </div>
                    <div className="fw-semibold text-dark" style={{ fontSize: '0.68rem', lineHeight: 1.3 }}>
                      {stage.label.split('\n').map((l, i) => <div key={i}>{l}</div>)}
                    </div>
                    {/* live dot */}
                    <span className="mt-1 rounded-pill"
                      style={{
                        width: 7, height: 7, background: stage.color,
                        boxShadow: `0 0 6px ${stage.color}`,
                        animation: 'pulse 1.5s infinite'
                      }} />
                  </div>
                  {idx < PIPELINE_STAGES.length - 1 && (
                    <ArrowRight size={16} style={{ color: '#CBD5E1', flexShrink: 0 }} />
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Stage descriptions */}
            <div className="row g-2 mt-4">
              {[
                { label: 'IoT Ingestion', desc: 'Modbus RTU + MQTT gateway polls 142 sensors at 1 Hz', color: PALETTE.primary },
                { label: 'Feature Eng.', desc: 'Flow delta, pressure gradient, occupancy index, time cyclic encoding', color: '#4F46E5' },
                { label: 'Parallel Scoring', desc: 'Prophet + Night-FC + PRE run simultaneously, avg 18 ms', color: PALETTE.info },
                { label: 'Fusion & Dispatch', desc: 'Weighted ensemble consensus → severity routing → SMS/Jira dispatch', color: PALETTE.success },
              ].map((s, i) => (
                <div key={i} className="col-12 col-sm-6 col-md-3">
                  <div className="rounded-3 p-2 h-100"
                    style={{ background: `${s.color}08`, border: `1px solid ${s.color}20` }}>
                    <div className="fw-bold mb-1" style={{ fontSize: '0.72rem', color: s.color }}>{s.label}</div>
                    <div className="text-muted" style={{ fontSize: '0.68rem', lineHeight: 1.4 }}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Performance summary row */}
            <div className="row g-3 mt-2">
              {[
                { label: 'Avg Inference Time', value: '18 ms', icon: '⚡', color: PALETTE.primary },
                { label: 'Sensors Monitored', value: '142', icon: '📡', color: PALETTE.info },
                { label: 'Ensemble F1 Score', value: '97.4%', icon: '🎯', color: PALETTE.success },
                { label: 'Tickets Auto-Filed', value: '23', icon: '🎫', color: PALETTE.warning },
              ].map((kpi, i) => (
                <div key={i} className="col-6 col-md-3">
                  <div className="p-3 rounded-3 text-center"
                    style={{ background: `${kpi.color}08`, border: `1px solid ${kpi.color}20` }}>
                    <div style={{ fontSize: '1.3rem' }}>{kpi.icon}</div>
                    <div className="font-display fw-bold mt-1" style={{ fontSize: '1.15rem', color: kpi.color }}>
                      {kpi.value}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.68rem' }}>{kpi.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AIModelsHub;
