export const GLASS_PANEL_CSS = `
:host {
  all: initial;
  font-family: Inter, system-ui, -apple-system, sans-serif;
  font-size: 13px;
  line-height: 1.5;
  color: #f1f5f9;
}

* { box-sizing: border-box; }

.sd-panel {
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 2147483646;
  width: 340px;
  max-height: 90vh;
  overflow: hidden;
  border-radius: 20px;
  background: linear-gradient(145deg, rgba(15, 23, 42, 0.82), rgba(30, 41, 59, 0.72));
  backdrop-filter: blur(20px) saturate(1.4);
  -webkit-backdrop-filter: blur(20px) saturate(1.4);
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  color: #f1f5f9;
  animation: sd-slide-in 0.35s ease-out;
}

@keyframes sd-slide-in {
  from { opacity: 0; transform: translateY(12px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.sd-panel.minimized .sd-body { display: none; }
.sd-panel.minimized { width: auto; min-width: 200px; }

.sd-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  background: linear-gradient(180deg, rgba(255,255,255,0.06), transparent);
}

.sd-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.sd-logo {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 11px;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.sd-brand h2 {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.sd-brand p {
  margin: 0;
  font-size: 10px;
  color: rgba(241, 245, 249, 0.6);
}

.sd-header-actions {
  display: flex;
  gap: 4px;
}

.sd-icon-btn {
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  color: #f1f5f9;
  cursor: pointer;
  font-size: 14px;
  line-height: 1;
}

.sd-icon-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

.sd-body {
  padding: 14px 16px 16px;
  max-height: calc(90vh - 60px);
  overflow-y: auto;
}

.sd-vin {
  font-family: ui-monospace, monospace;
  font-size: 10px;
  color: rgba(241, 245, 249, 0.55);
  margin-bottom: 8px;
}

.sd-vehicle {
  font-size: 16px;
  font-weight: 700;
  margin: 0 0 2px;
  letter-spacing: -0.02em;
}

.sd-trim {
  font-size: 11px;
  color: rgba(241, 245, 249, 0.55);
  margin-bottom: 12px;
}

.sd-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.sd-stat {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 10px 8px;
  text-align: center;
}

.sd-stat-value {
  font-size: 18px;
  font-weight: 700;
}

.sd-stat-label {
  font-size: 9px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: rgba(241, 245, 249, 0.5);
  margin-top: 2px;
}

.sd-glass-card {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  padding: 12px;
  margin-bottom: 10px;
}

.sd-card-label {
  font-size: 9px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: rgba(241, 245, 249, 0.45);
  margin-bottom: 6px;
}

.sd-score-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sd-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  border: 1px solid rgba(255,255,255,0.1);
}

.sd-badge.hot { background: rgba(239, 68, 68, 0.2); color: #fca5a5; }
.sd-badge.buy_now { background: rgba(139, 92, 246, 0.25); color: #c4b5fd; }
.sd-badge.warm { background: rgba(245, 158, 11, 0.2); color: #fcd34d; }
.sd-badge.cold { background: rgba(148, 163, 184, 0.15); color: #94a3b8; }

.sd-activity-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.sd-activity-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 0;
  border-bottom: 1px solid rgba(255,255,255,0.06);
  font-size: 11px;
}

.sd-activity-item:last-child { border-bottom: none; }

.sd-muted { color: rgba(241, 245, 249, 0.5); font-size: 10px; }

.sd-copy-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 6px;
  margin-bottom: 10px;
}

.sd-copy-btn {
  padding: 8px 6px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.06);
  color: #f1f5f9;
  font-size: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s;
}

.sd-copy-btn:hover { background: rgba(255, 255, 255, 0.12); }
.sd-copy-btn.copied { background: rgba(16, 185, 129, 0.25); border-color: rgba(16, 185, 129, 0.4); }

.sd-primary-btn {
  width: 100%;
  padding: 11px 14px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #3b82f6, #6366f1);
  color: white;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.35);
}

.sd-primary-btn:hover { filter: brightness(1.08); }

.sd-loading, .sd-error, .sd-empty {
  text-align: center;
  padding: 20px 10px;
  font-size: 12px;
  color: rgba(241, 245, 249, 0.6);
}

.sd-error { color: #fca5a5; }

.sd-source {
  font-size: 12px;
  font-weight: 600;
  color: #93c5fd;
}
`;
