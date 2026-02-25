import { useState, useEffect, useCallback } from "react";

// ── Mock Data ──────────────────────────────────────────────────────────────
const MOCK_COMPANIES = [
  { id: "1", name: "NeuralStack AI", stage: "Seed", sector: "AI/ML", location: "San Francisco, CA", founded: 2023, employees: "11-50", revenue: "$500K ARR", raise: "$3M", website: "neuralstack.ai", description: "Builds foundation models for enterprise knowledge graphs.", score: 92, signals: ["Hiring ML engineers", "New blog post: Jan 2026", "GitHub activity high"], tags: ["AI", "B2B", "Enterprise"] },
  { id: "2", name: "Carbonlace", stage: "Series A", sector: "Climate Tech", location: "London, UK", founded: 2021, employees: "51-200", revenue: "$4M ARR", raise: "$18M", website: "carbonlace.io", description: "Carbon capture marketplace connecting buyers and verifiers.", score: 87, signals: ["Raised Series A Q4 2025", "Careers page active", "Press coverage: TechCrunch"], tags: ["Climate", "Marketplace", "ESG"] },
  { id: "3", name: "Quanta Health", stage: "Pre-Seed", sector: "HealthTech", location: "Boston, MA", founded: 2024, employees: "1-10", revenue: "Pre-revenue", raise: "$1.2M", website: "quantahealth.co", description: "AI diagnostic assistant for rural clinics.", score: 78, signals: ["Founder ex-Google Health", "Patent filed Q1 2026"], tags: ["Health", "AI", "Rural"] },
  { id: "4", name: "Finterra", stage: "Series B", sector: "FinTech", location: "New York, NY", founded: 2020, employees: "201-500", revenue: "$12M ARR", raise: "$45M", website: "finterra.com", description: "Embedded finance infrastructure for SMBs in emerging markets.", score: 95, signals: ["Series B closed Jan 2026", "Expansion to SEA", "New CTO hire"], tags: ["FinTech", "Embedded Finance", "Emerging Markets"] },
  { id: "5", name: "Synthwave Labs", stage: "Seed", sector: "Developer Tools", location: "Austin, TX", founded: 2022, employees: "11-50", revenue: "$800K ARR", raise: "$5M", website: "synthwavelabs.dev", description: "Code generation IDE plugin with context-aware AI completions.", score: 83, signals: ["ProductHunt #1 Feb 2026", "OSS repo 2k stars", "Changelog updated weekly"], tags: ["DevTools", "AI", "OSS"] },
  { id: "6", name: "Roamly", stage: "Series A", sector: "Travel Tech", location: "Miami, FL", founded: 2021, employees: "51-200", revenue: "$6M ARR", raise: "$22M", website: "roamly.app", description: "AI-powered itinerary and booking platform for digital nomads.", score: 74, signals: ["New partnership: Airbnb", "Mobile app v3 launched"], tags: ["Travel", "AI", "Consumer"] },
  { id: "7", name: "Dendrite Bio", stage: "Pre-Seed", sector: "BioTech", location: "Cambridge, MA", founded: 2024, employees: "1-10", revenue: "Pre-revenue", raise: "$900K", website: "dendritebio.com", description: "Protein folding simulation for rare disease drug discovery.", score: 81, signals: ["NIH grant awarded", "2 PhDs on founding team"], tags: ["Bio", "Deep Tech", "Drug Discovery"] },
  { id: "8", name: "Stackform", stage: "Seed", sector: "SaaS", location: "Toronto, CA", founded: 2023, employees: "11-50", revenue: "$1.1M ARR", raise: "$4M", website: "stackform.io", description: "No-code internal tool builder with native database connectors.", score: 89, signals: ["YC W24 alum", "Featured in Hacker News", "Hiring SDR"], tags: ["SaaS", "No-Code", "B2B"] },
];

const STAGES = ["All", "Pre-Seed", "Seed", "Series A", "Series B"];
const SECTORS = ["All", "AI/ML", "Climate Tech", "HealthTech", "FinTech", "Developer Tools", "Travel Tech", "BioTech", "SaaS"];

// ── Helpers ───────────────────────────────────────────────────────────────
const scoreColor = (s) => s >= 90 ? "#00f5a0" : s >= 80 ? "#00c4ff" : s >= 70 ? "#f5a623" : "#ff5e5e";
const stageColor = { "Pre-Seed": "#8b5cf6", "Seed": "#3b82f6", "Series A": "#10b981", "Series B": "#f59e0b" };

// ── Icons (inline SVG) ────────────────────────────────────────────────────
const Icon = ({ name, size = 16 }) => {
  const icons = {
    search: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>,
    building: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>,
    list: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
    bookmark: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>,
    zap: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
    arrowLeft: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>,
    plus: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    download: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
    x: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 18 4 13"/></svg>,
    globe: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>,
    note: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
    signal: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
    chevronDown: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="6 9 12 15 18 9"/></svg>,
    chevronUp: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="18 15 12 9 6 15"/></svg>,
    filter: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>,
  };
  return icons[name] || null;
};

// ── CSS ───────────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,400&family=Syne:wght@400;600;700;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #080c10;
    --surface: #0e1318;
    --surface2: #141b22;
    --border: #1e2830;
    --border2: #263040;
    --text: #e8edf2;
    --text2: #7a8fa3;
    --text3: #4a5e72;
    --accent: #00f5a0;
    --accent2: #00c4ff;
    --danger: #ff5e5e;
    --radius: 10px;
    --font-display: 'Syne', sans-serif;
    --font-mono: 'DM Mono', monospace;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font-mono); overflow: hidden; }

  .app { display: flex; height: 100vh; width: 100vw; }

  /* Sidebar */
  .sidebar {
    width: 220px; min-width: 220px; background: var(--surface);
    border-right: 1px solid var(--border); display: flex; flex-direction: column;
    padding: 0; overflow: hidden;
  }
  .sidebar-logo {
    padding: 24px 20px 20px; border-bottom: 1px solid var(--border);
    font-family: var(--font-display); font-weight: 800; font-size: 18px;
    letter-spacing: -0.5px; color: var(--accent);
    display: flex; align-items: center; gap: 8px;
  }
  .sidebar-logo span { color: var(--text2); font-weight: 400; font-size: 11px; display: block; margin-top: 2px; font-family: var(--font-mono); }
  .sidebar-nav { flex: 1; padding: 16px 12px; display: flex; flex-direction: column; gap: 4px; }
  .nav-item {
    display: flex; align-items: center; gap: 10px; padding: 10px 12px;
    border-radius: 8px; cursor: pointer; font-size: 13px; color: var(--text2);
    transition: all 0.15s; border: 1px solid transparent; font-family: var(--font-mono);
    letter-spacing: 0.02em;
  }
  .nav-item:hover { background: var(--surface2); color: var(--text); }
  .nav-item.active { background: rgba(0,245,160,0.08); color: var(--accent); border-color: rgba(0,245,160,0.15); }
  .sidebar-footer { padding: 16px 20px; border-top: 1px solid var(--border); font-size: 11px; color: var(--text3); }

  /* Main */
  .main { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

  /* Topbar */
  .topbar {
    height: 60px; border-bottom: 1px solid var(--border); display: flex;
    align-items: center; padding: 0 24px; gap: 16px; background: var(--surface);
  }
  .search-box {
    flex: 1; max-width: 480px; display: flex; align-items: center; gap: 10px;
    background: var(--bg); border: 1px solid var(--border2); border-radius: 8px;
    padding: 0 14px; height: 38px;
  }
  .search-box input {
    background: none; border: none; outline: none; color: var(--text);
    font-family: var(--font-mono); font-size: 13px; flex: 1;
  }
  .search-box input::placeholder { color: var(--text3); }
  .topbar-right { margin-left: auto; display: flex; align-items: center; gap: 12px; }
  .badge {
    background: rgba(0,245,160,0.1); color: var(--accent); border: 1px solid rgba(0,245,160,0.2);
    border-radius: 20px; padding: 3px 10px; font-size: 11px; font-family: var(--font-mono);
  }

  /* Content */
  .content { flex: 1; overflow-y: auto; padding: 28px; }

  /* Page title */
  .page-title { font-family: var(--font-display); font-size: 26px; font-weight: 700; margin-bottom: 6px; }
  .page-sub { color: var(--text2); font-size: 12px; margin-bottom: 24px; }

  /* Filters */
  .filters { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 20px; align-items: center; }
  .filter-btn {
    padding: 6px 14px; border-radius: 20px; border: 1px solid var(--border2);
    background: var(--surface); color: var(--text2); font-size: 12px; cursor: pointer;
    font-family: var(--font-mono); transition: all 0.15s;
  }
  .filter-btn:hover, .filter-btn.active { border-color: var(--accent); color: var(--accent); background: rgba(0,245,160,0.06); }
  .filter-label { color: var(--text3); font-size: 11px; display: flex; align-items: center; gap: 6px; }

  /* Table */
  .table-wrap { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); overflow: hidden; }
  .table { width: 100%; border-collapse: collapse; }
  .table th {
    padding: 12px 16px; text-align: left; font-size: 10px; color: var(--text3);
    border-bottom: 1px solid var(--border); font-family: var(--font-mono);
    text-transform: uppercase; letter-spacing: 0.08em; cursor: pointer; user-select: none;
    white-space: nowrap;
  }
  .table th:hover { color: var(--text2); }
  .table td { padding: 14px 16px; border-bottom: 1px solid var(--border); font-size: 13px; vertical-align: middle; }
  .table tr:last-child td { border-bottom: none; }
  .table tr:hover td { background: var(--surface2); }
  .table tr { cursor: pointer; transition: background 0.1s; }

  .company-name { font-family: var(--font-display); font-weight: 600; font-size: 14px; color: var(--text); }
  .company-desc { font-size: 11px; color: var(--text2); margin-top: 2px; max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  .score-pill {
    display: inline-flex; align-items: center; justify-content: center;
    width: 40px; height: 24px; border-radius: 6px; font-size: 12px; font-weight: 500;
    font-family: var(--font-mono);
  }
  .stage-tag {
    display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px;
    font-family: var(--font-mono); border: 1px solid;
  }
  .tag { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 10px; background: var(--surface2); color: var(--text2); margin: 2px; border: 1px solid var(--border); }

  /* Pagination */
  .pagination { display: flex; align-items: center; gap: 8px; margin-top: 16px; justify-content: flex-end; font-size: 12px; color: var(--text2); }
  .page-btn { padding: 4px 12px; border-radius: 6px; border: 1px solid var(--border2); background: var(--surface); color: var(--text2); cursor: pointer; font-family: var(--font-mono); font-size: 12px; }
  .page-btn:hover { border-color: var(--accent); color: var(--accent); }
  .page-btn.active { background: rgba(0,245,160,0.1); border-color: var(--accent); color: var(--accent); }

  /* Profile */
  .profile-header { display: flex; align-items: flex-start; gap: 20px; margin-bottom: 28px; }
  .profile-avatar {
    width: 56px; height: 56px; border-radius: 12px; background: var(--surface2);
    border: 1px solid var(--border2); display: flex; align-items: center; justify-content: center;
    font-family: var(--font-display); font-weight: 800; font-size: 22px; color: var(--accent);
    flex-shrink: 0;
  }
  .profile-name { font-family: var(--font-display); font-size: 28px; font-weight: 800; }
  .profile-meta { display: flex; gap: 16px; margin-top: 8px; flex-wrap: wrap; }
  .profile-meta-item { font-size: 12px; color: var(--text2); display: flex; align-items: center; gap: 5px; }

  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; }
  .card-title { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--text3); margin-bottom: 14px; display: flex; align-items: center; gap: 7px; }

  .stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .stat-item { }
  .stat-label { font-size: 10px; color: var(--text3); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 4px; }
  .stat-value { font-size: 16px; font-family: var(--font-display); font-weight: 600; }

  .signal-item { display: flex; align-items: flex-start; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--border); }
  .signal-item:last-child { border-bottom: none; }
  .signal-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); margin-top: 4px; flex-shrink: 0; }

  .score-ring { position: relative; display: flex; align-items: center; justify-content: center; }
  .score-big { font-family: var(--font-display); font-size: 42px; font-weight: 800; }

  .notes-area { width: 100%; background: var(--bg); border: 1px solid var(--border2); border-radius: 8px; padding: 12px; color: var(--text); font-family: var(--font-mono); font-size: 13px; resize: vertical; min-height: 100px; outline: none; }
  .notes-area:focus { border-color: var(--accent); }

  /* Enrich */
  .enrich-btn {
    display: flex; align-items: center; gap: 8px; padding: 10px 20px;
    background: rgba(0,245,160,0.1); border: 1px solid rgba(0,245,160,0.3);
    border-radius: 8px; color: var(--accent); cursor: pointer; font-size: 13px;
    font-family: var(--font-mono); transition: all 0.2s; margin-left: auto;
  }
  .enrich-btn:hover { background: rgba(0,245,160,0.18); }
  .enrich-btn:disabled { opacity: 0.5; cursor: not-allowed; }

  .enrich-card { background: rgba(0,196,255,0.04); border: 1px solid rgba(0,196,255,0.2); border-radius: var(--radius); padding: 20px; margin-top: 16px; }
  .enrich-title { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--accent2); margin-bottom: 14px; display: flex; align-items: center; gap: 7px; }
  .enrich-section { margin-bottom: 16px; }
  .enrich-section-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text3); margin-bottom: 8px; }
  .kw-chip { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 11px; background: rgba(0,196,255,0.08); border: 1px solid rgba(0,196,255,0.2); color: var(--accent2); margin: 3px; }
  .source-item { font-size: 11px; color: var(--text2); padding: 6px 0; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; }
  .source-item:last-child { border-bottom: none; }

  /* Lists */
  .list-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 20px; margin-bottom: 12px; }
  .list-card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
  .list-card-name { font-family: var(--font-display); font-weight: 700; font-size: 16px; }
  .list-actions { display: flex; gap: 8px; }

  .action-btn {
    display: flex; align-items: center; gap: 6px; padding: 7px 14px;
    border-radius: 7px; border: 1px solid var(--border2); background: var(--surface2);
    color: var(--text2); cursor: pointer; font-size: 12px; font-family: var(--font-mono);
    transition: all 0.15s;
  }
  .action-btn:hover { border-color: var(--text2); color: var(--text); }
  .action-btn.primary { border-color: rgba(0,245,160,0.3); color: var(--accent); background: rgba(0,245,160,0.06); }
  .action-btn.primary:hover { background: rgba(0,245,160,0.12); }
  .action-btn.danger { border-color: rgba(255,94,94,0.3); color: var(--danger); }

  /* Saved */
  .saved-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 16px 20px; margin-bottom: 10px; display: flex; align-items: center; gap: 16px; }
  .saved-query { font-family: var(--font-display); font-weight: 600; }
  .saved-meta { font-size: 11px; color: var(--text2); margin-top: 3px; }

  /* Loading */
  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
  .loading { animation: pulse 1.2s infinite; }
  @keyframes spin { to{transform:rotate(360deg)} }
  .spin { animation: spin 0.8s linear infinite; display: inline-block; }

  /* Toast */
  .toast {
    position: fixed; bottom: 24px; right: 24px; background: var(--surface2);
    border: 1px solid var(--accent); border-radius: 10px; padding: 12px 20px;
    font-size: 13px; color: var(--accent); z-index: 9999;
    animation: slideUp 0.2s ease;
  }
  @keyframes slideUp { from{transform:translateY(12px);opacity:0} to{transform:translateY(0);opacity:1} }

  /* Modal */
  .modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; z-index: 1000; }
  .modal { background: var(--surface2); border: 1px solid var(--border2); border-radius: 12px; padding: 28px; min-width: 360px; max-width: 480px; width: 90%; }
  .modal-title { font-family: var(--font-display); font-size: 20px; font-weight: 700; margin-bottom: 20px; }
  .modal-input { width: 100%; background: var(--bg); border: 1px solid var(--border2); border-radius: 8px; padding: 10px 14px; color: var(--text); font-family: var(--font-mono); font-size: 13px; outline: none; margin-bottom: 16px; }
  .modal-input:focus { border-color: var(--accent); }
  .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px; }

  .empty { text-align: center; padding: 60px 20px; color: var(--text3); }
  .empty-icon { font-size: 40px; margin-bottom: 12px; }

  ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 3px; }
`;

// ── Mock Enrich ───────────────────────────────────────────────────────────
const mockEnrich = async (company) => {
  await new Promise(r => setTimeout(r, 2200));
  return {
    summary: `${company.name} is a ${company.stage}-stage ${company.sector} company building ${company.description.toLowerCase()}`,
    whatTheyDo: [
      `Core product: ${company.description}`,
      `Primary market: ${company.location} and expanding globally`,
      `Business model: B2B SaaS with annual contracts`,
      `Key differentiator: AI-first architecture with proprietary data layer`,
      `Current traction: ${company.revenue}`,
    ],
    keywords: company.tags.concat(["venture-backed", "founder-led", "high-growth", company.stage.toLowerCase(), company.sector.toLowerCase().replace(" ", "-")]),
    signals: [
      { label: "Careers page active", detail: "3 open roles detected on website", type: "hiring" },
      { label: "Recent blog activity", detail: "Post published within last 30 days", type: "content" },
      { label: "Strong technical footprint", detail: "GitHub + documentation site found", type: "tech" },
    ],
    sources: [
      { url: `https://${company.website}`, scraped: new Date().toISOString() },
      { url: `https://${company.website}/about`, scraped: new Date().toISOString() },
      { url: `https://${company.website}/blog`, scraped: new Date().toISOString() },
    ],
  };
};

// ── Components ────────────────────────────────────────────────────────────
const Toast = ({ msg }) => <div className="toast">{msg}</div>;

const Modal = ({ title, onClose, children }) => (
  <div className="modal-bg" onClick={onClose}>
    <div className="modal" onClick={e => e.stopPropagation()}>
      <div className="modal-title">{title}</div>
      {children}
    </div>
  </div>
);

// ── Page: Companies ───────────────────────────────────────────────────────
const CompaniesPage = ({ onSelect, saved, onToggleSave }) => {
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState("All");
  const [sector, setSector] = useState("All");
  const [sortKey, setSortKey] = useState("score");
  const [sortDir, setSortDir] = useState(-1);
  const [page, setPage] = useState(1);
  const PER_PAGE = 5;

  const filtered = MOCK_COMPANIES.filter(c => {
    const q = search.toLowerCase();
    return (
      (c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.sector.toLowerCase().includes(q)) &&
      (stage === "All" || c.stage === stage) &&
      (sector === "All" || c.sector === sector)
    );
  }).sort((a, b) => sortDir * (a[sortKey] > b[sortKey] ? 1 : -1));

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const visible = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleSort = (key) => { setSortKey(key); setSortDir(sortKey === key ? -sortDir : -1); };

  return (
    <div className="content">
      <div className="page-title">Companies</div>
      <div className="page-sub">{MOCK_COMPANIES.length} companies in database · filtered to {filtered.length}</div>

      <div className="filters">
        <div className="filter-label"><Icon name="filter" size={13} /> Stage:</div>
        {STAGES.map(s => <button key={s} className={`filter-btn ${stage === s ? "active" : ""}`} onClick={() => { setStage(s); setPage(1); }}>{s}</button>)}
        <div style={{width:1, height:20, background:"var(--border)", margin:"0 6px"}}/>
        <div className="filter-label">Sector:</div>
        {SECTORS.slice(0,5).map(s => <button key={s} className={`filter-btn ${sector === s ? "active" : ""}`} onClick={() => { setSector(s); setPage(1); }}>{s}</button>)}
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th onClick={() => handleSort("name")}>Company {sortKey === "name" ? (sortDir > 0 ? "↑" : "↓") : ""}</th>
              <th onClick={() => handleSort("stage")}>Stage</th>
              <th onClick={() => handleSort("sector")}>Sector</th>
              <th onClick={() => handleSort("founded")}>Founded</th>
              <th onClick={() => handleSort("revenue")}>Revenue</th>
              <th onClick={() => handleSort("score")}>Score {sortKey === "score" ? (sortDir > 0 ? "↑" : "↓") : ""}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {visible.map(c => (
              <tr key={c.id} onClick={() => onSelect(c)}>
                <td>
                  <div className="company-name">{c.name}</div>
                  <div className="company-desc">{c.description}</div>
                </td>
                <td><span className="stage-tag" style={{borderColor: stageColor[c.stage]+"44", color: stageColor[c.stage]}}>{c.stage}</span></td>
                <td style={{color:"var(--text2)", fontSize:12}}>{c.sector}</td>
                <td style={{color:"var(--text2)", fontSize:12}}>{c.founded}</td>
                <td style={{color:"var(--text2)", fontSize:12}}>{c.revenue}</td>
                <td><span className="score-pill" style={{background: scoreColor(c.score)+"18", color: scoreColor(c.score)}}>{c.score}</span></td>
                <td onClick={e => { e.stopPropagation(); onToggleSave(c); }}>
                  <span style={{color: saved.find(s=>s.id===c.id) ? "var(--accent)" : "var(--text3)"}}><Icon name="bookmark" size={15}/></span>
                </td>
              </tr>
            ))}
            {visible.length === 0 && <tr><td colSpan={7} style={{textAlign:"center",padding:40,color:"var(--text3)"}}>No companies found</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <span>{filtered.length} results</span>
        {Array.from({length: pages}, (_, i) => (
          <button key={i} className={`page-btn ${page===i+1?"active":""}`} onClick={() => setPage(i+1)}>{i+1}</button>
        ))}
      </div>
    </div>
  );
};

// ── Page: Profile ─────────────────────────────────────────────────────────
const ProfilePage = ({ company, onBack, lists, onAddToList, savedSearches }) => {
  const [note, setNote] = useState("");
  const [enrichData, setEnrichData] = useState(null);
  const [enriching, setEnriching] = useState(false);
  const [showListPicker, setShowListPicker] = useState(false);
  const [savedNote, setSavedNote] = useState(false);

  const handleEnrich = async () => {
    setEnriching(true);
    const data = await mockEnrich(company);
    setEnrichData(data);
    setEnriching(false);
  };

  return (
    <div className="content">
      <button className="action-btn" style={{marginBottom:20}} onClick={onBack}><Icon name="arrowLeft" size={14}/> Back</button>

      <div className="profile-header">
        <div className="profile-avatar">{company.name[0]}</div>
        <div style={{flex:1}}>
          <div className="profile-name">{company.name}</div>
          <div className="profile-meta">
            <span className="profile-meta-item"><Icon name="globe" size={12}/>{company.website}</span>
            <span className="profile-meta-item">📍 {company.location}</span>
            <span className="profile-meta-item">👥 {company.employees} employees</span>
            <span className="profile-meta-item">💰 Raising {company.raise}</span>
          </div>
        </div>
        <div style={{display:"flex",gap:10}}>
          <button className="action-btn primary" onClick={() => setShowListPicker(true)}><Icon name="plus" size={13}/> Add to List</button>
          <button className="enrich-btn" onClick={handleEnrich} disabled={enriching}>
            {enriching ? <span className="spin">⟳</span> : <Icon name="zap" size={14}/>}
            {enriching ? "Enriching..." : "Enrich"}
          </button>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title"><Icon name="building" size={13}/> Overview</div>
          <p style={{fontSize:13,color:"var(--text2)",lineHeight:1.7,marginBottom:16}}>{company.description}</p>
          <div className="stat-grid">
            <div className="stat-item"><div className="stat-label">Stage</div><div className="stat-value" style={{fontSize:14}}><span className="stage-tag" style={{borderColor: stageColor[company.stage]+"44", color: stageColor[company.stage]}}>{company.stage}</span></div></div>
            <div className="stat-item"><div className="stat-label">Founded</div><div className="stat-value">{company.founded}</div></div>
            <div className="stat-item"><div className="stat-label">Revenue</div><div className="stat-value" style={{fontSize:13}}>{company.revenue}</div></div>
            <div className="stat-item"><div className="stat-label">Raising</div><div className="stat-value" style={{fontSize:13}}>{company.raise}</div></div>
          </div>
          <div style={{marginTop:14}}>{company.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
        </div>

        <div className="card">
          <div className="card-title" style={{justifyContent:"space-between"}}>
            <span><Icon name="signal" size={13}/> Match Score</span>
            <span style={{color:scoreColor(company.score),fontSize:11}}>Thesis aligned</span>
          </div>
          <div style={{textAlign:"center",padding:"16px 0"}}>
            <div className="score-big" style={{color: scoreColor(company.score)}}>{company.score}</div>
            <div style={{fontSize:11,color:"var(--text3)",marginTop:4}}>out of 100</div>
          </div>
          <div style={{background:"var(--bg)",borderRadius:8,padding:12}}>
            <div style={{height:6,background:"var(--border2)",borderRadius:3,overflow:"hidden"}}>
              <div style={{height:"100%",width:`${company.score}%`,background:`linear-gradient(90deg, ${scoreColor(company.score)}, ${scoreColor(company.score)}88)`,borderRadius:3,transition:"width 0.6s"}}/>
            </div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title"><Icon name="signal" size={13}/> Signals</div>
          {company.signals.map((s, i) => (
            <div key={i} className="signal-item">
              <div className="signal-dot"/>
              <span style={{fontSize:13,color:"var(--text2)"}}>{s}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-title"><Icon name="note" size={13}/> Notes</div>
          <textarea className="notes-area" placeholder="Add your notes about this company..." value={note} onChange={e => setNote(e.target.value)}/>
          <button className="action-btn primary" style={{marginTop:10,width:"100%",justifyContent:"center"}} onClick={() => setSavedNote(true)}>
            {savedNote ? <><Icon name="check" size={13}/> Saved</> : "Save Note"}
          </button>
        </div>
      </div>

      {enriching && (
        <div className="enrich-card loading">
          <div className="enrich-title">⟳ Fetching live data from {company.website}...</div>
          <div style={{fontSize:12,color:"var(--text3)"}}>Scraping public pages · Extracting signals · Running AI analysis</div>
        </div>
      )}

      {enrichData && (
        <div className="enrich-card">
          <div className="enrich-title"><Icon name="zap" size={13}/> Live Enrichment · {new Date().toLocaleString()}</div>
          <div className="enrich-section">
            <div className="enrich-section-label">Summary</div>
            <p style={{fontSize:13,color:"var(--text2)",lineHeight:1.7}}>{enrichData.summary}</p>
          </div>
          <div className="enrich-section">
            <div className="enrich-section-label">What They Do</div>
            {enrichData.whatTheyDo.map((b,i) => (
              <div key={i} style={{display:"flex",gap:10,fontSize:13,color:"var(--text2)",padding:"5px 0"}}>
                <span style={{color:"var(--accent2)"}}>→</span>{b}
              </div>
            ))}
          </div>
          <div className="enrich-section">
            <div className="enrich-section-label">Keywords</div>
            {enrichData.keywords.map(k => <span key={k} className="kw-chip">{k}</span>)}
          </div>
          <div className="enrich-section">
            <div className="enrich-section-label">Derived Signals</div>
            {enrichData.signals.map((s,i) => (
              <div key={i} style={{display:"flex",gap:10,fontSize:13,padding:"6px 0",borderBottom:"1px solid var(--border)"}}>
                <span style={{color:"var(--accent)"}}>✓</span>
                <div><div style={{color:"var(--text)"}}>{s.label}</div><div style={{color:"var(--text3)",fontSize:11,marginTop:2}}>{s.detail}</div></div>
              </div>
            ))}
          </div>
          <div className="enrich-section" style={{marginBottom:0}}>
            <div className="enrich-section-label">Sources Scraped</div>
            {enrichData.sources.map((s,i) => (
              <div key={i} className="source-item">
                <span style={{color:"var(--accent2)"}}>{s.url}</span>
                <span>{new Date(s.scraped).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {showListPicker && (
        <Modal title="Add to List" onClose={() => setShowListPicker(false)}>
          {lists.length === 0 && <div style={{color:"var(--text3)",fontSize:13,marginBottom:16}}>No lists yet. Create one in the Lists tab.</div>}
          {lists.map(l => (
            <div key={l.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:"1px solid var(--border)"}}>
              <div>
                <div style={{fontFamily:"var(--font-display)",fontWeight:600}}>{l.name}</div>
                <div style={{fontSize:11,color:"var(--text3)"}}>{l.companies.length} companies</div>
              </div>
              <button className="action-btn primary" onClick={() => { onAddToList(l.id, company); setShowListPicker(false); }}>
                {l.companies.find(c=>c.id===company.id) ? <><Icon name="check" size={12}/> Added</> : <><Icon name="plus" size={12}/> Add</>}
              </button>
            </div>
          ))}
          <div className="modal-actions"><button className="action-btn" onClick={() => setShowListPicker(false)}>Close</button></div>
        </Modal>
      )}
    </div>
  );
};

// ── Page: Lists ───────────────────────────────────────────────────────────
const ListsPage = ({ lists, onCreateList, onDeleteList, onRemoveFromList, onSelectCompany }) => {
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState("");

  const exportList = (list, format) => {
    const data = format === "csv"
      ? ["name,stage,sector,score,revenue,website", ...list.companies.map(c => `${c.name},${c.stage},${c.sector},${c.score},${c.revenue},${c.website}`)].join("\n")
      : JSON.stringify(list.companies, null, 2);
    const blob = new Blob([data], {type: format === "csv" ? "text/csv" : "application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${list.name}.${format}`; a.click();
  };

  return (
    <div className="content">
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:24}}>
        <div>
          <div className="page-title">Lists</div>
          <div className="page-sub">{lists.length} lists · {lists.reduce((a,l)=>a+l.companies.length,0)} companies tracked</div>
        </div>
        <button className="action-btn primary" onClick={() => setShowModal(true)}><Icon name="plus" size={13}/> New List</button>
      </div>

      {lists.length === 0 && (
        <div className="empty"><div className="empty-icon">📋</div><div>No lists yet. Create your first list to organize companies.</div></div>
      )}

      {lists.map(list => (
        <div key={list.id} className="list-card">
          <div className="list-card-header">
            <div>
              <div className="list-card-name">{list.name}</div>
              <div style={{fontSize:11,color:"var(--text3)",marginTop:4}}>{list.companies.length} companies · Created {new Date(list.created).toLocaleDateString()}</div>
            </div>
            <div className="list-actions">
              <button className="action-btn" onClick={() => exportList(list,"csv")}><Icon name="download" size={13}/> CSV</button>
              <button className="action-btn" onClick={() => exportList(list,"json")}><Icon name="download" size={13}/> JSON</button>
              <button className="action-btn danger" onClick={() => onDeleteList(list.id)}><Icon name="trash" size={13}/></button>
            </div>
          </div>
          {list.companies.length === 0 && <div style={{fontSize:12,color:"var(--text3)"}}>No companies yet. Add from company profiles.</div>}
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
            {list.companies.map(c => (
              <div key={c.id} style={{display:"flex",alignItems:"center",gap:6,background:"var(--surface2)",border:"1px solid var(--border2)",borderRadius:8,padding:"6px 12px",cursor:"pointer"}} onClick={() => onSelectCompany(c)}>
                <span style={{fontFamily:"var(--font-display)",fontSize:13,fontWeight:600}}>{c.name}</span>
                <span style={{fontSize:10,color:"var(--text3)"}}>{c.stage}</span>
                <button onClick={e=>{e.stopPropagation();onRemoveFromList(list.id,c.id);}} style={{background:"none",border:"none",color:"var(--text3)",cursor:"pointer",marginLeft:4,display:"flex"}}><Icon name="x" size={12}/></button>
              </div>
            ))}
          </div>
        </div>
      ))}

      {showModal && (
        <Modal title="Create List" onClose={() => setShowModal(false)}>
          <input className="modal-input" placeholder="List name..." value={name} onChange={e=>setName(e.target.value)} autoFocus/>
          <div className="modal-actions">
            <button className="action-btn" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="action-btn primary" onClick={() => { if(name.trim()){onCreateList(name.trim());setName("");setShowModal(false);} }}>Create</button>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ── Page: Saved Searches ──────────────────────────────────────────────────
const SavedPage = ({ savedSearches, onDelete, onRun }) => (
  <div className="content">
    <div className="page-title">Saved Searches</div>
    <div className="page-sub">{savedSearches.length} saved searches</div>

    {savedSearches.length === 0 && (
      <div className="empty"><div className="empty-icon">🔍</div><div>No saved searches yet. Save a search from the Companies page.</div></div>
    )}

    {savedSearches.map(s => (
      <div key={s.id} className="saved-card">
        <div style={{flex:1}}>
          <div className="saved-query">"{s.query}"</div>
          <div className="saved-meta">Stage: {s.stage} · Sector: {s.sector} · Saved {new Date(s.created).toLocaleDateString()}</div>
        </div>
        <button className="action-btn primary" onClick={() => onRun(s)}>Re-run</button>
        <button className="action-btn danger" onClick={() => onDelete(s.id)}><Icon name="trash" size={13}/></button>
      </div>
    ))}
  </div>
);

// ── App ───────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("companies");
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [globalSearch, setGlobalSearch] = useState("");
  const [toast, setToast] = useState(null);

  const [lists, setLists] = useState(() => {
    try { return JSON.parse(localStorage.getItem("vc_lists") || "[]"); } catch { return []; }
  });
  const [savedSearches, setSavedSearches] = useState(() => {
    try { return JSON.parse(localStorage.getItem("vc_saved") || "[]"); } catch { return []; }
  });
  const [savedCompanies, setSavedCompanies] = useState(() => {
    try { return JSON.parse(localStorage.getItem("vc_bookmarks") || "[]"); } catch { return []; }
  });

  useEffect(() => { localStorage.setItem("vc_lists", JSON.stringify(lists)); }, [lists]);
  useEffect(() => { localStorage.setItem("vc_saved", JSON.stringify(savedSearches)); }, [savedSearches]);
  useEffect(() => { localStorage.setItem("vc_bookmarks", JSON.stringify(savedCompanies)); }, [savedCompanies]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const handleToggleSave = (company) => {
    setSavedCompanies(prev => prev.find(c=>c.id===company.id) ? prev.filter(c=>c.id!==company.id) : [...prev, company]);
    showToast(savedCompanies.find(c=>c.id===company.id) ? "Removed from saved" : "Company saved!");
  };

  const handleCreateList = (name) => {
    setLists(prev => [...prev, { id: Date.now().toString(), name, companies: [], created: new Date().toISOString() }]);
    showToast(`List "${name}" created`);
  };
  const handleDeleteList = (id) => { setLists(prev => prev.filter(l => l.id !== id)); showToast("List deleted"); };
  const handleAddToList = (listId, company) => {
    setLists(prev => prev.map(l => l.id === listId && !l.companies.find(c=>c.id===company.id) ? {...l, companies:[...l.companies, company]} : l));
    showToast(`Added to list!`);
  };
  const handleRemoveFromList = (listId, companyId) => setLists(prev => prev.map(l => l.id===listId ? {...l, companies: l.companies.filter(c=>c.id!==companyId)} : l));

  const navItems = [
    { id: "companies", label: "Companies", icon: "building" },
    { id: "lists", label: "Lists", icon: "list" },
    { id: "saved", label: "Saved Searches", icon: "bookmark" },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <aside className="sidebar">
          <div className="sidebar-logo">
            <Icon name="zap" size={20}/>
            <div>VCi<span>VC Intelligence Platform</span></div>
          </div>
          <nav className="sidebar-nav">
            {navItems.map(n => (
              <div key={n.id} className={`nav-item ${page===n.id && !selectedCompany ? "active" : ""}`} onClick={() => { setPage(n.id); setSelectedCompany(null); }}>
                <Icon name={n.icon} size={15}/>
                {n.label}
                {n.id === "lists" && lists.length > 0 && <span className="badge" style={{marginLeft:"auto",padding:"1px 7px"}}>{lists.length}</span>}
              </div>
            ))}
          </nav>
          <div className="sidebar-footer">
            <div style={{marginBottom:4}}>🗄 {MOCK_COMPANIES.length} companies</div>
            <div>📌 {savedCompanies.length} bookmarked</div>
          </div>
        </aside>

        <div className="main">
          <div className="topbar">
            {!selectedCompany && (
              <div className="search-box">
                <Icon name="search" size={14}/>
                <input placeholder="Global search..." value={globalSearch} onChange={e => setGlobalSearch(e.target.value)}/>
              </div>
            )}
            {selectedCompany && <div style={{fontFamily:"var(--font-display)",fontWeight:700,fontSize:15}}>{selectedCompany.name}</div>}
            <div className="topbar-right">
              <span className="badge">Demo Mode</span>
              <span style={{fontSize:12,color:"var(--text3)"}}>VCi v1.0</span>
            </div>
          </div>

          {selectedCompany ? (
            <ProfilePage
              company={selectedCompany}
              onBack={() => setSelectedCompany(null)}
              lists={lists}
              onAddToList={handleAddToList}
              savedSearches={savedSearches}
            />
          ) : page === "companies" ? (
            <CompaniesPage
              onSelect={setSelectedCompany}
              saved={savedCompanies}
              onToggleSave={handleToggleSave}
            />
          ) : page === "lists" ? (
            <ListsPage
              lists={lists}
              onCreateList={handleCreateList}
              onDeleteList={handleDeleteList}
              onRemoveFromList={handleRemoveFromList}
              onSelectCompany={setSelectedCompany}
            />
          ) : (
            <SavedPage
              savedSearches={savedSearches}
              onDelete={(id) => setSavedSearches(prev => prev.filter(s=>s.id!==id))}
              onRun={(s) => { setPage("companies"); showToast(`Running search: "${s.query}"`); }}
            />
          )}
        </div>
      </div>
      {toast && <Toast msg={toast}/>}
    </>
  );
}
