import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, Cell
} from 'recharts';
import {
  Trees, Droplets, CloudRain, CheckCircle2, AlertCircle,
  Clock, ShieldCheck, Sparkles, Sliders, ArrowUpRight
} from 'lucide-react';
import { useSimulator } from '../../context/SimulatorContext';
import { CAMPUS_AUDIT_PROFILE } from '../../services/mockData';

/* ─── Clear, simple data for the 3 campus garden zones ─── */
const GARDEN_ZONES_DATA = [
  {
    id: 'gz-1',
    name: 'Central Quadrangle & Bhaskar Lawn',
    shortName: 'Central Lawn',
    location: 'Between Bhaskar & Ratan Tata Bhavan',
    moisturePct: 78,
    moistureStatus: 'Healthy & Moist',
    moistureTone: 'success',
    waterUsedL: 112000,
    waterSavedL: 12000,
    sprinklers: '24 Nodes',
    valveState: 'Closed (Rain Gated)',
    valveTone: 'secondary',
    nextCycle: 'Tomorrow 06:00 AM',
    color: '#10B981',
  },
  {
    id: 'gz-2',
    name: 'Abdul Kalam & BGB Botanical Corridor',
    shortName: 'Botanical Corridor',
    location: 'Around Bill Gates & Kalam Bhavans',
    moisturePct: 42,
    moistureStatus: 'Needs Moisture Soon',
    moistureTone: 'warning',
    waterUsedL: 68000,
    waterSavedL: 4500,
    sprinklers: '16 Nodes',
    valveState: 'Scheduled for 06:00 PM',
    valveTone: 'primary',
    nextCycle: 'Today 06:00 PM (15 mins)',
    color: '#0284C7',
  },
  {
    id: 'gz-3',
    name: 'Ratan Tata & Incubation Green Belt',
    shortName: 'Perimeter Green Belt',
    location: 'Campus Boundary & Innovation Quad',
    moisturePct: 81,
    moistureStatus: 'Fully Hydrated',
    moistureTone: 'success',
    waterUsedL: 100000,
    waterSavedL: 18500,
    sprinklers: '32 Nodes',
    valveState: 'Closed (Sufficient)',
    valveTone: 'secondary',
    nextCycle: 'Tomorrow 06:00 AM',
    color: '#06B6D4',
  },
];

/* ─── Simple Tooltip ─── */
const SimpleTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '10px',
        padding: '10px 14px',
        fontSize: '0.8rem',
        boxShadow: '0 8px 20px rgba(0,0,0,0.1)',
        minWidth: 180
      }}>
        <div className="fw-bold text-dark mb-1 pb-1 border-bottom">{label}</div>
        {payload.map((p, i) => (
          <div key={i} className="d-flex justify-content-between gap-3 my-1">
            <span style={{ color: p.color || '#64748B', fontWeight: 600 }}>{p.name}:</span>
            <span className="fw-bold text-dark">{p.value ? p.value.toLocaleString() : 0} L</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

/* ══════════════════════════════════════════════════════════
   MAIN COMPONENT: GardenIrrigationAnalysis (Simple & Intuitive)
══════════════════════════════════════════════════════════ */
const GardenIrrigationAnalysis = () => {
  const { gardenZones, stpData } = useSimulator();
  const [activeView, setActiveView] = useState('chart'); // 'chart' | 'schedule'

  // Summary totals
  const totalWaterUsed = 280000; // Sourced 100% from STP treated non-potable water
  const totalWaterSaved = 35000;  // Saved by auto rain lockout and soil sensors
  const totalSprinklers = 72;     // Total micro-sprinkler nodes

  return (
    <div className="dash-card mb-4 animate-fade-in">
      {/* ── CARD HEADER ── */}
      <div className="dash-card-header flex-wrap gap-2 pb-3 border-bottom">
        <div>
          <div className="d-flex align-items-center gap-2">
            <div className="p-2 rounded-3 text-white d-flex align-items-center justify-content-center"
              style={{ background: 'linear-gradient(135deg, #10B981, #06B6D4)', width: 38, height: 38, boxShadow: '0 4px 12px rgba(16, 185, 129, 0.25)' }}>
              <Trees size={18} />
            </div>
            <div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <h5 className="dash-card-title mb-0 font-display fw-bold text-dark">
                  Campus Garden & Lawn Irrigation Analysis
                </h5>
                <span className="badge px-3 py-1 fw-semibold" style={{ background: 'rgba(16,185,129,0.1)', color: '#059669', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 50, fontSize: '0.72rem' }}>
                  <Droplets size={11} className="me-1" /> 100% Recycled STP Water Used
                </span>
                <span className="badge px-3 py-1 fw-semibold" style={{ background: 'rgba(2,132,199,0.1)', color: '#0284C7', border: '1px solid rgba(2,132,199,0.25)', borderRadius: 50, fontSize: '0.72rem' }}>
                  <CloudRain size={11} className="me-1" /> Rain Auto-Lockout Active
                </span>
              </div>
              <div className="text-muted mt-1" style={{ fontSize: '0.78rem' }}>
                Clear monitoring of soil moisture, daily water used from STP recycled lines, and water saved by smart sensors.
              </div>
            </div>
          </div>
        </div>

        {/* View Switcher */}
        <div className="tab-bar">
          <button
            className={`btn-tab ${activeView === 'chart' ? 'active' : ''}`}
            onClick={() => setActiveView('chart')}
          >
            Water Usage & Savings Graph
          </button>
          <button
            className={`btn-tab ${activeView === 'schedule' ? 'active' : ''}`}
            onClick={() => setActiveView('schedule')}
          >
            Today's Sprinkler Timings
          </button>
        </div>
      </div>

      <div className="alert alert-success d-flex align-items-start gap-2 my-3" role="note">
        <Trees size={18} className="mt-1 flex-shrink-0" />
        <div style={{ fontSize: '0.78rem', lineHeight: 1.6 }}>
          <strong>Peak dry-season audit estimate:</strong>{' '}
          {CAMPUS_AUDIT_PROFILE.campusAreaAcres} acres × {CAMPUS_AUDIT_PROFILE.landscape.greenAreaPercentage}% green area
          {' '}({CAMPUS_AUDIT_PROFILE.landscape.greenAreaSqMeters.toLocaleString()} m²) ×{' '}
          {CAMPUS_AUDIT_PROFILE.landscape.evapotranspirationLitresPerSqMeterPerDay} L/m²/day = approximately{' '}
          {(CAMPUS_AUDIT_PROFILE.landscapingDemandLitresPerDay / 1000000).toFixed(2)} MLD. This peak estimate is
          distinct from the current garden telemetry shown below; treated wastewater reuse can help meet the demand.
        </div>
      </div>

      {/* ── SIMPLE 4 KEY METRICS ── */}
      <div className="row g-2 my-2">
        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <Droplets size={12} className="text-primary me-1" /> Recycled Water Used
            </span>
            <div className="font-display fw-bold text-primary mt-1" style={{ fontSize: '1.3rem' }}>
              280,000 <span style={{ fontSize: '0.75rem' }}>L</span>
            </div>
            <span className="badge bg-primary-subtle text-primary mt-1" style={{ fontSize: '0.65rem' }}>
              From STP (Zero Freshwater)
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <ShieldCheck size={12} className="text-success me-1" /> Water Saved Today
            </span>
            <div className="font-display fw-bold text-success mt-1" style={{ fontSize: '1.3rem' }}>
              +35,000 <span style={{ fontSize: '0.75rem' }}>L</span>
            </div>
            <span className="badge bg-success-subtle text-success mt-1" style={{ fontSize: '0.65rem' }}>
              Automatic Sensor Shutoff
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <Trees size={12} className="text-success me-1" /> Total Campus Lawn Area
            </span>
            <div className="font-display fw-bold text-dark mt-1" style={{ fontSize: '1.3rem' }}>
              42,000 <span style={{ fontSize: '0.75rem' }}>m²</span>
            </div>
            <span className="text-muted d-block" style={{ fontSize: '0.66rem' }}>
              3 Main Botanical Zones
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <Sliders size={12} className="text-info me-1" /> Smart Sprinkler Nodes
            </span>
            <div className="font-display fw-bold text-info mt-1" style={{ fontSize: '1.3rem' }}>
              72 <span style={{ fontSize: '0.75rem' }}>Sprinklers</span>
            </div>
            <span className="badge bg-info-subtle text-info mt-1" style={{ fontSize: '0.65rem' }}>
              All IoT Online & Synced
            </span>
          </div>
        </div>
      </div>

      {/* ── SIMPLE GRAPH: WATER USED VS WATER SAVED PER ZONE ── */}
      {activeView === 'chart' && (
        <div className="animate-fade-in mt-3">
          <div className="d-flex justify-content-between align-items-center mb-2 px-1">
            <span className="fw-bold text-dark" style={{ fontSize: '0.82rem' }}>
              Water Used from STP vs Water Conserved (by Smart Rain/Moisture Shutoff)
            </span>
            <span className="text-muted" style={{ fontSize: '0.72rem' }}>
              Unit: Litres (L)
            </span>
          </div>

          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart
                data={GARDEN_ZONES_DATA}
                margin={{ top: 10, right: 15, left: 10, bottom: 10 }}
                barCategoryGap="25%"
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis
                  dataKey="shortName"
                  tickLine={false}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  tickFormatter={val => `${(val / 1000).toFixed(0)}k L`}
                />
                <Tooltip content={<SimpleTooltip />} cursor={{ fill: 'rgba(241,245,249,0.6)' }} />
                <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: '10px', fontSize: '0.76rem' }} />

                <Bar name="STP Recycled Water Used (L)" dataKey="waterUsedL" fill="#0284C7" radius={[5, 5, 0, 0]} />
                <Bar name="Water Saved by Smart Shutoff (L)" dataKey="waterSavedL" fill="#10B981" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── SIMPLE SPRINKLER TIMINGS TIMELINE ── */}
      {activeView === 'schedule' && (
        <div className="animate-fade-in mt-3">
          <div className="row g-2">
            {[
              {
                time: '06:00 AM – 06:45 AM',
                title: 'Morning Irrigation Cycle',
                zone: 'Central Quadrangle & Perimeter Belt',
                status: 'Completed (Saved by Rain Lockout)',
                statusTone: 'success',
                desc: 'Valves remained closed because soil had 78% moisture from overnight rainfall.'
              },
              {
                time: '12:00 PM – 04:00 PM',
                title: 'Midday Heat Lockout',
                zone: 'All Campus Garden Zones',
                status: 'Automatic Lockout',
                statusTone: 'secondary',
                desc: 'Sprinklers are always kept OFF during peak daytime sun to prevent water evaporation.'
              },
              {
                time: '06:00 PM – 06:20 PM',
                title: 'Evening Light Mist Cycle',
                zone: 'Abdul Kalam & BGB Botanical Corridor',
                status: 'Upcoming (Scheduled)',
                statusTone: 'primary',
                desc: 'Timed 20-minute mist cycle planned if moisture remains below 45%.'
              },
            ].map((item, idx) => (
              <div key={idx} className="col-12 col-md-4">
                <div className="p-3 rounded-3 border bg-light h-100">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="badge bg-white text-dark border fw-bold" style={{ fontSize: '0.7rem' }}>
                      <Clock size={11} className="me-1 text-primary" /> {item.time}
                    </span>
                    <span className={`badge bg-${item.statusTone}-subtle text-${item.statusTone}`} style={{ fontSize: '0.66rem' }}>
                      {item.status}
                    </span>
                  </div>
                  <h6 className="fw-bold text-dark mb-1 mt-2" style={{ fontSize: '0.86rem' }}>{item.title}</h6>
                  <div className="text-primary fw-semibold" style={{ fontSize: '0.72rem' }}>{item.zone}</div>
                  <p className="text-muted mt-2 mb-0" style={{ fontSize: '0.72rem', lineHeight: 1.45 }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── SIMPLE ZONE MOISTURE BARS (EASY IDENTIFICATION) ── */}
      <div className="mt-4 pt-3 border-top">
        <div className="fw-bold text-dark mb-2" style={{ fontSize: '0.84rem' }}>
          Live Soil Moisture Levels in Campus Zones:
        </div>
        <div className="row g-2">
          {GARDEN_ZONES_DATA.map(zone => (
            <div key={zone.id} className="col-12 col-md-4">
              <div className="p-3 rounded-3 border bg-white h-100" style={{ borderLeft: `4px solid ${zone.color}` }}>
                <div className="d-flex justify-content-between align-items-start mb-1">
                  <span className="fw-bold text-dark" style={{ fontSize: '0.82rem' }}>
                    {zone.shortName}
                  </span>
                  <span className={`badge bg-${zone.moistureTone}-subtle text-${zone.moistureTone}`} style={{ fontSize: '0.66rem' }}>
                    {zone.moisturePct}% ({zone.moistureStatus})
                  </span>
                </div>

                <div className="text-muted" style={{ fontSize: '0.68rem' }}>{zone.location}</div>

                {/* Clear Moisture Progress Bar */}
                <div className="progress mt-2 mb-2" style={{ height: '8px' }}>
                  <div
                    className={`progress-bar ${zone.moisturePct >= 60 ? 'bg-success' : zone.moisturePct >= 40 ? 'bg-primary' : 'bg-warning'}`}
                    style={{ width: `${zone.moisturePct}%` }}
                  ></div>
                </div>

                <div className="d-flex justify-content-between align-items-center mt-2 pt-2 border-top text-muted" style={{ fontSize: '0.7rem' }}>
                  <span>Sprinkler State: <strong className="text-dark">{zone.valveState}</strong></span>
                  <span className="badge bg-success-subtle text-success">+{zone.waterSavedL.toLocaleString()} L saved</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GardenIrrigationAnalysis;
