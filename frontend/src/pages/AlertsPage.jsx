import React, { useState, useMemo } from 'react';
import {
  BellRing, AlertOctagon, AlertTriangle, AlertCircle, Info,
  CheckCircle2, ShieldAlert, ArrowRight, Wrench, Lock, Unlock,
  PhoneCall, Clock, Check, RefreshCw, Filter, Sparkles, Droplets,
  Building2, Home, Layers, PieChart as PieIcon, Radio, Send
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import confetti from 'canvas-confetti';
import { useSimulator } from '../context/SimulatorContext';

/* ─── Authentic Aditya Campus Incidents ─── */
const INITIAL_INCIDENTS = [
  {
    id: "INC-2026-BB-01",
    type: "Critical",
    title: "Continuous High Flow / Flush Valve Rupture",
    block: "Bhaskar Bhavan (BB)",
    location: "Ground Floor Restroom Wing (East)",
    details: "Flow rate sustained at 85.0 L/min for > 42 minutes during peak academic session. AI anomaly confidence: 94%.",
    timestamp: "12 mins ago",
    status: "Active",
    slaRemaining: "18 mins SLA",
    metricValue: "85.0 L/min",
    metricLabel: "Measured Flow",
    isValveIsolated: false,
    severityScore: 94,
    category: "Mechanical Leak",
  },
  {
    id: "INC-2026-BB-02",
    type: "Critical",
    title: "Possible Tank Overflow Risk",
    block: "Bhaskar Bhavan Overhead Tank",
    location: "Rooftop Tank #1 (35,000 L Capacity)",
    details: "Water level reached 97% with Feed Pump #1 status ON (+92 L/min). Automated safety cutoff limit pending.",
    timestamp: "8 mins ago",
    status: "Active",
    slaRemaining: "12 mins SLA",
    metricValue: "97% Full",
    metricLabel: "Ultrasonic Level",
    isValveIsolated: false,
    severityScore: 91,
    category: "Tank Overflow",
  },
  {
    id: "INC-2026-RTB-03",
    type: "High",
    title: "Nocturnal Lab Riser Seepage",
    block: "Ratan Tata Bhavan (RTB)",
    location: "2nd Floor Aerodynamics & Hydraulics Lab",
    details: "Standby night flow logged at 480 L/h vs 160 L/h nominal benchmark. Probable valve packing degradation.",
    timestamp: "Yesterday, 03:14 AM",
    status: "Acknowledged",
    slaRemaining: "Under Review",
    metricValue: "480 L/h",
    metricLabel: "Night Baseline",
    isValveIsolated: false,
    severityScore: 72,
    category: "Nocturnal Spike",
  },
  {
    id: "INC-2026-MBH-04",
    type: "High",
    title: "Dormitory Riser Pressure Oscillation",
    block: "Mandakini Boys Hostel (MBH)",
    location: "Riser 2 (Floors 3–5)",
    details: "Pressure fluctuations ±1.4 bar detected during morning shower rush. Booster pump cavitation risk.",
    timestamp: "45 mins ago",
    status: "Active",
    slaRemaining: "35 mins SLA",
    metricValue: "3.8 bar",
    metricLabel: "Riser Head",
    isValveIsolated: false,
    severityScore: 68,
    category: "Pressure Fluctuation",
  },
  {
    id: "INC-2026-RO-05",
    type: "Medium",
    title: "Secondary RO Brine Recovery Diverter Inactive",
    block: "Central RO Purification Plant",
    location: "Reject Stream Discharge Manifold",
    details: "8,000 L of secondary reject unrecovered today. Divert to campus bus washing sump to prevent freshwater loss.",
    timestamp: "2 hours ago",
    status: "Pending Review",
    slaRemaining: "60 mins SLA",
    metricValue: "8,000 L",
    metricLabel: "Unrecovered Reject",
    isValveIsolated: false,
    severityScore: 48,
    category: "RO Waste",
  },
  {
    id: "INC-2026-STP-06",
    type: "Information",
    title: "STP Recycled Effluent Purity Re-Certified",
    block: "Sewage Treatment Plant (STP)",
    location: "MBBR Clarifier & UV Polishing Basin",
    details: "BOD logged at 8.5 mg/L, TSS at 8.2 mg/L, pH at 7.3. Non-potable flush and lawn reuse 100% CPCB compliant.",
    timestamp: "4 hours ago",
    status: "Resolved",
    slaRemaining: "Compliant",
    metricValue: "8.5 mg/L",
    metricLabel: "Treated BOD",
    isValveIsolated: false,
    severityScore: 12,
    category: "Effluent Log",
  },
];

/* ─── Alarm Category Breakdown ─── */
const CATEGORY_DISTRIBUTION = [
  { name: 'Pipe Leaks', count: 4, value: 42, color: '#EF4444' },
  { name: 'Tank Overflow', count: 2, value: 25, color: '#F59E0B' },
  { name: 'Nocturnal Flow', count: 2, value: 20, color: '#0284C7' },
  { name: 'RO & STP Advisories', count: 2, value: 13, color: '#10B981' },
];

/* ─── 24-Hour Alarm Frequency ─── */
const HOURLY_ALARM_TREND = [
  { time: '00:00', alarms: 0 },
  { time: '03:00', alarms: 1 }, // Night flow spike
  { time: '06:00', alarms: 1 }, // Hostel morning pressure
  { time: '09:00', alarms: 0 },
  { time: '12:00', alarms: 2 }, // Bhaskar leak + Tank overflow
  { time: '15:00', alarms: 1 }, // RO reject advisory
  { time: '18:00', alarms: 0 },
  { time: '21:00', alarms: 0 },
];

/* ══════════════════════════════════════════════════════════
   MAIN COMPONENT: AlertsPage
══════════════════════════════════════════════════════════ */
const AlertsPage = () => {
  const { activeLeak, togglePump, pumps } = useSimulator();
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [filterType, setFilterType] = useState('ALL'); // 'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'RESOLVED'
  const [actionNotice, setActionNotice] = useState('');

  // Filtered List
  const filteredIncidents = useMemo(() => {
    return incidents.filter(a => {
      if (filterType === 'ALL') return true;
      if (filterType === 'RESOLVED') return a.status === 'Resolved';
      return a.type.toUpperCase() === filterType;
    });
  }, [incidents, filterType]);

  // Statistics
  const criticalCount = incidents.filter(i => i.type === 'Critical' && i.status !== 'Resolved').length;
  const highCount = incidents.filter(i => i.type === 'High' && i.status !== 'Resolved').length;
  const mediumCount = incidents.filter(i => i.type === 'Medium' && i.status !== 'Resolved').length;
  const resolvedCount = incidents.filter(i => i.status === 'Resolved').length;

  // Emergency Actions
  const handleAcknowledge = (id) => {
    setIncidents(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, status: 'Acknowledged (Dispatched)' };
      }
      return item;
    }));
    setActionNotice(`Incident ${id} acknowledged. Maintenance team notified via SMS dispatch.`);
    setTimeout(() => setActionNotice(''), 3500);
  };

  const handleIsolateValve = (id) => {
    setIncidents(prev => prev.map(item => {
      if (item.id === id) {
        return {
          ...item,
          status: 'Resolved',
          isValveIsolated: true,
          details: 'Emergency solenoid valve remote shutdown executed. Inflow dropped to 0 L/min.',
        };
      }
      return item;
    }));

    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#0284C7', '#10B981', '#38BDF8']
    });

    setActionNotice(`Remote Solenoid Isolation triggered for ${id}. Pipe shutoff confirmed.`);
    setTimeout(() => setActionNotice(''), 4000);
  };

  const handleCutoffFeedPump = (id) => {
    // Cut off tank feed pump
    togglePump('pump-1'); // Turn OFF pump 1
    setIncidents(prev => prev.map(item => {
      if (item.id === id) {
        return {
          ...item,
          status: 'Resolved',
          details: 'Automated safety pump cutoff engaged. Overhead Tank #1 feed pump switched to OFF.',
        };
      }
      return item;
    }));

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#10B981', '#06B6D4']
    });

    setActionNotice(`Overhead Feed Pump interlock triggered. Pump shut down successfully.`);
    setTimeout(() => setActionNotice(''), 4000);
  };

  return (
    <div className="page-container animate-fade-in">
      {/* ── HEADER ── */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h3 mb-0 font-display fw-bold text-dark">
            Real-Time Alert & Incident Dispatch Center
          </h1>
          <p className="text-muted fs-7 mb-0 mt-1">
            Campus-wide telemetry alarms, acoustic leak flags, tank overflow interlocks, and automated solenoid dispatch.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="badge px-3 py-2 fw-semibold" style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.25)', borderRadius: 50, fontSize: '0.74rem' }}>
            <Radio size={12} className="me-1 animate-pulse" /> Live Modbus Alert Broker
          </span>
          <span className="data-origin-badge badge-live">
            <span className="pulse-dot"></span> 1 Hz Incident Synced
          </span>
        </div>
      </div>

      {actionNotice && (
        <div className="alert alert-success d-flex align-items-center gap-2 mb-4 animate-fade-in">
          <CheckCircle2 size={18} />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* ── TOP INCIDENT SEVERITY RIBBON ── */}
      <div className="row g-2 mb-4">
        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <AlertOctagon size={13} className="text-danger me-1" /> Active Critical Alarms
            </span>
            <div className="font-display fw-bold text-danger mt-1" style={{ fontSize: '1.35rem' }}>
              {criticalCount} <span style={{ fontSize: '0.74rem' }}>Emergency</span>
            </div>
            <span className="badge bg-danger-subtle text-danger mt-1" style={{ fontSize: '0.64rem' }}>
              Immediate Action Required
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <AlertTriangle size={13} className="text-warning me-1" /> High Priority Warnings
            </span>
            <div className="font-display fw-bold text-warning mt-1" style={{ fontSize: '1.35rem' }}>
              {highCount} <span style={{ fontSize: '0.74rem' }}>Spikes</span>
            </div>
            <span className="badge bg-warning-subtle text-warning mt-1" style={{ fontSize: '0.64rem' }}>
              SLA &lt; 45 Mins
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <Clock size={13} className="text-primary me-1" /> Mean Time to Respond (MTTR)
            </span>
            <div className="font-display fw-bold text-primary mt-1" style={{ fontSize: '1.35rem' }}>
              14.2 <span style={{ fontSize: '0.74rem' }}>Mins</span>
            </div>
            <span className="badge bg-primary-subtle text-primary mt-1" style={{ fontSize: '0.64rem' }}>
              Within ISO SLA Benchmark
            </span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="p-3 rounded-3 bg-light border border-light text-center h-100">
            <span className="text-muted d-block" style={{ fontSize: '0.72rem' }}>
              <CheckCircle2 size={13} className="text-success me-1" /> Incidents Resolved Today
            </span>
            <div className="font-display fw-bold text-success mt-1" style={{ fontSize: '1.35rem' }}>
              {resolvedCount} <span style={{ fontSize: '0.74rem' }}>Contained</span>
            </div>
            <span className="badge bg-success-subtle text-success mt-1" style={{ fontSize: '0.64rem' }}>
              100% Solenoids Functional
            </span>
          </div>
        </div>
      </div>

      {/* ── 2-COLUMN COMMAND LAYOUT ── */}
      <div className="row g-4">
        {/* Left: Incident Feed & Interactive Actions */}
        <div className="col-12 col-xl-8">
          {/* Filter Pills */}
          <div className="dash-card mb-3 p-3">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div className="d-flex gap-2 flex-wrap">
                {[
                  { id: 'ALL', label: `All Alarms (${incidents.length})` },
                  { id: 'CRITICAL', label: `Critical (${criticalCount})`, color: 'danger' },
                  { id: 'HIGH', label: `High (${highCount})`, color: 'warning' },
                  { id: 'MEDIUM', label: `Medium (${mediumCount})`, color: 'primary' },
                  { id: 'RESOLVED', label: `Resolved (${resolvedCount})`, color: 'success' },
                ].map(f => (
                  <button
                    key={f.id}
                    type="button"
                    className={`btn btn-sm fw-semibold ${filterType === f.id ? 'btn-primary' : 'btn-light border'}`}
                    style={{ fontSize: '0.74rem', borderRadius: 50, padding: '0.3rem 0.85rem' }}
                    onClick={() => setFilterType(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                Showing {filteredIncidents.length} events
              </span>
            </div>
          </div>

          {/* Incident Stream */}
          <div className="d-flex flex-column gap-3 mb-4">
            {filteredIncidents.length === 0 ? (
              <div className="dash-card text-center p-5">
                <CheckCircle2 size={36} className="text-success mb-2" />
                <h6 className="fw-bold text-dark">No Alarms in this Category</h6>
                <p className="text-muted fs-7 mb-0">All campus sensors in this classification are within nominal operating limits.</p>
              </div>
            ) : (
              filteredIncidents.map(alert => {
                const isCritical = alert.type === 'Critical';
                const isResolved = alert.status === 'Resolved';
                const isOverheadTank = alert.id.includes('BB-02');

                return (
                  <div
                    key={alert.id}
                    className="dash-card p-3 position-relative"
                    style={{
                      borderLeft: `5px solid ${isResolved ? '#10B981' : isCritical ? '#EF4444' : alert.type === 'High' ? '#F59E0B' : '#0284C7'}`,
                      background: isResolved ? '#FFFFFF' : isCritical ? '#FFF9F9' : '#FFFFFF',
                      transition: 'all 0.25s'
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge" style={{
                          background: isResolved ? 'rgba(16,185,129,0.1)' : isCritical ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                          color: isResolved ? '#10B981' : isCritical ? '#EF4444' : '#D97706',
                          border: `1px solid ${isResolved ? 'rgba(16,185,129,0.25)' : isCritical ? 'rgba(239,68,68,0.25)' : 'rgba(245,158,11,0.25)'}`,
                          fontSize: '0.68rem'
                        }}>
                          {isResolved ? 'RESOLVED' : alert.type.toUpperCase()}
                        </span>
                        <span className="text-muted fw-bold" style={{ fontSize: '0.72rem' }}>
                          {alert.id}
                        </span>
                        <span className="badge bg-light text-secondary border" style={{ fontSize: '0.65rem' }}>
                          {alert.category}
                        </span>
                      </div>

                      <div className="d-flex align-items-center gap-2">
                        <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                          <Clock size={11} className="me-1" /> {alert.timestamp}
                        </span>
                        <span className={`badge ${isResolved ? 'bg-success' : isCritical ? 'bg-danger' : 'bg-secondary'}`} style={{ fontSize: '0.68rem' }}>
                          {alert.status}
                        </span>
                      </div>
                    </div>

                    <h6 className="fw-bold text-dark mb-1 font-display" style={{ fontSize: '0.92rem' }}>
                      {alert.title}
                    </h6>

                    <p className="text-muted mb-2" style={{ fontSize: '0.76rem', lineHeight: 1.5 }}>
                      {alert.details}
                    </p>

                    <div className="p-2 px-3 rounded-3 bg-light border mb-3 d-flex justify-content-between align-items-center flex-wrap gap-2" style={{ fontSize: '0.74rem' }}>
                      <div>
                        <span className="text-muted">Target Asset:</span>{' '}
                        <strong className="text-dark">{alert.block}</strong> ({alert.location})
                      </div>
                      <div className="d-flex align-items-center gap-3">
                        <span>
                          {alert.metricLabel}: <strong className="text-primary">{alert.metricValue}</strong>
                        </span>
                        <span className="badge bg-white text-secondary border">
                          {alert.slaRemaining}
                        </span>
                      </div>
                    </div>

                    {/* Operational Actions */}
                    <div className="d-flex justify-content-between align-items-center pt-2 border-top flex-wrap gap-2">
                      <div className="d-flex align-items-center gap-1 text-muted" style={{ fontSize: '0.7rem' }}>
                        <ShieldAlert size={12} className="text-warning" />
                        <span>AI Anomaly Confidence: <strong>{alert.severityScore}%</strong></span>
                      </div>

                      <div className="d-flex gap-2">
                        {!isResolved && (
                          <>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
                              style={{ fontSize: '0.74rem', borderRadius: 6 }}
                              onClick={() => handleAcknowledge(alert.id)}
                            >
                              <Wrench size={13} /> Acknowledge & Dispatch
                            </button>

                            {isCritical && !isOverheadTank && (
                              <button
                                type="button"
                                className="btn btn-sm btn-danger d-flex align-items-center gap-1 fw-bold"
                                style={{ fontSize: '0.74rem', borderRadius: 6 }}
                                onClick={() => handleIsolateValve(alert.id)}
                              >
                                <Lock size={13} /> Emergency Solenoid Shutoff
                              </button>
                            )}

                            {isOverheadTank && (
                              <button
                                type="button"
                                className="btn btn-sm btn-danger d-flex align-items-center gap-1 fw-bold"
                                style={{ fontSize: '0.74rem', borderRadius: 6 }}
                                onClick={() => handleCutoffFeedPump(alert.id)}
                              >
                                <Lock size={13} /> Automated Pump Cutoff
                              </button>
                            )}
                          </>
                        )}

                        {isResolved && (
                          <span className="text-success fw-bold d-flex align-items-center gap-1" style={{ fontSize: '0.74rem' }}>
                            <CheckCircle2 size={14} /> Hazard Neutralized
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Analytics & Emergency Command Console */}
        <div className="col-12 col-xl-4 d-flex flex-column gap-3">
          {/* Incident Category Distribution */}
          <div className="dash-card p-3">
            <h6 className="fw-bold text-dark mb-1 font-display" style={{ fontSize: '0.86rem' }}>
              Active Incident Distribution
            </h6>
            <div className="text-muted mb-2" style={{ fontSize: '0.72rem' }}>
              Telemetry classification across campus sink points.
            </div>

            <div style={{ width: '100%', height: 160 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={CATEGORY_DISTRIBUTION}
                    innerRadius={45}
                    outerRadius={68}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {CATEGORY_DISTRIBUTION.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="pt-2 border-top">
              {CATEGORY_DISTRIBUTION.map((item, idx) => (
                <div key={idx} className="d-flex justify-content-between align-items-center py-1" style={{ fontSize: '0.72rem' }}>
                  <span className="d-flex align-items-center gap-2">
                    <span style={{ width: 8, height: 8, borderRadius: 2, background: item.color }}></span>
                    {item.name}
                  </span>
                  <span className="fw-bold text-dark">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* 24-Hour Alarm Frequency */}
          <div className="dash-card p-3">
            <h6 className="fw-bold text-dark mb-1 font-display" style={{ fontSize: '0.86rem' }}>
              24-Hour Alarm Frequency
            </h6>
            <div className="text-muted mb-2" style={{ fontSize: '0.72rem' }}>
              Hourly occurrence rate during operational windows.
            </div>

            <div style={{ width: '100%', height: 130 }}>
              <ResponsiveContainer>
                <BarChart data={HOURLY_ALARM_TREND} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 9, fill: '#64748B' }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="alarms" fill="#0284C7" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Emergency Dispatch Quick Panel */}
          <div className="dash-card p-3">
            <h6 className="fw-bold text-dark mb-2 font-display d-flex align-items-center gap-2" style={{ fontSize: '0.86rem' }}>
              <PhoneCall size={15} className="text-danger" />
              Emergency Response Dispatchers
            </h6>

            <div className="d-flex flex-column gap-2">
              {[
                { name: 'K. Venkatesh', role: 'Chief Plumbing Supervisor', phone: '+91 98480 23145', status: 'On Duty' },
                { name: 'P. Ramesh', role: 'Electrical & Pump Interlocks Lead', phone: '+91 94401 56789', status: 'On Duty' },
                { name: 'Dr. S. Sushma', role: 'Campus Environmental Director', phone: '+91 91210 99881', status: 'Standby' },
              ].map((contact, i) => (
                <div key={i} className="p-2 rounded-3 bg-light border d-flex justify-content-between align-items-center" style={{ fontSize: '0.72rem' }}>
                  <div>
                    <div className="fw-bold text-dark">{contact.name}</div>
                    <div className="text-muted">{contact.role}</div>
                  </div>
                  <div className="text-end">
                    <div className="text-primary fw-semibold">{contact.phone}</div>
                    <span className="badge bg-success-subtle text-success" style={{ fontSize: '0.62rem' }}>{contact.status}</span>
                  </div>
                </div>
              ))}
            </div>

            <button
              className="btn btn-sm btn-outline-primary w-100 mt-3 d-flex align-items-center justify-content-center gap-1"
              style={{ fontSize: '0.75rem' }}
              onClick={() => {
                setActionNotice('Broadcast alert dispatched to all 3 duty supervisors via SMS & WhatsApp.');
                setTimeout(() => setActionNotice(''), 3500);
              }}
            >
              <Send size={13} /> Broadcast All Emergency Teams
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsPage;
