:root {
  --bg: #09090b;
  --panel: #111116;
  --panel-2: #17171e;
  --border: rgba(255, 255, 255, 0.09);
  --border-strong: rgba(255, 255, 255, 0.18);
  --text: #f4f4f6;
  --muted: #a1a1aa;
  --accent: #34d399;
  --danger: #f87171;
  --radius: 14px;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background: var(--bg);
  color: var(--text);
  font-family: "Inter", system-ui, -apple-system, sans-serif;
  line-height: 1.55;
  min-height: 100vh;
}

.mono {
  font-family: "JetBrains Mono", ui-monospace, monospace;
}

.accent {
  color: var(--accent);
}

.muted {
  color: var(--muted);
  font-size: 0.82rem;
}

.ambient {
  position: fixed;
  top: -160px;
  left: 50%;
  transform: translateX(-50%);
  width: 760px;
  height: 340px;
  background: radial-gradient(circle, rgba(52, 211, 153, 0.13), transparent 70%);
  pointer-events: none;
}

.container {
  position: relative;
  max-width: 1120px;
  margin: 0 auto;
  padding: 0 20px;
}

.header {
  position: sticky;
  top: 0;
  z-index: 10;
  backdrop-filter: blur(12px);
  background: rgba(9, 9, 11, 0.78);
  border-bottom: 1px solid var(--border);
}

.header-inner {
  height: 62px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 12px var(--accent);
}

.badge {
  font-size: 0.75rem;
  color: var(--accent);
  background: rgba(52, 211, 153, 0.12);
  border: 1px solid rgba(52, 211, 153, 0.28);
  padding: 2px 9px;
  border-radius: 999px;
}

.actions {
  display: flex;
  gap: 8px;
}

.btn {
  border: 1px solid transparent;
  border-radius: 9px;
  padding: 8px 14px;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
  transition: 0.15s ease;
}

.btn-primary {
  background: var(--accent);
  color: #052e16;
}

.btn-primary:hover {
  filter: brightness(1.06);
}

.btn-ghost {
  background: transparent;
  border-color: var(--border);
  color: var(--muted);
}

.btn-ghost:hover {
  color: var(--text);
  border-color: var(--border-strong);
}

.full-btn {
  width: 100%;
  margin-top: 16px;
  padding: 10px 14px;
}

.hero {
  padding: 36px 0 24px;
}

.eyebrow {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.74rem;
  letter-spacing: 0.05em;
  color: var(--accent);
  margin-bottom: 8px;
}

.hero h1 {
  font-size: clamp(1.7rem, 3.4vw, 2.35rem);
  letter-spacing: -0.02em;
  margin-bottom: 10px;
}

.lead {
  color: var(--muted);
  max-width: 760px;
}

.lead strong {
  color: var(--text);
}

.workspace {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 18px;
  margin-bottom: 24px;
  align-items: start;
}

@media (max-width: 900px) {
  .workspace {
    grid-template-columns: 1fr;
  }
}

.right-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
}

.kpi-card {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.kpi-label {
  font-size: 0.82rem;
  color: var(--muted);
}

.kpi-card strong {
  font-size: 1.65rem;
}

.kpi-card small {
  font-size: 0.8rem;
  color: var(--muted);
}

.panel {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
}

.panel h2 {
  font-size: 1.05rem;
  margin-bottom: 8px;
}

label {
  display: block;
  font-size: 0.82rem;
  color: var(--muted);
  margin: 12px 0 5px;
}

input[type="text"],
input[type="number"],
select {
  width: 100%;
  background: var(--panel-2);
  border: 1px solid var(--border);
  color: var(--text);
  padding: 9px 11px;
  border-radius: 8px;
  font-size: 0.9rem;
}

input:focus,
select:focus {
  outline: none;
  border-color: var(--accent);
}

.two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.checks {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 6px;
}

.check-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0;
  padding: 9px 11px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--panel-2);
  cursor: pointer;
  color: var(--text);
  font-size: 0.86rem;
}

.check-item span {
  flex: 1;
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.check-item em {
  font-style: normal;
  color: var(--accent);
  font-size: 0.8rem;
}

.quote-box {
  background: var(--panel-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px;
  font-size: 0.82rem;
  line-height: 1.65;
  white-space: pre-wrap;
  color: var(--text);
}

.table-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 12px;
  border-radius: 10px;
  background: var(--panel-2);
  border: 1px solid var(--border);
  font-size: 0.86rem;
}

.history-meta {
  color: var(--muted);
  font-size: 0.78rem;
  margin-top: 2px;
}

.del-btn {
  background: transparent;
  border: none;
  color: var(--muted);
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
}

.del-btn:hover {
  color: var(--danger);
  background: rgba(248, 113, 113, 0.12);
}

.empty {
  color: var(--muted);
  font-size: 0.86rem;
  padding: 12px 0;
}

.econ-box {
  margin-bottom: 52px;
}

.econ-grid {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.econ-grid h3 {
  font-size: 0.92rem;
  margin-bottom: 6px;
  color: var(--accent);
}

.econ-grid p {
  font-size: 0.85rem;
  color: var(--muted);
}

code {
  font-family: "JetBrains Mono", monospace;
  font-size: 0.82em;
  background: var(--panel-2);
  padding: 1px 5px;
  border-radius: 5px;
  color: var(--text);
}

.toast {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: var(--panel-2);
  color: var(--text);
  border: 1px solid var(--border-strong);
  padding: 10px 15px;
  border-radius: 9px;
  font-size: 0.85rem;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s;
}

.toast.show {
  opacity: 1;
}
