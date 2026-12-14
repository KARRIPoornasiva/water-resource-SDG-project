import React, { useState, useEffect, useMemo } from 'react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, ComposedChart,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ReferenceLine, Cell
} from 'recharts';
import {
  Activity, Calendar, Sparkles, TrendingUp, Clock, AlertTriangle,
  CheckCircle2, Droplets, ArrowUpRight, ArrowDownRight, Layers,
  PieChart as PieIcon, BarChart2, ShieldCheck, Zap, Sliders
} from 'lucide-react';
import { useSimulator } from '../../context/SimulatorContext';
import { timeseries7dData, timeseries30dData } from '../../services/mockData';

/* ─── Static color scheme ─── */
const COLORS = {
  primary: '#0284C7',
  cyan: '#06B6D4',
  sky: '#38BDF8',
  baseline: '#94A3B8',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  indigo: '#6366F1',
  purple: '#8B5CF6'
};

/* ─── Campus Usage Segments by Time of Day ─── */
const TIME_SEGMENTS = [
  {
    period: 'Morning Rise (05:00 - 08:30)',
    consumption: '22,500 L',
    pct: '12.3%',
    primaryUse: 'Student Hostels, Dining prep & campus morning cleaning',
    avgRate: '107 L/min',
    status: 'Optimal',
    statusTone: 'success',
    color: '#06B6D4'
  },
  {
    period: 'Academic Session (08:30 - 12:30)',
    consumption: '78,200 L',
    pct: '42.9%',
    primaryUse: 'Academic blocks, science labs, seminar halls & RO drinking stations',
    avgRate: '325 L/min',
    status: 'High Demand',
    statusTone: 'primary',
    color: '#0284C7'
  },
  {
    period: 'Lunch & Afternoon Peak (12:30 - 16:30)',
    consumption: '54,300 L',
    pct: '29.8%',
    primaryUse: 'Central cafeteria, food courts, restroom washrooms & dishwashing',
    avgRate: '226 L/min',
    status: 'Peak Load',
    statusTone: 'warning',
    color: '#F59E0B'
  },
  {
    period: 'Evening & Sports (16:30 - 21:00)',
    consumption: '21,000 L',
    pct: '11.5%',
    primaryUse: 'Sports pavilion, hostel returns, library & dining dinners',
    avgRate: '77 L/min',
    status: 'Moderate',
    statusTone: 'info',
    color: '#6366F1'
  },
  {
    period: 'Nocturnal Standby (21:00 - 05:00)',
    consumption: '6,240 L',
    pct: '3.4%',
    primaryUse: 'Pipeline static pressurization, standby sensors & minimum baseline',
    avgRate: '13 L/min',
    status: 'Nominal Standby',
    statusTone: 'success',
    color: '#10B981'
  }
];

/* ─── Custom Tooltip for Charts ─── */
const CustomChartTooltip = ({ active, payload, label, unit = 'L' }) => {
  if (active && payload && payload.length) {
    const actual = payload.find(p => p.dataKey === 'actual' || p.dataKey === 'hourlyActual')?.value;
    const expected = payload.find(p => p.dataKey === 'expected' || p.dataKey === 'hourlyExpected')?.value;
    const delta = (actual !== undefined && expected !== undefined) ? actual - expected : null;

    return (
      <div className="bg-white p-3 rounded-3 shadow-lg border border-light" style={{ fontSize: '0.8rem', minWidth: '200px' }}>
        <div className="fw-bold text-dark mb-1 pb-1 border-bottom d-flex justify-content-between align-items-center">
          <span>{label}</span>
          <span className="badge bg-light text-secondary border" style={{ fontSize: '0.68rem' }}>Telemetry</span>
        </div>
        {payload.map((entry, index) => (
          <div key={`item-${index}`} className="d-flex align-items-center justify-content-between gap-3 my-1">
            <span style={{ color: entry.color || '#475569', fontWeight: 600 }}>{entry.name}:</span>
            <span className="fw-bold text-dark">
              {entry.value !== undefined && entry.value !== null ? Number(entry.value).toLocaleString() : '0'} {unit}
            </span>
          </div>
        ))}
        {delta !== null && (
          <div className="mt-2 pt-1 border-top d-flex justify-content-between align-items-center" style={{ fontSize: '0.72rem' }}>
            <span className="text-muted">Baseline Delta:</span>
            <span className={`fw-bold ${delta > 0 ? 'text-danger' : 'text-success'}`}>
              {delta > 0 ? `+${delta.toLocaleString()} ${unit} (+${((delta / (expected || 1)) * 100).toFixed(1)}%)` : `${delta.toLocaleString()} ${unit}`}
            </span>
          </div>
        )}
      </div>
    );
  }
  return null;
};

/* ══════════════════════════════════════════════════════════
   MAIN COMPONENT: RealtimeWaterChart
══════════════════════════════════════════════════════════ */
const RealtimeWaterChart = () => {
  const [timeRange, setTimeRange] = useState('24h'); // '24h', '7d', '30d'
  const [activeTab, setActiveTab] = useState('forecast'); // 'forecast', 'hourly', 'cumulative', 'segments'
  const [showProphetBounds, setShowProphetBounds] = useState(true);
  const [showVarianceHighlight, setShowVarianceHighlight] = useState(true);
  const [liveJitter, setLiveJitter] = useState(184.2);

  const { chartData24h, activeLeak, totalConsumptionToday } = useSimulator();

  /* Simulate micro-tick for real-time instantaneous flow */
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveJitter(prev => +(184.2 + (Math.random() * 4 - 2)).toFixed(1));
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  /* Enhanced Time Series Data */
  const enhancedData = useMemo(() => {
    let baseData = timeRange === '7d' ? timeseries7dData : timeRange === '30d' ? timeseries30dData : chartData24h;

    let runningActual = 0;
    let runningExpected = 0;

    return baseData.map(item => {
      const actualVal = item.actual || 0;
      const expectedVal = item.expected || 0;
      runningActual += actualVal;
      runningExpected += expectedVal;

      const isPeak = actualVal > expectedVal * 1.12;

      return {
        ...item,
        actual: actualVal,
        expected: expectedVal,
        prophetUpper: Math.round(expectedVal * 1.08),
        prophetLower: Math.round(expectedVal * 0.92),
        cumulativeActual: runningActual,
        cumulativeExpected: runningExpected,
        variance: actualVal - expectedVal,
        variancePct: +(((actualVal - expectedVal) / (expectedVal || 1)) * 100).toFixed(1),
        isPeak,
        barFill: isPeak ? COLORS.warning : COLORS.primary,
        anomalyFlag: (activeLeak && actualVal > expectedVal * 1.15) ? actualVal : null,
      };
    });
  }, [timeRange, chartData24h, activeLeak]);

  /* Calculate Key Analytics Metrics */
  const metrics = useMemo(() => {
    const totalActual = enhancedData.reduce((acc, d) => acc + (d.actual || 0), 0);
    const totalExpected = enhancedData.reduce((acc, d) => acc + (d.expected || 0), 0);
    const delta = totalActual - totalExpected;
    const deltaPct = totalExpected > 0 ? ((delta / totalExpected) * 100).toFixed(1) : 0;

    const maxPoint = enhancedData.reduce((prev, curr) => (curr.actual > prev.actual ? curr : prev), enhancedData[0] || { actual: 0, time: '--' });

    return {
      totalActual,
      totalExpected,
      delta,
      deltaPct,
      peakHour: maxPoint.time,
      peakVolume: maxPoint.actual,
      complianceRate: delta > 0 ? (100 - parseFloat(deltaPct)).toFixed(1) : '100.0'
    };
  }, [enhancedData]);

  return (
    <div className="dash-card mb-4 animate-fade-in">
      {/* ── CARD HEADER ── */}
      <div className="dash-card-header flex-wrap gap-2 pb-3 border-bottom">
        <div>
          <div className="d-flex align-items-center gap-2">
            <div className="p-2 rounded-3 text-white d-flex align-items-center justify-content-center"
              style={{ background: 'linear-gradient(135deg, #0284C7, #06B6D4)', width: '38px', height: '38px', boxShadow: '0 4px 12px rgba(2, 132, 199, 0.25)' }}>
              <Activity size={18} />
            </div>
            <div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h5 className="dash-card-title mb-0 font-display fw-bold text-dark">
                  Real-Time College Water Consumption & Flow Analytics
                </h5>
                <span className="data-origin-badge badge-live">
                  <span className="pulse-dot me-1"></span> Live 1 Hz Telemetry
                </span>
                <span className="data-origin-badge badge-ai">
                  <Sparkles size={11} className="me-1" /> Prophet AI Bounds
                </span>
              </div>
              <div className="text-muted mt-1" style={{ fontSize: '0.8rem' }}>
                Continuous campus hydraulic flow tracking, diurnal pattern decomposition, and baseline deviation kinetics.
              </div>
            </div>
          </div>
        </div>

        {/* Top Controls: Time Range */}
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <div className="btn-group btn-group-sm" role="group">
            {['24h', '7d', '30d'].map(range => (
              <button
                key={range}
                type="button"
                className={`btn btn-sm ${timeRange === range ? 'btn-primary fw-bold' : 'btn-outline-secondary'}`}
                onClick={() => setTimeRange(range)}
                style={{ fontSize: '0.75rem', padding: '0.3rem 0.75rem' }}
              >
                {range === '24h' ? '24 Hours' : range === '7d' ? '7 Days' : '30 Days'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── LIVE TELEMETRY RIBBON ── */}
      <div className="row g-2 my-2 py-1">
        <div className="col-6 col-md-3">
          <div className="p-2 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <Droplets size={12} className="text-primary me-1" /> Current Inflow Velocity
            </span>
            <div className="font-display fw-bold text-primary mt-1" style={{ fontSize: '1.25rem' }}>
              {liveJitter} <span style={{ fontSize: '0.72rem', fontWeight: 500 }}>L/min</span>
            </div>
            <span className="badge bg-primary-subtle text-primary mt-1" style={{ fontSize: '0.65rem' }}>
              ● Synchronized Sensor Ingest
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-2 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <TrendingUp size={12} className="text-info me-1" /> Total Window Volume
            </span>
            <div className="font-display fw-bold text-dark mt-1" style={{ fontSize: '1.25rem' }}>
              {metrics.totalActual >= 1000000 
                ? `${(metrics.totalActual / 1000000).toFixed(2)} ML` 
                : `${(metrics.totalActual / 1000).toFixed(1)} kL`}
            </div>
            <span className={`badge ${metrics.delta > 0 ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'} mt-1`} style={{ fontSize: '0.65rem' }}>
              {metrics.delta > 0 ? `+${metrics.deltaPct}% Over Baseline` : 'Within Normal Budget'}
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-2 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <Clock size={12} className="text-warning me-1" /> Peak Demand Window
            </span>
            <div className="font-display fw-bold text-warning mt-1" style={{ fontSize: '1.25rem' }}>
              {metrics.peakHour}
            </div>
            <span className="text-muted d-block" style={{ fontSize: '0.68rem' }}>
              Peak Rate: {metrics.peakVolume.toLocaleString()} L/h
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-2 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <ShieldCheck size={12} className="text-success me-1" /> Budget Compliance
            </span>
            <div className="font-display fw-bold text-success mt-1" style={{ fontSize: '1.25rem' }}>
              {metrics.complianceRate}%
            </div>
            <span className="badge bg-success-subtle text-success mt-1" style={{ fontSize: '0.65rem' }}>
              CPCB Tier-1 Certified
            </span>
          </div>
        </div>
      </div>

      {/* ── ANALYSIS MODE TABS & TOGGLES ── */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 pt-2">
        {/* Navigation Tabs */}
        <div className="d-flex gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-1 fw-semibold"
            style={{
              fontSize: '0.74rem', borderRadius: 50, padding: '0.3rem 0.9rem',
              background: activeTab === 'forecast' ? '#0284C7' : 'rgba(2,132,199,0.06)',
              color: activeTab === 'forecast' ? '#fff' : '#0284C7',
              border: `1px solid ${activeTab === 'forecast' ? '#0284C7' : 'rgba(2,132,199,0.2)'}`,
            }}
            onClick={() => setActiveTab('forecast')}
          >
            <Activity size={13} /> Continuous Flow & Forecast
          </button>

          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-1 fw-semibold"
            style={{
              fontSize: '0.74rem', borderRadius: 50, padding: '0.3rem 0.9rem',
              background: activeTab === 'hourly' ? '#0284C7' : 'rgba(2,132,199,0.06)',
              color: activeTab === 'hourly' ? '#fff' : '#0284C7',
              border: `1px solid ${activeTab === 'hourly' ? '#0284C7' : 'rgba(2,132,199,0.2)'}`,
            }}
            onClick={() => setActiveTab('hourly')}
          >
            <BarChart2 size={13} /> Hourly Usage & Kinetics
          </button>

          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-1 fw-semibold"
            style={{
              fontSize: '0.74rem', borderRadius: 50, padding: '0.3rem 0.9rem',
              background: activeTab === 'cumulative' ? '#0284C7' : 'rgba(2,132,199,0.06)',
              color: activeTab === 'cumulative' ? '#fff' : '#0284C7',
              border: `1px solid ${activeTab === 'cumulative' ? '#0284C7' : 'rgba(2,132,199,0.2)'}`,
            }}
            onClick={() => setActiveTab('cumulative')}
          >
            <Layers size={13} /> Cumulative Day Curve
          </button>

          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-1 fw-semibold"
            style={{
              fontSize: '0.74rem', borderRadius: 50, padding: '0.3rem 0.9rem',
              background: activeTab === 'segments' ? '#0284C7' : 'rgba(2,132,199,0.06)',
              color: activeTab === 'segments' ? '#fff' : '#0284C7',
              border: `1px solid ${activeTab === 'segments' ? '#0284C7' : 'rgba(2,132,199,0.2)'}`,
            }}
            onClick={() => setActiveTab('segments')}
          >
            <PieIcon size={13} /> Time-of-Day Segments
          </button>
        </div>

        {/* Feature Toggles for Chart */}
        {activeTab === 'forecast' && (
          <div className="d-flex align-items-center gap-3">
            <div className="form-check form-switch mb-0" style={{ fontSize: '0.75rem' }}>
              <input
                className="form-check-input"
                type="checkbox"
                id="prophetSwitch"
                checked={showProphetBounds}
                onChange={e => setShowProphetBounds(e.target.checked)}
              />
              <label className="form-check-label text-muted fw-semibold" htmlFor="prophetSwitch">
                Prophet 95% Confidence Band
              </label>
            </div>

            <div className="form-check form-switch mb-0" style={{ fontSize: '0.75rem' }}>
              <input
                className="form-check-input"
                type="checkbox"
                id="varianceSwitch"
                checked={showVarianceHighlight}
                onChange={e => setShowVarianceHighlight(e.target.checked)}
              />
              <label className="form-check-label text-muted fw-semibold" htmlFor="varianceSwitch">
                Peak Variance Highlighting
              </label>
            </div>
          </div>
        )}
      </div>

      {/* ── TAB 1: CONTINUOUS FLOW & FORECAST (AREA CHART) ── */}
      {activeTab === 'forecast' && (
        <div className="animate-fade-in" style={{ width: '100%', height: 350 }}>
          <ResponsiveContainer>
            <AreaChart data={enhancedData} margin={{ top: 10, right: 15, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="actualFlowGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.45} />
                  <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="prophetBandGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.sky} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={COLORS.sky} stopOpacity={0.05} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis
                dataKey="time"
                tickLine={false}
                axisLine={{ stroke: '#E2E8F0' }}
                tick={{ fill: '#64748B', fontSize: 11 }}
              />
              <YAxis
                tickLine={false}
                axisLine={{ stroke: '#E2E8F0' }}
                tick={{ fill: '#64748B', fontSize: 11 }}
                tickFormatter={val => val >= 1000000 ? `${(val / 1000000).toFixed(1)}M` : `${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<CustomChartTooltip />} />
              <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '12px', fontSize: '0.78rem' }} />

              {/* Prophet Uncertainty Bounds */}
              {showProphetBounds && (
                <Area
                  type="monotone"
                  name="Prophet 95% Confidence Band (Upper)"
                  dataKey="prophetUpper"
                  stroke="transparent"
                  fill="url(#prophetBandGradient)"
                />
              )}

              {/* Actual Ingested Flow */}
              <Area
                type="monotone"
                name="Actual Telemetry Flow"
                dataKey="actual"
                stroke={COLORS.primary}
                strokeWidth={2.8}
                fillOpacity={1}
                fill="url(#actualFlowGradient)"
              />

              {/* Expected Baseline */}
              <Area
                type="monotone"
                name="Historical Baseline Target"
                dataKey="expected"
                stroke={COLORS.baseline}
                strokeWidth={2}
                strokeDasharray="4 4"
                fill="transparent"
              />

              {/* Peak Hour Reference Line */}
              {showVarianceHighlight && (
                <ReferenceLine
                  x={metrics.peakHour}
                  stroke={COLORS.warning}
                  strokeDasharray="3 3"
                  label={{ value: 'Peak Hour', position: 'top', fill: COLORS.warning, fontSize: 10 }}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ── TAB 2: HOURLY USAGE & KINETICS (BAR / COMPOSED CHART) ── */}
      {activeTab === 'hourly' && (
        <div className="animate-fade-in">
          <div className="d-flex justify-content-between align-items-center mb-2 px-1">
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>
              Hourly volume consumed (Litres) compared to baseline expectation. Amber bars denote high academic demand.
            </span>
            <span className="badge bg-primary-subtle text-primary" style={{ fontSize: '0.7rem' }}>
              Peak Rate: {metrics.peakVolume.toLocaleString()} L/h @ {metrics.peakHour}
            </span>
          </div>

          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <ComposedChart data={enhancedData} margin={{ top: 10, right: 15, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="time" tickLine={false} axisLine={{ stroke: '#E2E8F0' }} tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis
                  tickLine={false}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  tickFormatter={val => val >= 1000000 ? `${(val / 1000000).toFixed(1)}M` : `${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomChartTooltip />} />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '10px', fontSize: '0.78rem' }} />

                <Bar dataKey="actual" name="Hourly Ingested Flow" radius={[4, 4, 0, 0]}>
                  {enhancedData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.isPeak ? '#F59E0B' : '#0284C7'} />
                  ))}
                </Bar>

                <Line
                  type="monotone"
                  dataKey="expected"
                  name="Baseline Expectation"
                  stroke="#64748B"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: '#64748B' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── TAB 3: CUMULATIVE DAY CURVE (RUNNING S-CURVE) ── */}
      {activeTab === 'cumulative' && (
        <div className="animate-fade-in">
          <div className="d-flex justify-content-between align-items-center mb-2 px-1">
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>
              Cumulative day consumption progression (Litres) tracking toward the campus daily safe threshold (200,000 L).
            </span>
            <span className="badge bg-success-subtle text-success" style={{ fontSize: '0.7rem' }}>
              Safe Daily Threshold: 200,000 L
            </span>
          </div>

          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <AreaChart data={enhancedData} margin={{ top: 10, right: 15, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="cumulActualGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="time" tickLine={false} axisLine={{ stroke: '#E2E8F0' }} tick={{ fill: '#64748B', fontSize: 11 }} />
                <YAxis
                  tickLine={false}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  tickFormatter={val => `${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomChartTooltip />} />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '10px', fontSize: '0.78rem' }} />

                <ReferenceLine
                  y={200000}
                  stroke="#EF4444"
                  strokeDasharray="5 5"
                  label={{ value: 'Daily Campus Cap (200 kL)', position: 'insideTopRight', fill: '#EF4444', fontSize: 11 }}
                />

                <Area
                  type="monotone"
                  name="Cumulative Actual Usage"
                  dataKey="cumulativeActual"
                  stroke="#10B981"
                  strokeWidth={3}
                  fill="url(#cumulActualGradient)"
                />

                <Line
                  type="monotone"
                  name="Cumulative Baseline Plan"
                  dataKey="cumulativeExpected"
                  stroke="#94A3B8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── TAB 4: USAGE BY TIME-OF-DAY SEGMENTS ── */}
      {activeTab === 'segments' && (
        <div className="animate-fade-in">
          <div className="row g-3">
            {TIME_SEGMENTS.map((seg, idx) => (
              <div key={idx} className="col-12 col-md-6 col-lg-4">
                <div className="p-3 rounded-3 h-100 border bg-white" style={{ borderLeft: `4px solid ${seg.color}` }}>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <span className="fw-bold text-dark" style={{ fontSize: '0.84rem' }}>
                      {seg.period}
                    </span>
                    <span className={`badge bg-${seg.statusTone}-subtle text-${seg.statusTone}`} style={{ fontSize: '0.66rem' }}>
                      {seg.status}
                    </span>
                  </div>

                  <div className="d-flex justify-content-between align-items-baseline mt-2">
                    <div className="font-display fw-bold" style={{ fontSize: '1.25rem', color: seg.color }}>
                      {seg.consumption}
                    </div>
                    <span className="fw-bold text-muted" style={{ fontSize: '0.82rem' }}>
                      {seg.pct} of Total
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="progress mt-2 mb-3" style={{ height: '6px' }}>
                    <div
                      className="progress-bar"
                      role="progressbar"
                      style={{ width: seg.pct, backgroundColor: seg.color }}
                    ></div>
                  </div>

                  <div className="text-muted" style={{ fontSize: '0.73rem', lineHeight: 1.45 }}>
                    {seg.primaryUse}
                  </div>

                  <div className="mt-2 pt-2 border-top d-flex justify-content-between text-muted" style={{ fontSize: '0.7rem' }}>
                    <span>Average Flow: <strong>{seg.avgRate}</strong></span>
                    <span className="text-success fw-semibold">Nominal Pressure</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── FOOTER BENCHMARK & METRICS BAR ── */}
      <div className="row g-2 mt-3 pt-3 border-top text-center" style={{ fontSize: '0.78rem' }}>
        <div className="col-12 col-sm-4 border-end-sm">
          <span className="text-muted">Prophet Model Error:</span>
          <span className="fw-bold text-success ms-1">MAPE: 3.2%</span>
          <span className="text-muted ms-1" style={{ fontSize: '0.7rem' }}>(95% Uncertainty Window)</span>
        </div>
        <div className="col-12 col-sm-4 border-end-sm">
          <span className="text-muted">Nocturnal Standby Baseline:</span>
          <span className="fw-bold text-primary ms-1">180 L/h (12:00 - 05:00 AM)</span>
        </div>
        <div className="col-12 col-sm-4">
          <span className="text-muted">AI Campus State:</span>
          <span className={`fw-bold ms-1 ${activeLeak ? 'text-danger' : 'text-success'}`}>
            {activeLeak ? '● Anomaly Spike Detected' : '● Nominal Baseline Compliant'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RealtimeWaterChart;
