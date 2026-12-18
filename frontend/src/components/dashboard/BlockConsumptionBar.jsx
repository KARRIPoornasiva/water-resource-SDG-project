import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Cell, AreaChart, Area, ComposedChart, Line
} from 'recharts';
import {
  Building2, Home, GitCompare, Layers, TrendingUp, TrendingDown,
  AlertTriangle, Users, Droplets, Clock, ShieldCheck, Sparkles, Filter
} from 'lucide-react';
import { useSimulator } from '../../context/SimulatorContext';

/* ─── Diurnal Profile Comparison: Academic vs Hostel ─── */
const DIURNAL_PROFILE = [
  { time: '00:00', academic: 1200, hostel: 4200, total: 5400 },
  { time: '02:00', academic: 800, hostel: 2800, total: 3600 },
  { time: '04:00', academic: 1000, hostel: 3100, total: 4100 },
  { time: '06:00', academic: 4200, hostel: 28500, total: 32700 }, // Hostel Morning Shower Peak
  { time: '08:00', academic: 32000, hostel: 38200, total: 70200 }, // Peak Morning Crossover
  { time: '10:00', academic: 88500, hostel: 14200, total: 102700 }, // Academic Lectures Peak
  { time: '12:00', academic: 114000, hostel: 22500, total: 136500 }, // Lunch & Lab Peak
  { time: '14:00', academic: 96000, hostel: 18400, total: 114400 },
  { time: '16:00', academic: 62000, hostel: 24200, total: 86200 }, // Evening Academic Wind-down
  { time: '18:00', academic: 21000, hostel: 36000, total: 57000 }, // Hostel Return & Sports
  { time: '20:00', academic: 6500, hostel: 34500, total: 41000 }, // Hostel Dining & Night Rush
  { time: '22:00', academic: 2400, hostel: 18200, total: 20600 },
];

/* ─── Custom Tooltip for Blocks ─── */
const CustomBlockTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0]?.payload || {};
    const actual = data.currentConsumption || 0;
    const expected = data.expectedConsumption || 0;
    const delta = actual - expected;
    const isExcess = delta > 0;
    const pct = expected ? ((delta / expected) * 100).toFixed(1) : 0;

    return (
      <div style={{
        background: 'rgba(255,255,255,0.98)',
        border: '1px solid rgba(226,232,240,0.9)',
        borderRadius: '12px',
        padding: '12px 16px',
        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.15)',
        fontSize: '0.8rem',
        minWidth: 210,
      }}>
        <div className="d-flex justify-content-between align-items-center mb-2 pb-1 border-bottom">
          <div className="fw-bold text-dark" style={{ fontSize: '0.86rem' }}>
            {data.name || label}
          </div>
          <span className="badge" style={{
            fontSize: '0.64rem',
            background: data.category === 'Hostel' ? 'rgba(139,92,246,0.1)' : 'rgba(2,132,199,0.1)',
            color: data.category === 'Hostel' ? '#7C3AED' : '#0284C7',
            border: `1px solid ${data.category === 'Hostel' ? 'rgba(139,92,246,0.2)' : 'rgba(2,132,199,0.2)'}`
          }}>
            {data.category || 'Block'}
          </span>
        </div>

        <div className="d-flex justify-content-between mb-1">
          <span className="text-muted fw-semibold">Current Ingest:</span>
          <span className="fw-bold text-primary">{actual.toLocaleString()} L</span>
        </div>
        <div className="d-flex justify-content-between mb-2">
          <span className="text-muted fw-semibold">Baseline Target:</span>
          <span className="fw-semibold text-secondary">{expected.toLocaleString()} L</span>
        </div>

        {data.occupancy && (
          <div className="d-flex justify-content-between mb-2 text-muted" style={{ fontSize: '0.72rem' }}>
            <span>Residents / Occupants:</span>
            <span className="fw-bold text-dark">{data.occupancy.toLocaleString()} students</span>
          </div>
        )}

        <div className={`d-flex justify-content-between align-items-center pt-2 border-top fw-bold`}
          style={{ color: isExcess ? '#DC2626' : '#059669', fontSize: '0.76rem' }}>
          <span className="d-flex align-items-center gap-1">
            {isExcess ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {isExcess ? 'Over Baseline' : 'Within Budget'}
          </span>
          <span>{isExcess ? `+${delta.toLocaleString()} L (+${pct}%)` : `${Math.abs(delta).toLocaleString()} L saved`}</span>
        </div>
      </div>
    );
  }
  return null;
};

/* ══════════════════════════════════════════════════════════
   MAIN COMPONENT: BlockConsumptionBar
══════════════════════════════════════════════════════════ */
const BlockConsumptionBar = () => {
  const { blocks } = useSimulator();
  const [activeSegment, setActiveSegment] = useState('COLLEGE'); // 'COLLEGE' | 'HOSTEL' | 'COMPARE' | 'ALL'
  const [sortBy, setSortBy] = useState('consumption'); // 'consumption' | 'excess' | 'alpha'

  /* Distinguish Academic / College vs Hostel / Residential */
  const { collegeBlocks, hostelBlocks, allBlocksList } = useMemo(() => {
    const college = [];
    const hostel = [];

    blocks.forEach(b => {
      const cat = b.category ? b.category.toLowerCase() : '';
      if (cat.includes('hostel') || cat.includes('dorm') || b.id.includes('hostel')) {
        hostel.push({ ...b, displayGroup: 'Hostel' });
      } else {
        college.push({ ...b, displayGroup: 'College' });
      }
    });

    return {
      collegeBlocks: college,
      hostelBlocks: hostel,
      allBlocksList: blocks
    };
  }, [blocks]);

  /* Total statistics */
  const collegeTotal = collegeBlocks.reduce((s, b) => s + b.currentConsumption, 0);
  const collegeExpected = collegeBlocks.reduce((s, b) => s + b.expectedConsumption, 0);
  const collegeDelta = collegeTotal - collegeExpected;

  const hostelTotal = hostelBlocks.reduce((s, b) => s + b.currentConsumption, 0);
  const hostelExpected = hostelBlocks.reduce((s, b) => s + b.expectedConsumption, 0);
  const hostelDelta = hostelTotal - hostelExpected;

  const grandTotal = collegeTotal + hostelTotal;

  /* Pick active dataset based on tab */
  const currentDataset = useMemo(() => {
    let source = [];
    if (activeSegment === 'COLLEGE') source = [...collegeBlocks];
    else if (activeSegment === 'HOSTEL') source = [...hostelBlocks];
    else source = [...allBlocksList];

    return source.sort((a, b) => {
      if (sortBy === 'excess') {
        const deltaA = (a.currentConsumption - a.expectedConsumption);
        const deltaB = (b.currentConsumption - b.expectedConsumption);
        return deltaB - deltaA;
      }
      if (sortBy === 'alpha') return (a.code || '').localeCompare(b.code || '');
      return b.currentConsumption - a.currentConsumption;
    });
  }, [activeSegment, sortBy, collegeBlocks, hostelBlocks, allBlocksList]);

  return (
    <div className="dash-card mb-4 animate-fade-in">
      {/* ── CARD HEADER ── */}
      <div className="dash-card-header flex-wrap gap-2 pb-3 border-bottom">
        <div>
          <div className="d-flex align-items-center gap-2">
            <div className="p-2 rounded-3 text-white d-flex align-items-center justify-content-center"
              style={{
                background: activeSegment === 'HOSTEL'
                  ? 'linear-gradient(135deg, #7C3AED, #A855F7)'
                  : 'linear-gradient(135deg, #0284C7, #38BDF8)',
                width: 38, height: 38,
                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.25)'
              }}>
              {activeSegment === 'HOSTEL' ? <Home size={18} /> : <Building2 size={18} />}
            </div>
            <div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h5 className="dash-card-title mb-0 font-display fw-bold text-dark">
                  Campus Blocks Water Analytics — College Bhavans vs Hostels
                </h5>
                <span className="data-origin-badge badge-live">
                  <span className="pulse-dot me-1"></span> Live Flow Telemetry
                </span>
              </div>
              <div className="text-muted mt-1" style={{ fontSize: '0.8rem' }}>
                Differentiated consumption profiling: daytime academic operations vs twin-peak hostel residential routines.
              </div>
            </div>
          </div>
        </div>

        {/* Sort Controls */}
        <div className="tab-bar">
          <button className={`btn-tab ${sortBy === 'consumption' ? 'active' : ''}`} onClick={() => setSortBy('consumption')}>
            By Consumption
          </button>
          <button className={`btn-tab ${sortBy === 'excess' ? 'active-danger' : ''}`} onClick={() => setSortBy('excess')}>
            By Excess Over Baseline
          </button>
          <button className={`btn-tab ${sortBy === 'alpha' ? 'active' : ''}`} onClick={() => setSortBy('alpha')}>
            A–Z
          </button>
        </div>
      </div>

      {/* ── CATEGORY SWITCHER PILLS (College vs Hostels vs Compare) ── */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 my-3">
        <div className="d-flex gap-2 flex-wrap">
          {/* College Blocks Tab */}
          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-2 fw-semibold"
            style={{
              fontSize: '0.76rem', borderRadius: 50, padding: '0.4rem 1rem',
              background: activeSegment === 'COLLEGE' ? '#0284C7' : 'rgba(2,132,199,0.06)',
              color: activeSegment === 'COLLEGE' ? '#fff' : '#0284C7',
              border: `1px solid ${activeSegment === 'COLLEGE' ? '#0284C7' : 'rgba(2,132,199,0.2)'}`,
              boxShadow: activeSegment === 'COLLEGE' ? '0 4px 12px rgba(2,132,199,0.25)' : 'none'
            }}
            onClick={() => setActiveSegment('COLLEGE')}
          >
            <Building2 size={14} /> College & Academic Blocks ({collegeBlocks.length})
          </button>

          {/* Hostel Blocks Tab */}
          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-2 fw-semibold"
            style={{
              fontSize: '0.76rem', borderRadius: 50, padding: '0.4rem 1rem',
              background: activeSegment === 'HOSTEL' ? '#7C3AED' : 'rgba(124,58,237,0.06)',
              color: activeSegment === 'HOSTEL' ? '#fff' : '#7C3AED',
              border: `1px solid ${activeSegment === 'HOSTEL' ? '#7C3AED' : 'rgba(124,58,237,0.2)'}`,
              boxShadow: activeSegment === 'HOSTEL' ? '0 4px 12px rgba(124,58,237,0.25)' : 'none'
            }}
            onClick={() => setActiveSegment('HOSTEL')}
          >
            <Home size={14} /> Hostel & Residential Blocks ({hostelBlocks.length})
          </button>

          {/* Comparative Analytics Tab */}
          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-2 fw-semibold"
            style={{
              fontSize: '0.76rem', borderRadius: 50, padding: '0.4rem 1rem',
              background: activeSegment === 'COMPARE' ? '#0D9488' : 'rgba(13,148,136,0.06)',
              color: activeSegment === 'COMPARE' ? '#fff' : '#0D9488',
              border: `1px solid ${activeSegment === 'COMPARE' ? '#0D9488' : 'rgba(13,148,136,0.2)'}`,
              boxShadow: activeSegment === 'COMPARE' ? '0 4px 12px rgba(13,148,136,0.25)' : 'none'
            }}
            onClick={() => setActiveSegment('COMPARE')}
          >
            <GitCompare size={14} /> College vs Hostel Comparison
          </button>

          {/* All Blocks Tab */}
          <button
            type="button"
            className="btn btn-sm d-flex align-items-center gap-2 fw-semibold"
            style={{
              fontSize: '0.76rem', borderRadius: 50, padding: '0.4rem 1rem',
              background: activeSegment === 'ALL' ? '#334155' : 'rgba(51,65,85,0.06)',
              color: activeSegment === 'ALL' ? '#fff' : '#475569',
              border: `1px solid ${activeSegment === 'ALL' ? '#334155' : 'rgba(51,65,85,0.2)'}`,
            }}
            onClick={() => setActiveSegment('ALL')}
          >
            <Layers size={14} /> All Campus Facilities ({allBlocksList.length})
          </button>
        </div>

        {/* Live volume badges */}
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <span className="badge px-3 py-2 fw-semibold" style={{
            background: 'rgba(2,132,199,0.08)', color: '#0284C7',
            border: '1px solid rgba(2,132,199,0.2)', borderRadius: 50, fontSize: '0.72rem'
          }}>
            College: {(collegeTotal / 1000).toFixed(1)}k L ({((collegeTotal / (grandTotal || 1)) * 100).toFixed(0)}%)
          </span>
          <span className="badge px-3 py-2 fw-semibold" style={{
            background: 'rgba(124,58,237,0.08)', color: '#7C3AED',
            border: '1px solid rgba(124,58,237,0.2)', borderRadius: 50, fontSize: '0.72rem'
          }}>
            Hostels: {(hostelTotal / 1000).toFixed(1)}k L ({((hostelTotal / (grandTotal || 1)) * 100).toFixed(0)}%)
          </span>
        </div>
      </div>

      {/* ── KPI HIGHLIGHT RIBBON FOR SELECTED VIEW ── */}
      {activeSegment === 'COLLEGE' && (
        <div className="row g-2 mb-3">
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light border border-light">
              <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
                <Building2 size={13} className="text-primary me-1" /> College Academic Volume
              </span>
              <div className="font-display fw-bold text-primary mt-1" style={{ fontSize: '1.25rem' }}>
                {(collegeTotal / 1000).toFixed(1)} <span style={{ fontSize: '0.74rem' }}>kL</span>
              </div>
              <span className={`badge ${collegeDelta > 0 ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'} mt-1`} style={{ fontSize: '0.64rem' }}>
                {collegeDelta > 0 ? `+${(collegeDelta / 1000).toFixed(1)}k L Excess` : 'Within Nominal Budget'}
              </span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light border border-light">
              <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
                <Clock size={13} className="text-info me-1" /> Academic Peak Hours
              </span>
              <div className="font-display fw-bold text-dark mt-1" style={{ fontSize: '1.25rem' }}>
                11:00 AM – 2:00 PM
              </div>
              <span className="text-muted d-block" style={{ fontSize: '0.66rem' }}>
                Lab experiments & lecture breaks
              </span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light border border-light">
              <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
                <Droplets size={13} className="text-warning me-1" /> Highest Inflow Bhavan
              </span>
              <div className="font-display fw-bold text-dark mt-1" style={{ fontSize: '1.25rem' }}>
                Bhaskar Bhavan (BB)
              </div>
              <span className="text-danger fw-semibold d-block" style={{ fontSize: '0.66rem' }}>
                23,040 L (+5,040 L over baseline)
              </span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light border border-light">
              <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
                <ShieldCheck size={13} className="text-success me-1" /> RO Water Dispensing
              </span>
              <div className="font-display fw-bold text-success mt-1" style={{ fontSize: '1.25rem' }}>
                100% Pure
              </div>
              <span className="badge bg-success-subtle text-success mt-1" style={{ fontSize: '0.64rem' }}>
                28 RO Dispensers Online
              </span>
            </div>
          </div>
        </div>
      )}

      {activeSegment === 'HOSTEL' && (
        <div className="row g-2 mb-3">
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light border border-light">
              <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
                <Home size={13} className="text-purple me-1" style={{ color: '#7C3AED' }} /> Hostel Residential Volume
              </span>
              <div className="font-display fw-bold mt-1" style={{ fontSize: '1.25rem', color: '#7C3AED' }}>
                {(hostelTotal / 1000).toFixed(1)} <span style={{ fontSize: '0.74rem' }}>kL</span>
              </div>
              <span className={`badge ${hostelDelta > 0 ? 'bg-danger-subtle text-danger' : 'bg-success-subtle text-success'} mt-1`} style={{ fontSize: '0.64rem' }}>
                {hostelDelta > 0 ? `+${(hostelDelta / 1000).toFixed(1)}k L Over Baseline` : 'Within Nominal Budget'}
              </span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light border border-light">
              <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
                <Clock size={13} className="text-info me-1" /> Residential Peak Windows
              </span>
              <div className="font-display fw-bold text-dark mt-1" style={{ fontSize: '1.25rem' }}>
                06:30 AM & 07:30 PM
              </div>
              <span className="text-muted d-block" style={{ fontSize: '0.66rem' }}>
                Twin Peak: Morning showers & dinner
              </span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light border border-light">
              <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
                <Users size={13} className="text-warning me-1" /> Per-Student Average
              </span>
              <div className="font-display fw-bold text-dark mt-1" style={{ fontSize: '1.25rem' }}>
                128 <span style={{ fontSize: '0.74rem' }}>L/student/day</span>
              </div>
              <span className="badge bg-success-subtle text-success mt-1" style={{ fontSize: '0.64rem' }}>
                Below NBC 135 L Limit
              </span>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="p-3 rounded-3 bg-light border border-light">
              <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
                <Droplets size={13} className="text-danger me-1" /> Nocturnal Standby Inflow
              </span>
              <div className="font-display fw-bold text-dark mt-1" style={{ fontSize: '1.25rem' }}>
                1,150 <span style={{ fontSize: '0.74rem' }}>L/h (12–5 AM)</span>
              </div>
              <span className="text-muted d-block" style={{ fontSize: '0.66rem' }}>
                Dorm flush & valve surveillance
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ── GRAPHICAL DISPLAY 1: BAR CHART FOR COLLEGE OR HOSTEL OR ALL ── */}
      {(activeSegment === 'COLLEGE' || activeSegment === 'HOSTEL' || activeSegment === 'ALL') && (
        <div className="animate-fade-in">
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <BarChart
                data={currentDataset}
                margin={{ top: 10, right: 10, left: 10, bottom: 30 }}
                barCategoryGap="20%"
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis
                  dataKey="shortCode"
                  tickLine={false}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }}
                  angle={-25}
                  textAnchor="end"
                  dy={8}
                />
                <YAxis
                  tickLine={false}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  tickFormatter={val => `${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomBlockTooltip />} cursor={{ fill: 'rgba(241,245,249,0.6)' }} />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '10px', fontSize: '0.78rem' }} />

                <Bar name="Actual Ingested Flow (L)" dataKey="currentConsumption" radius={[5, 5, 0, 0]}>
                  {currentDataset.map((b, i) => {
                    const isOver = b.currentConsumption > b.expectedConsumption * 1.1;
                    const isWarn = b.currentConsumption > b.expectedConsumption * 1.02;
                    const baseColor = b.category === 'Hostel' ? '#8B5CF6' : '#0284C7';
                    return (
                      <Cell
                        key={i}
                        fill={isOver ? '#EF4444' : isWarn ? '#F59E0B' : baseColor}
                        fillOpacity={0.88}
                      />
                    );
                  })}
                </Bar>
                <Bar name="Expected Baseline (L)" dataKey="expectedConsumption" fill="#CBD5E1" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Legend and category footnotes */}
          <div className="d-flex flex-wrap justify-content-between align-items-center pt-2 mt-1 border-top" style={{ fontSize: '0.73rem' }}>
            <div className="d-flex flex-wrap gap-3">
              <span className="d-flex align-items-center gap-1">
                <span style={{ width: 10, height: 10, borderRadius: 2, background: '#EF4444', display: 'inline-block' }}></span>
                &gt;10% Over Baseline
              </span>
              <span className="d-flex align-items-center gap-1">
                <span style={{ width: 10, height: 10, borderRadius: 2, background: '#F59E0B', display: 'inline-block' }}></span>
                2–10% Over Baseline
              </span>
              <span className="d-flex align-items-center gap-1">
                <span style={{ width: 10, height: 10, borderRadius: 2, background: activeSegment === 'HOSTEL' ? '#8B5CF6' : '#0284C7', display: 'inline-block' }}></span>
                Nominal Flow ({activeSegment === 'HOSTEL' ? 'Hostel' : 'College'})
              </span>
            </div>

            <span className="text-muted">
              Telemetry sample: <strong>{currentDataset.length} Facilities Monitored</strong>
            </span>
          </div>
        </div>
      )}

      {/* ── GRAPHICAL DISPLAY 2: COMPARATIVE HEAD-TO-HEAD VIEW ── */}
      {activeSegment === 'COMPARE' && (
        <div className="animate-fade-in">
          <div className="row g-3">
            {/* Left: Diurnal Load Profile Comparison */}
            <div className="col-12 col-lg-8">
              <div className="p-3 rounded-3 bg-white border h-100">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div>
                    <h6 className="fw-bold text-dark mb-0 font-display" style={{ fontSize: '0.9rem' }}>
                      24-Hour Diurnal Demand Kinetics — College vs Hostels
                    </h6>
                    <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                      Notice how the daytime college peak (10:00–14:00) complements the hostel twin morning/evening peaks.
                    </div>
                  </div>
                  <span className="badge bg-info-subtle text-info border" style={{ fontSize: '0.68rem' }}>
                    Hydraulic Inflow Balance
                  </span>
                </div>

                <div style={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer>
                    <AreaChart data={DIURNAL_PROFILE} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="academicGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0284C7" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#0284C7" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="hostelGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                      <XAxis dataKey="time" tick={{ fill: '#64748B', fontSize: 10 }} />
                      <YAxis tick={{ fill: '#64748B', fontSize: 10 }} tickFormatter={val => `${(val / 1000).toFixed(0)}k`} />
                      <Tooltip content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white p-2 rounded-3 shadow border text-dark" style={{ fontSize: '0.78rem' }}>
                              <div className="fw-bold mb-1">{label}</div>
                              {payload.map((p, idx) => (
                                <div key={idx} style={{ color: p.color }}>
                                  {p.name}: <strong>{Number(p.value).toLocaleString()} L/h</strong>
                                </div>
                              ))}
                            </div>
                          );
                        }
                        return null;
                      }} />
                      <Legend verticalAlign="top" align="right" wrapperStyle={{ fontSize: '0.74rem', paddingBottom: 6 }} />

                      <Area
                        type="monotone"
                        name="College & Academic Bhavans"
                        dataKey="academic"
                        stroke="#0284C7"
                        strokeWidth={2.4}
                        fill="url(#academicGrad)"
                      />
                      <Area
                        type="monotone"
                        name="Hostel & Residential Complexes"
                        dataKey="hostel"
                        stroke="#8B5CF6"
                        strokeWidth={2.4}
                        fill="url(#hostelGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Right: Comparative Breakdown Cards */}
            <div className="col-12 col-lg-4">
              <div className="d-flex flex-column gap-3 h-100">
                {/* College Summary Card */}
                <div className="p-3 rounded-3 border bg-white flex-grow-1" style={{ borderLeft: '4px solid #0284C7' }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-bold text-dark d-flex align-items-center gap-1" style={{ fontSize: '0.84rem' }}>
                      <Building2 size={15} className="text-primary" /> College Academic
                    </span>
                    <span className="badge bg-primary-subtle text-primary" style={{ fontSize: '0.68rem' }}>
                      {((collegeTotal / (grandTotal || 1)) * 100).toFixed(1)}% Campus Share
                    </span>
                  </div>
                  <div className="font-display fw-bold text-primary" style={{ fontSize: '1.3rem' }}>
                    {collegeTotal.toLocaleString()} L
                  </div>
                  <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                    17 audited buildings, 210 sink points & 40 RO stations. Primary operational window: 08:30 AM to 04:30 PM.
                  </div>
                </div>

                {/* Hostel Summary Card */}
                <div className="p-3 rounded-3 border bg-white flex-grow-1" style={{ borderLeft: '4px solid #8B5CF6' }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-bold text-dark d-flex align-items-center gap-1" style={{ fontSize: '0.84rem' }}>
                      <Home size={15} style={{ color: '#8B5CF6' }} /> Hostel Residential
                    </span>
                    <span className="badge bg-purple-subtle text-purple border" style={{ fontSize: '0.68rem', color: '#7C3AED' }}>
                      {((hostelTotal / (grandTotal || 1)) * 100).toFixed(1)}% Campus Share
                    </span>
                  </div>
                  <div className="font-display fw-bold" style={{ fontSize: '1.3rem', color: '#7C3AED' }}>
                    {hostelTotal.toLocaleString()} L
                  </div>
                  <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                    6 Dorm complexes, 4,380 student residents. Twin morning (shower) and evening (dining) load peaks.
                  </div>
                </div>

                {/* Hydraulic Coincidence Factor */}
                <div className="p-2 rounded-3 bg-light border text-center" style={{ fontSize: '0.74rem' }}>
                  <span className="text-muted">Hydraulic Diversity Coincidence Factor:</span>
                  <span className="fw-bold text-success ms-1">0.68 (High Staggering Efficiency)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BlockConsumptionBar;
