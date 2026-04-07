import { useState, useRef, useEffect, useCallback } from "react";

// ─── API BASE ────────────────────────────────────────────────────────────────
const API = "http://127.0.0.1:8000";

// ─── STYLES ──────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Exo+2:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #050b14;
    --card: rgba(8,18,35,0.80);
    --border: rgba(56,140,255,0.18);
    --border-hi: rgba(56,140,255,0.45);
    --blue: #388cff;
    --cyan: #00e5ff;
    --purple: #9f5fff;
    --green: #00ffa3;
    --amber: #ffb400;
    --red: #ff3355;
    --text: #d8e8ff;
    --muted: #5a7ca0;
    --fh: 'Rajdhani', sans-serif;
    --fb: 'Exo 2', sans-serif;
    --fm: 'JetBrains Mono', monospace;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--fb); }

  .dash-root {
    min-height: 100vh;
    background: var(--bg);
    position: relative;
    overflow-x: hidden;
    display: flex;
    flex-direction: column;
  }

  /* animated bg grid */
  .dash-root::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(rgba(56,140,255,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(56,140,255,0.04) 1px, transparent 1px);
    background-size: 40px 40px;
    pointer-events: none;
    z-index: 0;
  }

  .orb {
    position: fixed;
    border-radius: 50%;
    filter: blur(90px);
    pointer-events: none;
    z-index: 0;
  }
  .orb-1 { width:420px;height:420px;background:rgba(56,140,255,0.08);top:-100px;left:-80px; }
  .orb-2 { width:300px;height:300px;background:rgba(159,95,255,0.07);top:40%;right:-80px; }
  .orb-3 { width:250px;height:250px;background:rgba(0,229,255,0.05);bottom:10%;left:30%; }

  /* NAV */
  .topnav {
    position: relative; z-index: 10;
    display: flex; align-items: center; justify-content: space-between;
    padding: 0 28px; height: 58px;
    background: rgba(5,11,20,0.90);
    backdrop-filter: blur(20px);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
  }
  .logo-group { display:flex;align-items:center;gap:12px; }
  .logo-icon {
    width:34px;height:34px;border-radius:8px;
    background:linear-gradient(135deg,#388cff,#9f5fff);
    display:flex;align-items:center;justify-content:center;
    font-family:var(--fh);font-size:14px;font-weight:700;color:#fff;
    position:relative;overflow:hidden;
  }
  .logo-icon::after { content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,0.18) 0%,transparent 60%); }
  .logo-text { font-family:var(--fh);font-size:17px;font-weight:700;color:#fff;letter-spacing:0.5px; }
  .logo-text span { color:var(--cyan); }
  .logo-sub { font-family:var(--fm);font-size:10px;color:var(--muted);letter-spacing:1px;padding-top:1px; }

  .nav-right { display:flex;align-items:center;gap:14px; }
  .status-badge {
    display:flex;align-items:center;gap:7px;padding:5px 12px;
    border-radius:20px;font-family:var(--fm);font-size:11px;font-weight:500;letter-spacing:0.5px;
    transition:all 0.3s;
  }
  .status-badge.active { background:rgba(0,255,163,0.1);border:1px solid rgba(0,255,163,0.3);color:var(--green); }
  .status-badge.warning { background:rgba(255,180,0,0.1);border:1px solid rgba(255,180,0,0.35);color:var(--amber); }
  .status-badge.error { background:rgba(255,51,85,0.1);border:1px solid rgba(255,51,85,0.4);color:var(--red); }
  .status-dot { width:7px;height:7px;border-radius:50%;background:currentColor;animation:pulse-dot 2s ease-in-out infinite; }
  @keyframes pulse-dot { 0%,100%{opacity:1;box-shadow:0 0 0 0 currentColor}50%{opacity:.8;box-shadow:0 0 0 4px transparent} }
  .live-clock { font-family:var(--fm);font-size:10px;color:var(--muted); }
  .avatar { width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#388cff,#9f5fff);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;color:#fff;cursor:pointer;font-family:var(--fh); }

  /* BODY */
  .dash-body {
    position:relative;z-index:1;
    display:grid;grid-template-columns:1fr 1fr;gap:18px;
    padding:20px 24px;flex:1;
  }

  /* CARDS */
  .card {
    background:var(--card);backdrop-filter:blur(24px);
    border:1px solid var(--border);border-radius:16px;padding:20px;
    position:relative;overflow:hidden;transition:border-color 0.3s,box-shadow 0.3s;
  }
  .card::before {
    content:'';position:absolute;top:0;left:0;right:0;height:1px;
    background:linear-gradient(90deg,transparent,rgba(56,140,255,0.5),transparent);
  }
  .card:hover { border-color:var(--border-hi);box-shadow:0 0 30px rgba(56,140,255,0.06); }

  .card-header { display:flex;align-items:center;justify-content:space-between;margin-bottom:16px; }
  .card-title { display:flex;align-items:center;gap:9px;font-family:var(--fh);font-size:14px;font-weight:600;letter-spacing:1.2px;text-transform:uppercase; }
  .title-icon { width:28px;height:28px;border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:14px; }
  .ti-blue { background:rgba(56,140,255,0.15); }
  .ti-purple { background:rgba(159,95,255,0.15); }
  .ti-cyan { background:rgba(0,229,255,0.12); }

  .badge {
    padding:2px 8px;border-radius:4px;font-family:var(--fm);font-size:10px;
    font-weight:500;letter-spacing:0.5px;
  }
  .badge-blue { background:rgba(56,140,255,0.15);color:var(--blue);border:1px solid rgba(56,140,255,0.25); }
  .badge-green { background:rgba(0,255,163,0.1);color:var(--green);border:1px solid rgba(0,255,163,0.25); }
  .badge-red { background:rgba(255,51,85,0.12);color:var(--red);border:1px solid rgba(255,51,85,0.3); }
  .badge-amber { background:rgba(255,180,0,0.1);color:var(--amber);border:1px solid rgba(255,180,0,0.3); }
  .badge-muted { background:rgba(255,255,255,0.05);color:var(--muted);border:1px solid rgba(255,255,255,0.08); }

  /* UPLOAD */
  .upload-zone {
    border:1.5px dashed rgba(56,140,255,0.3);border-radius:12px;
    padding:28px;text-align:center;cursor:pointer;
    transition:all 0.25s;background:rgba(56,140,255,0.03);
  }
  .upload-zone:hover { border-color:rgba(56,140,255,0.6);background:rgba(56,140,255,0.07);transform:translateY(-1px); }
  .upload-zone.has-image { border-style:solid;border-color:rgba(56,140,255,0.35);padding:0;overflow:hidden;cursor:default; }
  .upload-placeholder-icon { font-size:30px;margin-bottom:8px;opacity:0.6; }
  .upload-placeholder-text { font-size:13px;color:var(--muted);line-height:1.5; }
  .upload-placeholder-text strong { color:var(--blue);font-weight:500; }

  /* BBOX OVERLAY */
  .bbox-container { position:relative;border-radius:12px;overflow:hidden; }
  .bbox-container img { width:100%;display:block;border-radius:12px; }
  .bbox-overlay {
    position:absolute;inset:0;pointer-events:none;
  }
  .bbox-box {
    position:absolute;border-radius:6px;
    transition:box-shadow 0.4s ease;
  }
  .bbox-box.high {
    border:2px solid var(--red);
    box-shadow:0 0 14px rgba(255,51,85,0.5),inset 0 0 14px rgba(255,51,85,0.06);
    animation:glow-red 1.5s ease-in-out infinite;
  }
  .bbox-box.low {
    border:2px solid var(--amber);
    box-shadow:0 0 10px rgba(255,180,0,0.4),inset 0 0 10px rgba(255,180,0,0.05);
  }
  @keyframes glow-red {
    0%,100%{box-shadow:0 0 10px rgba(255,51,85,0.45),inset 0 0 8px rgba(255,51,85,0.05)}
    50%{box-shadow:0 0 22px rgba(255,51,85,0.75),inset 0 0 18px rgba(255,51,85,0.12)}
  }
  .bbox-label {
    position:absolute;top:-22px;left:0;
    background:rgba(5,11,20,0.92);padding:3px 8px;
    border-radius:5px;font-family:var(--fm);font-size:10px;white-space:nowrap;
    border:1px solid rgba(255,255,255,0.08);
  }

  /* ACTION BUTTONS */
  .btn-row { display:flex;gap:8px;margin-top:10px; }
  .btn {
    flex:1;padding:8px;border-radius:8px;font-family:var(--fh);
    font-size:11px;font-weight:600;letter-spacing:1px;cursor:pointer;
    text-transform:uppercase;transition:all 0.2s;border:none;
  }
  .btn-primary {
    background:rgba(56,140,255,0.1);border:1px solid rgba(56,140,255,0.25);
    color:var(--blue);
  }
  .btn-primary:hover { background:rgba(56,140,255,0.2);border-color:var(--blue); }
  .btn-primary:active { transform:scale(0.97); }
  .btn-ghost {
    background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);
    color:var(--muted);flex:0;padding:8px 16px;
  }
  .btn-ghost:hover { background:rgba(255,255,255,0.07);color:var(--text); }
  .btn-exec {
    width:100%;padding:12px;border-radius:10px;
    background:linear-gradient(135deg,#1a4fff,#7c3aed);
    border:1px solid rgba(255,255,255,0.1);color:#fff;
    font-family:var(--fh);font-size:13px;font-weight:600;
    letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;
    transition:all 0.25s;position:relative;overflow:hidden;
  }
  .btn-exec::before { content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,0.12) 0%,transparent 60%); }
  .btn-exec:hover { transform:translateY(-1px);box-shadow:0 8px 28px rgba(56,140,255,0.3); }
  .btn-exec:active { transform:scale(0.98); }
  .btn-exec:disabled { opacity:0.5;cursor:not-allowed;transform:none; }
  .btn-mic {
    width:40px;height:40px;border-radius:10px;
    background:rgba(56,140,255,0.1);border:1px solid rgba(56,140,255,0.25);
    color:var(--blue);display:flex;align-items:center;justify-content:center;
    cursor:pointer;font-size:16px;transition:all 0.2s;flex-shrink:0;
  }
  .btn-mic:hover { background:rgba(56,140,255,0.2);border-color:var(--blue);transform:scale(1.05); }
  .btn-mic.recording {
    background:rgba(255,51,85,0.15);border-color:rgba(255,51,85,0.5);color:var(--red);
    animation:mic-pulse 1s ease-in-out infinite;
  }
  @keyframes mic-pulse { 0%,100%{box-shadow:0 0 0 0 rgba(255,51,85,0.3)}50%{box-shadow:0 0 0 8px rgba(255,51,85,0)} }

  /* DETECTION LIST */
  .divider { border:none;border-top:1px solid var(--border);margin:16px 0; }
  .section-label { font-family:var(--fm);font-size:10px;color:var(--muted);letter-spacing:1px;text-transform:uppercase;margin-bottom:10px; }
  .det-list { display:flex;flex-direction:column;gap:8px;max-height:220px;overflow-y:auto; }
  .det-list::-webkit-scrollbar { width:3px; }
  .det-list::-webkit-scrollbar-thumb { background:rgba(56,140,255,0.3);border-radius:4px; }
  .det-item {
    display:flex;align-items:center;gap:10px;padding:10px 13px;
    border-radius:10px;background:rgba(56,140,255,0.04);
    border:1px solid rgba(56,140,255,0.1);transition:all 0.2s;
    animation:slide-in 0.35s ease both;
  }
  .det-item:hover { background:rgba(56,140,255,0.08);border-color:rgba(56,140,255,0.22); }
  @keyframes slide-in { from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:translateX(0)} }
  .det-dot { width:8px;height:8px;border-radius:50%;flex-shrink:0; }
  .det-label-text { flex:1;font-family:var(--fh);font-size:13px;font-weight:600;letter-spacing:0.3px; }
  .conf-bar-wrap { width:50px;height:3px;background:rgba(56,140,255,0.12);border-radius:2px;overflow:hidden; }
  .conf-bar { height:100%;border-radius:2px; }
  .det-conf { font-family:var(--fm);font-size:11px;color:var(--muted); }
  .sev-pill { padding:2px 9px;border-radius:5px;font-family:var(--fm);font-size:10px;font-weight:500; }
  .sev-high { background:rgba(255,51,85,0.15);color:var(--red);border:1px solid rgba(255,51,85,0.3); }
  .sev-low  { background:rgba(255,180,0,0.12);color:var(--amber);border:1px solid rgba(255,180,0,0.3); }
  .det-empty { font-family:var(--fm);font-size:11px;color:var(--muted);text-align:center;padding:24px 0;opacity:0.5; }

  /* VOICE INPUT */
  .voice-row { display:flex;gap:10px;align-items:center;margin-bottom:14px; }
  .voice-input {
    flex:1;background:rgba(56,140,255,0.06);border:1px solid var(--border);
    border-radius:10px;padding:10px 14px;font-family:var(--fm);font-size:12px;
    color:var(--text);outline:none;transition:border-color 0.2s,box-shadow 0.2s;
    caret-color:var(--cyan);
  }
  .voice-input::placeholder { color:var(--muted); }
  .voice-input:focus { border-color:rgba(56,140,255,0.5);box-shadow:0 0 0 3px rgba(56,140,255,0.08); }
  .quick-cmds { display:flex;gap:6px;flex-wrap:wrap;margin-top:12px; }
  .quick-cmd {
    padding:4px 10px;border-radius:5px;
    background:rgba(159,95,255,0.08);border:1px solid rgba(159,95,255,0.2);
    color:rgba(200,170,255,0.9);font-family:var(--fm);font-size:10px;
    cursor:pointer;transition:all 0.2s;
  }
  .quick-cmd:hover { background:rgba(159,95,255,0.18);border-color:rgba(159,95,255,0.45); }

  /* CMD LOG */
  .cmd-log { margin-top:14px;border-radius:10px;background:rgba(0,0,0,0.35);border:1px solid rgba(56,140,255,0.1);overflow:hidden; }
  .cmd-log-header {
    padding:7px 12px;border-bottom:1px solid rgba(56,140,255,0.1);
    font-family:var(--fm);font-size:10px;color:var(--muted);letter-spacing:1px;text-transform:uppercase;
    display:flex;align-items:center;gap:7px;
  }
  .cmd-log-header::before { content:'●';color:var(--green);font-size:7px; }
  .cmd-log-body { padding:10px 12px;max-height:90px;overflow-y:auto;font-family:var(--fm);font-size:11px;line-height:1.7; }
  .cmd-log-body::-webkit-scrollbar { width:2px; }
  .cmd-log-body::-webkit-scrollbar-thumb { background:rgba(56,140,255,0.3); }
  .log-ts { color:rgba(90,124,160,0.7); }
  .log-ok  { color:var(--green); }
  .log-err { color:var(--red); }
  .log-cmd { color:var(--cyan); }
  .log-sys { color:var(--muted); }

  /* DIGITAL TWIN */
  .twin-grid { display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px; }
  .metric-card {
    background:rgba(56,140,255,0.05);border:1px solid rgba(56,140,255,0.12);
    border-radius:12px;padding:14px;transition:all 0.25s;position:relative;overflow:hidden;
  }
  .metric-card::after {
    content:'';position:absolute;bottom:0;left:0;right:0;height:2px;
    background:var(--accent,var(--blue));opacity:0.5;transition:opacity 0.3s;
  }
  .metric-card:hover { border-color:rgba(56,140,255,0.25); }
  .metric-card:hover::after { opacity:1; }
  .metric-ml { font-family:var(--fm);font-size:10px;color:var(--muted);letter-spacing:1px;text-transform:uppercase;margin-bottom:6px; }
  .metric-val { font-family:var(--fh);font-size:26px;font-weight:700;line-height:1;letter-spacing:-0.5px; }
  .metric-unit { font-size:13px;font-weight:400;color:var(--muted);margin-left:3px; }
  .metric-sub { font-family:var(--fm);font-size:10px;margin-top:5px; }

  /* STATUS CARD */
  .status-card { border-radius:12px;padding:16px;border:1px solid;position:relative;overflow:hidden;transition:all 0.3s; }
  .status-card.normal { background:rgba(0,255,163,0.06);border-color:rgba(0,255,163,0.25); }
  .status-card.critical { background:rgba(255,51,85,0.08);border-color:rgba(255,51,85,0.4);animation:glow-crit 2s ease-in-out infinite; }
  @keyframes glow-crit { 0%,100%{box-shadow:0 0 0 0 rgba(255,51,85,0)}50%{box-shadow:0 0 20px rgba(255,51,85,0.15),inset 0 0 20px rgba(255,51,85,0.04)} }
  .status-row { display:flex;align-items:center;justify-content:space-between;margin-bottom:8px; }
  .status-lbl { font-family:var(--fm);font-size:10px;color:var(--muted);letter-spacing:1px;text-transform:uppercase; }
  .status-val { font-family:var(--fh);font-size:18px;font-weight:700;letter-spacing:1px;display:flex;align-items:center;gap:6px; }
  .status-val.normal { color:var(--green); }
  .status-val.critical { color:var(--red);animation:blink-txt 1s ease-in-out infinite; }
  @keyframes blink-txt { 0%,100%{opacity:1}50%{opacity:0.65} }
  .pulse-ring { width:12px;height:12px;border-radius:50%;background:currentColor;position:relative;display:inline-block; }
  .pulse-ring.critical::after { content:'';position:absolute;inset:-4px;border-radius:50%;border:2px solid currentColor;opacity:0;animation:ring-exp 1.4s ease-out infinite; }
  @keyframes ring-exp { 0%{transform:scale(0.8);opacity:0.8}100%{transform:scale(2.2);opacity:0} }
  .alert-msg { padding:10px 12px;border-radius:8px;font-family:var(--fm);font-size:10.5px;line-height:1.6;margin-top:6px; }
  .alert-msg.normal { background:rgba(0,255,163,0.07);color:rgba(0,255,163,0.85);border:1px solid rgba(0,255,163,0.15); }
  .alert-msg.critical { background:rgba(255,51,85,0.08);color:rgba(255,120,140,1);border:1px solid rgba(255,51,85,0.25); }

  /* GAUGE */
  .gauge-row { display:flex;flex-direction:column;gap:7px;margin-top:12px; }
  .gauge-item { display:flex;align-items:center;gap:10px; }
  .gauge-lbl { font-family:var(--fm);font-size:10px;color:var(--muted);width:68px;flex-shrink:0; }
  .gauge-track { flex:1;height:4px;background:rgba(56,140,255,0.1);border-radius:3px;overflow:hidden; }
  .gauge-fill { height:100%;border-radius:3px;transition:width 0.8s ease; }
  .gauge-val { font-family:var(--fm);font-size:10px;width:36px;text-align:right;flex-shrink:0; }

  /* ERROR TOAST */
  .toast {
    position:fixed;bottom:20px;right:20px;z-index:9999;
    background:rgba(255,51,85,0.15);border:1px solid rgba(255,51,85,0.4);
    color:var(--red);padding:12px 18px;border-radius:10px;
    font-family:var(--fm);font-size:12px;backdrop-filter:blur(12px);
    animation:toast-in 0.3s ease;
  }
  @keyframes toast-in { from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)} }

  /* STAT BAR */
  .stat-bar {
    position:relative;z-index:1;display:flex;align-items:center;
    padding:10px 24px;background:rgba(5,11,20,0.75);
    border-top:1px solid var(--border);backdrop-filter:blur(12px);
  }
  .stat-item { display:flex;align-items:center;gap:10px;padding:0 20px;border-right:1px solid var(--border);flex:1; }
  .stat-item:first-child { padding-left:0; }
  .stat-item:last-child { border-right:none; }
  .stat-lbl { font-family:var(--fm);font-size:10px;color:var(--muted);letter-spacing:1px;text-transform:uppercase; }
  .stat-v { font-family:'Rajdhani',sans-serif;font-size:18px;font-weight:600; }

  /* LOADING SPINNER */
  .spinner {
    width:16px;height:16px;border-radius:50%;
    border:2px solid rgba(56,140,255,0.2);border-top-color:var(--blue);
    animation:spin 0.8s linear infinite;display:inline-block;margin-right:6px;vertical-align:middle;
  }
  @keyframes spin { to{transform:rotate(360deg)} }

  .mt-10 { margin-top:10px; }
  .mt-14 { margin-top:14px; }
  .flex { display:flex; }
  .items-center { align-items:center; }
  .justify-between { justify-content:space-between; }
  .gap-7 { gap:7px; }
`;

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function ts() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
  });
}

function severityClass(sev) {
  const s = (sev || "").toString().toUpperCase();
  return s === "HIGH" ? "high" : "low";
}

function severityColor(sev) {
  return (sev || "").toString().toUpperCase() === "HIGH"
    ? "var(--red)" : "var(--amber)";
}

function confPct(conf) {
  const v = parseFloat(conf);
  return isNaN(v) ? 0 : v > 1 ? v : Math.round(v * 100);
}

// ─── LOG HOOK ─────────────────────────────────────────────────────────────────
function useLogs() {
  const [logs, setLogs] = useState([
    { ts: ts(), type: "sys", msg: "System initialized — all modules online" },
    { ts: ts(), type: "sys", msg: "YOLO detector ready" },
    { ts: ts(), type: "sys", msg: "Digital Twin interface loaded" },
  ]);
  const add = useCallback((msg, type = "sys") => {
    setLogs(prev => [...prev.slice(-49), { ts: ts(), msg, type }]);
  }, []);
  return [logs, add];
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  // All States are now at the top of the component body properly 
  const [detections, setDetections] = useState([]);
  const [imageURL, setImageURL]     = useState(null);
  const [imageNaturalSize, setImageNaturalSize] = useState({ w: 1, h: 1 });
  const [imageRenderSize, setImageRenderSize]   = useState({ w: 1, h: 1 });
  const [twin, setTwin]             = useState(null);
  const [text, setText]             = useState("");
  const [recording, setRecording]   = useState(false);
  const [loading, setLoading]       = useState({ detect: false, twin: false, voice: false });
  const [toast, setToast]           = useState(null);
  const [clock, setClock]           = useState(ts());
  const [sysStatus, setSysStatus]   = useState("active"); // active | warning | error
  const [isShutdown, setIsShutdown] = useState(false);
  const [logs, addLog]              = useLogs();

  const imageRef  = useRef();
  const fileInput = useRef();
  const logBodyRef = useRef();

  // Clock
  useEffect(() => {
    const t = setInterval(() => setClock(ts()), 1000);
    return () => clearInterval(t);
  }, []);

  // Auto-scroll log
  useEffect(() => {
    if (logBodyRef.current) logBodyRef.current.scrollTop = logBodyRef.current.scrollHeight;
  }, [logs]);

  // Toast
  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  }, []);

  // ── API: Detect ───────────────────────────────────────────────────────────
  const handleUpload = useCallback(async (file) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImageURL(url);
    setDetections([]);

    setLoading(p => ({ ...p, detect: true }));
    addLog(`Uploading image: ${file.name}`, "cmd");

    try {
      const form = new FormData();
      form.append("file", file);

      const res  = await fetch(`${API}/detect/`, { method: "POST", body: form });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const data = await res.json();

      const dets = data.detections || [];
      setDetections(dets);

      const highs = dets.filter(d => (d.severity || "").toUpperCase() === "HIGH").length;
      addLog(`Detected ${dets.length} object(s) — ${highs} HIGH severity`, highs > 0 ? "err" : "ok");
      if (highs > 0) setSysStatus("warning");
    } catch (err) {
      addLog(`Detection error: ${err.message}`, "err");
      showToast(`Detection failed: ${err.message}`);
    } finally {
      setLoading(p => ({ ...p, detect: false }));
    }
  }, [addLog, showToast]);

  // ── API: Digital Twin ─────────────────────────────────────────────────────
  const getTwinData = useCallback(async () => {
    setLoading(p => ({ ...p, twin: true }));
    addLog("Fetching Digital Twin data...", "cmd");

    try {
      const res  = await fetch(`${API}/twin/`);
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const data = await res.json();
      setTwin(data);

      const isCrit = (data.status || "").toUpperCase() === "CRITICAL";
      setSysStatus(isCrit ? "error" : "active");
      addLog(
        `Twin updated — ${data.status} | Temp: ${data.temperature} | Pressure: ${data.pressure}`,
        isCrit ? "err" : "ok"
      );
    } catch (err) {
      addLog(`Twin error: ${err.message}`, "err");
      showToast(`Digital Twin unavailable: ${err.message}`);
    } finally {
      setLoading(p => ({ ...p, twin: false }));
    }
  }, [addLog, showToast]);

  // ── API: Voice / Command ──────────────────────────────────────────────────
  const sendCommandWithText = useCallback(async (cmd) => {
    if (!cmd.trim()) return;

    setLoading(prev => ({ ...prev, voice: true }));
    addLog?.(`Executing: "${cmd}"`, "cmd");

    try {
      const res = await fetch(`${API}/voice/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ text: cmd })
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();

      console.log("VOICE RESPONSE:", data);

      addLog?.(
        data.message || `Command "${cmd}" acknowledged`,
        "ok"
      );

      // =========================
      // HANDLE ACTIONS
      // =========================
      switch (data.action) {

        // 📸 DETECTION
        case "detect":
          alert("📸 Upload image to run detection");
          break;

        // ⚠️ SAFETY CHECK
        case "safety":
          if (detections.length > 0) {
            const high = detections.filter(d => d.severity === "HIGH");

            if (high.length > 0) {
              alert(`⚠️ ${high.length} critical issue(s) detected`);
              addLog?.(`Safety Alert: ${high.length} HIGH severity`, "err");
            } else {
              alert("✅ System is safe");
              addLog?.("Safety check passed", "ok");
            }
          } else {
            alert("No detections available");
          }
          break;

        // 🚨 SHUTDOWN
        case "shutdown":
          alert("🚨 SYSTEM SHUTDOWN INITIATED");

          setIsShutdown(true);
          setDetections([]);
          setTwin(null);
          setImageURL(null);

          addLog?.("System shutdown executed", "err");
          break;

        // 🧠 DIGITAL TWIN
        case "twin":
          addLog?.("Fetching Digital Twin data...", "cmd");
          await getTwinData?.();
          break;

        default:
          console.warn("Unknown command");
      }

    } catch (err) {
      console.error(err);
      addLog?.(`Command error: ${err.message}`, "err");
      showToast?.(`Command failed: ${err.message}`);
    } finally {
      setLoading(prev => ({ ...prev, voice: false }));
      setText("");
    }
  }, [addLog, detections, getTwinData, showToast]);

  const sendCommand = useCallback(() => {
    sendCommandWithText(text);
  }, [sendCommandWithText, text]);

  // ── Voice recognition ─────────────────────────────────────────────────────
  const startListening = useCallback(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast("Speech recognition not supported in this browser.");
      return;
    }
    const rec = new SpeechRecognition();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    setRecording(true);
    addLog("Microphone active — listening...", "sys");
    rec.start();

    rec.onresult = (e) => {
      const speech = e.results[0][0].transcript;
      setText(speech);
      addLog(`Voice captured: "${speech}"`, "ok");
      setRecording(false);
      sendCommandWithText(speech);
    };
    rec.onerror  = (e) => {
      addLog(`Speech error: ${e.error}`, "err");
      setRecording(false);
      showToast(`Mic error: ${e.error}`);
    };
    rec.onend = () => setRecording(false);
  }, [addLog, showToast, sendCommandWithText]);

  // ── Image load → capture natural + rendered size ──────────────────────────
  const onImgLoad = useCallback((e) => {
    setImageNaturalSize({ w: e.target.naturalWidth, h: e.target.naturalHeight });
    setImageRenderSize({ w: e.target.clientWidth,  h: e.target.clientHeight  });
  }, []);

  // Keep render size updated on resize
  useEffect(() => {
    if (!imageRef.current) return;
    const ro = new ResizeObserver(() => {
      if (imageRef.current) {
        setImageRenderSize({
          w: imageRef.current.clientWidth,
          h: imageRef.current.clientHeight,
        });
      }
    });
    ro.observe(imageRef.current);
    return () => ro.disconnect();
  }, [imageURL]);

  // ── BBox scaling ──────────────────────────────────────────────────────────
  const scaleX = imageRenderSize.w / imageNaturalSize.w || 1;
  const scaleY = imageRenderSize.h / imageNaturalSize.h || 1;

  // ── Status label/class ────────────────────────────────────────────────────
  const statusLabel = sysStatus === "error" ? "CRITICAL ALERT"
    : sysStatus === "warning" ? "SYSTEM WARNING" : "SYSTEM ACTIVE";

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{styles}</style>

      <div className="dash-root">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />

        {/* ── TOP NAV ──────────────────────────────────────────────── */}
        <nav className="topnav">
          <div className="logo-group">
            <div className="logo-icon">I5</div>
            <div className="logo-text">INDUS<span>AI</span></div>
            <div className="logo-sub">INDUSTRY 5.0</div>
          </div>

          <div className="nav-right">
            <div className={`status-badge ${sysStatus}`}>
              <span className="status-dot" />
              {statusLabel}
            </div>
            <div className="live-clock">{clock}</div>
            <div className="avatar">OP</div>
          </div>
        </nav>

        {/* ── MAIN GRID ─────────────────────────────────────────────── */}
        <div className="dash-body">

          {/* ════ LEFT: DETECTION ════ */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <div className="title-icon ti-blue">🎯</div>
                Object Detection
              </div>
              <div style={{ display:"flex", gap:7, alignItems:"center" }}>
                <span className="badge badge-blue">YOLO v8</span>
                <span className={`badge ${detections.length > 0 ? "badge-green" : "badge-muted"}`}>
                  {detections.length} OBJ
                </span>
              </div>
            </div>

            {/* Upload zone */}
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={e => handleUpload(e.target.files[0])}
            />

            <div
              className={`upload-zone ${imageURL ? "has-image" : ""}`}
              onClick={() => !imageURL && fileInput.current.click()}
            >
              {imageURL ? (
                <div className="bbox-container">
                  <img
                    ref={imageRef}
                    src={imageURL}
                    alt="detection preview"
                    onLoad={onImgLoad}
                    style={{ width:"100%", display:"block", borderRadius:12 }}
                  />
                  {/* Bounding box overlays */}
                  <div className="bbox-overlay">
                    {detections.map((d, i) => {
                      const [x, y, w, h] = d.bbox;
                      const sev = severityClass(d.severity);
                      const color = sev === "high" ? "var(--red)" : "var(--amber)";
                      return (
                        <div key={i}>
                          <div
                            className={`bbox-box ${sev}`}
                            style={{
                              left:   x * scaleX,
                              top:    y * scaleY,
                              width:  w * scaleX,
                              height: h * scaleY,
                            }}
                          >
                            <div className="bbox-label" style={{ color }}>
                              {d.label} — {confPct(d.confidence)}%
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="upload-placeholder-icon">📷</div>
                  <div className="upload-placeholder-text">
                    <strong>Click to upload</strong> or drag & drop<br />
                    PNG, JPG, WEBP
                  </div>
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="btn-row">
              <button
                className="btn btn-primary"
                onClick={() => fileInput.current.click()}
                disabled={loading.detect}
              >
                {loading.detect ? <><span className="spinner" />Detecting…</> : "⬆ Upload Image"}
              </button>
              {imageURL && (
                <button
                  className="btn btn-ghost"
                  onClick={() => {
                    setImageURL(null);
                    setDetections([]);
                    fileInput.current.value = "";
                    addLog("Detection cleared", "sys");
                  }}
                >
                  Clear
                </button>
              )}
            </div>

            <hr className="divider" />

            {/* Detection list */}
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
              <div className="section-label">Detections</div>
              {detections.length > 0 && (
                <div style={{ fontFamily:"var(--fm)", fontSize:10, color:"var(--muted)" }}>
                  {ts()}
                </div>
              )}
            </div>

            <div className="det-list">
              {detections.length === 0 ? (
                <div className="det-empty">
                  {loading.detect ? "Running detection…" : "No detections — upload an image to begin"}
                </div>
              ) : detections.map((d, i) => {
                const sev = (d.severity || "").toUpperCase();
                const pct = confPct(d.confidence);
                const color = severityColor(d.severity);
                return (
                  <div key={i} className="det-item" style={{ animationDelay: `${i * 55}ms` }}>
                    <div className="det-dot" style={{ background: color, boxShadow: `0 0 6px ${color}60` }} />
                    <div className="det-label-text">{d.label}</div>
                    <div className="conf-bar-wrap">
                      <div className="conf-bar" style={{ width: `${pct}%`, background: `${color}90` }} />
                    </div>
                    <div className="det-conf">{pct}%</div>
                    <div className={`sev-pill ${sev === "HIGH" ? "sev-high" : "sev-low"}`}>
                      {sev || "LOW"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ════ RIGHT COLUMN ════ */}
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

            {/* ── VOICE CONTROL ── */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <div className="title-icon ti-purple">🎤</div>
                  Voice Control
                </div>
                <span className={`badge ${recording ? "badge-red" : "badge-blue"}`}>
                  {recording ? "LISTENING" : loading.voice ? "PROCESSING" : "READY"}
                </span>
              </div>

              <div className="voice-row">
                <input
                  className="voice-input"
                  placeholder="Type or speak a command..."
                  value={text}
                  onChange={e => setText(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendCommand()}
                />
                <button
                  className={`btn-mic ${recording ? "recording" : ""}`}
                  onClick={startListening}
                  title="Start voice recognition"
                >
                  🎙
                </button>
              </div>

              <button
                className="btn-exec"
                onClick={sendCommand}
                disabled={loading.voice || !text.trim()}
              >
                {loading.voice ? <><span className="spinner" />Processing…</> : "▶ Execute Command"}
              </button>

              {/* Quick commands */}
              <div className="quick-cmds">
                {["show twin", "run diagnostics", "scan zone a", "export report", "alert override"].map(cmd => (
                  <button key={cmd} className="quick-cmd" onClick={() => setText(cmd)}>
                    {cmd}
                  </button>
                ))}
              </div>

              {/* Terminal log */}
              <div className="cmd-log mt-14">
                <div className="cmd-log-header">Terminal Output</div>
                <div className="cmd-log-body" ref={logBodyRef}>
                  {logs.map((l, i) => (
                    <div key={i} style={{ color:"var(--muted)" }}>
                      <span className="log-ts">{l.ts} </span>
                      <span className={`log-${l.type}`}>
                        [{l.type.toUpperCase()}]
                      </span>{" "}
                      {l.msg}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── DIGITAL TWIN ── */}
            <div className="card">
              <div className="card-header">
                <div className="card-title">
                  <div className="title-icon ti-cyan">🏭</div>
                  Digital Twin
                </div>
                <div style={{ display:"flex", gap:7 }}>
                  <span className="badge badge-blue">LIVE</span>
                  {twin && (
                    <span className={`badge ${twin.status === "CRITICAL" ? "badge-red" : "badge-green"}`}>
                      {twin.status}
                    </span>
                  )}
                </div>
              </div>

              {/* Refresh button */}
              <button
                className="btn btn-primary"
                onClick={getTwinData}
                disabled={loading.twin}
                style={{ marginBottom:14 }}
              >
                {loading.twin ? <><span className="spinner" />Fetching…</> : "⟳ Refresh Twin Data"}
              </button>

              {twin ? (
                <>
                  {/* Metric cards */}
                  <div className="twin-grid">
                    <div className="metric-card" style={{ "--accent": "#ff7a50" }}>
                      <div className="metric-ml">🌡 Temperature</div>
                      <div className="metric-val" style={{ color:"#ff7a50" }}>
                        {twin.temperature}
                      </div>
                      <div className="metric-sub" style={{ color:"#ff7a50" }}>
                        {parseFloat(twin.temperature) > 80 ? "▲ Above threshold" : "— Normal range"}
                      </div>
                    </div>

                    <div className="metric-card" style={{ "--accent": "var(--cyan)" }}>
                      <div className="metric-ml">⚡ Pressure</div>
                      <div className="metric-val" style={{ color:"var(--cyan)" }}>
                        {twin.pressure}
                      </div>
                      <div className="metric-sub" style={{ color:"var(--cyan)" }}>
                        {parseFloat(twin.pressure) > 9 ? "▲ High pressure" : "— Stable"}
                      </div>
                    </div>
                  </div>

                  {/* Status + Alert */}
                  <div className={`status-card ${twin.status === "CRITICAL" ? "critical" : "normal"}`}>
                    <div className="status-row">
                      <div className="status-lbl">Machine Status</div>
                      <div className={`status-val ${twin.status === "CRITICAL" ? "critical" : "normal"}`}>
                        <span
                          className={`pulse-ring ${twin.status === "CRITICAL" ? "critical" : ""}`}
                          style={{ color: twin.status === "CRITICAL" ? "var(--red)" : "var(--green)" }}
                        />
                        {twin.status}
                      </div>
                    </div>

                    {twin.alert && (
                      <div className={`alert-msg ${twin.status === "CRITICAL" ? "critical" : "normal"}`}>
                        {twin.status === "CRITICAL" ? "⚠ " : "✓ "}
                        {twin.alert}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div style={{
                  padding:"28px 0", textAlign:"center",
                  fontFamily:"var(--fm)", fontSize:11, color:"var(--muted)", opacity:0.5
                }}>
                  {loading.twin ? "Loading twin data…" : 'No data — click "Refresh Twin Data" or say "show twin"'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── STAT BAR ─────────────────────────────────────────────── */}
        <div className="stat-bar">
          <div className="stat-item">
            <div>
              <div className="stat-lbl">Defects Detected</div>
              <div className="stat-v" style={{ color:"var(--red)" }}>
                {detections.filter(d => d.severity?.toUpperCase() === "HIGH").length}
              </div>
            </div>
          </div>
          <div className="stat-item">
            <div>
              <div className="stat-lbl">Total Objects</div>
              <div className="stat-v" style={{ color:"var(--blue)" }}>
                {detections.length}
              </div>
            </div>
          </div>
          <div className="stat-item">
            <div>
              <div className="stat-lbl">Avg Confidence</div>
              <div className="stat-v" style={{ color:"var(--green)" }}>
                {detections.length > 0
                  ? `${Math.round(detections.reduce((a,d) => a + confPct(d.confidence), 0) / detections.length)}%`
                  : "—"}
              </div>
            </div>
          </div>
          <div className="stat-item">
            <div>
              <div className="stat-lbl">System Status</div>
              <div className="stat-v" style={{ color: sysStatus === "error" ? "var(--red)" : sysStatus === "warning" ? "var(--amber)" : "var(--green)" }}>
                {sysStatus.toUpperCase()}
              </div>
            </div>
          </div>
          <div className="stat-item">
            <div>
              <div className="stat-lbl">Backend</div>
              <div style={{ fontFamily:"var(--fm)", fontSize:12, color:"var(--blue)" }}>
                {API}
              </div>
            </div>
          </div>
        </div>

        {/* ── TOAST ────────────────────────────────────────────────── */}
        {toast && (
          <div className="toast">⚠ {toast}</div>
        )}
      </div>
    </>
  );
}
