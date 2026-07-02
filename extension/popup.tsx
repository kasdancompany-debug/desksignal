import { useCallback, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { getPageContextFromTab, getSettings, saveSettings, verifyApiKey } from "./api";
import type { ExtensionSettings, ExtensionVinPayload } from "./types";
import {
  buildFollowUpCopies,
  fetchVinIntelligence,
  formatRelative,
  tierClass,
} from "./intelligence";
import "./popup.css";

function LoginView({
  onSuccess,
}: {
  onSuccess: (settings: ExtensionSettings) => void;
}) {
  const [apiKey, setApiKey] = useState("");
  const [apiBaseUrl, setApiBaseUrl] = useState("http://localhost:3000");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getSettings().then((s) => {
      if (s.apiKey) setApiKey(s.apiKey);
      if (s.apiBaseUrl) setApiBaseUrl(s.apiBaseUrl);
    });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const settings = { apiKey: apiKey.trim(), apiBaseUrl: apiBaseUrl.trim() };

    try {
      const valid = await verifyApiKey(settings.apiKey, settings.apiBaseUrl);
      if (!valid) {
        setError("Invalid API key or unable to reach SignalDesk.");
        return;
      }
      await saveSettings(settings);
      onSuccess(settings);
    } catch {
      setError("Could not connect to SignalDesk. Check the API URL.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="content">
      <div className="glass-card">
        <p className="muted">
          Connect SignalDesk to see VIN-level shopper intelligence on any inventory
          page.
        </p>
      </div>
      <form className="login-form" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="apiBaseUrl">SignalDesk URL</label>
          <input
            id="apiBaseUrl"
            value={apiBaseUrl}
            onChange={(e) => setApiBaseUrl(e.target.value)}
            placeholder="http://localhost:3000"
            required
          />
        </div>
        <div>
          <label htmlFor="apiKey">API Key</label>
          <input
            id="apiKey"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sd_ext_..."
            required
          />
        </div>
        {error && <div className="error">{error}</div>}
        <button type="submit" className="primary" disabled={loading}>
          {loading ? "Connecting…" : "Connect SignalDesk"}
        </button>
        <p className="muted">Demo key: sd_ext_demo_key</p>
      </form>
    </div>
  );
}

function IntelligenceView({
  settings,
  onLogout,
}: {
  settings: ExtensionSettings;
  onLogout: () => void;
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pageUrl, setPageUrl] = useState("");
  const [detectedVin, setDetectedVin] = useState<string | null>(null);
  const [data, setData] = useState<ExtensionVinPayload | null>(null);
  const [copiedChannel, setCopiedChannel] = useState<string | null>(null);

  const copies = useMemo(
    () => (data ? buildFollowUpCopies(data, pageUrl) : null),
    [data, pageUrl]
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    setCopiedChannel(null);

    try {
      const page = await getPageContextFromTab();
      setPageUrl(page.url);
      setDetectedVin(page.vin);

      if (!page.vin) {
        setData(null);
        return;
      }

      const result = await fetchVinIntelligence(page.vin, settings);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load VIN data");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [settings]);

  useEffect(() => {
    load();
  }, [load]);

  async function copyChannel(channel: "sms" | "email" | "facebook") {
    if (!copies) return;
    await navigator.clipboard.writeText(copies[channel]);
    setCopiedChannel(channel);
    setTimeout(() => setCopiedChannel(null), 2000);
  }

  function openFullIntelligence() {
    if (data?.dashboardUrl) {
      chrome.tabs.create({ url: data.dashboardUrl });
    }
  }

  return (
    <>
      <div className="content">
        <div className="glass-card">
          <div className="card-title">Detected VIN</div>
          {detectedVin ? (
            <p className="vin">{detectedVin}</p>
          ) : (
            <p className="muted">No VIN on this page — open a vehicle detail URL.</p>
          )}
          <p className="url-line">{pageUrl || "No active tab"}</p>
        </div>

        {loading && <div className="loading">Loading vehicle intelligence…</div>}
        {!loading && error && <div className="error">{error}</div>}

        {!loading && !error && !detectedVin && (
          <p className="muted">
            Browse an inventory VDP — SignalDesk auto-detects the VIN and shows a
            glass panel on the page.
          </p>
        )}

        {!loading && data && (
          <>
            <div className="glass-card">
              <h2 className="vehicle-title">
                {data.vehicle
                  ? `${data.vehicle.year} ${data.vehicle.make} ${data.vehicle.model}`
                  : data.vin}
              </h2>
              {data.vehicle && (
                <p className="muted">
                  {data.vehicle.trim} · Stock {data.vehicle.stockNumber}
                </p>
              )}
              <div className="stats" style={{ marginTop: 12 }}>
                <div className="stat">
                  <div className="stat-value">{data.totalViews}</div>
                  <div className="stat-label">Views</div>
                </div>
                <div className="stat">
                  <div className="stat-value">{data.hotShoppers}</div>
                  <div className="stat-label">Hot shoppers</div>
                </div>
                <div className="stat">
                  <div className="stat-value">{data.topLeadScore}</div>
                  <div className="stat-label">Lead score</div>
                </div>
              </div>
            </div>

            <div className="glass-card">
              <div className="card-title">Lead score</div>
              <div className="score-row">
                <span className={tierClass(data.topLeadTier)}>
                  {data.topLeadTierLabel}
                </span>
                <strong>{data.topLeadScore}/100</strong>
              </div>
            </div>

            <div className="glass-card">
              <div className="card-title">Marketing source</div>
              <div className="source-value">{data.marketingSource}</div>
            </div>

            {data.recentSessions.length > 0 && (
              <div className="glass-card">
                <div className="card-title">Recent activity</div>
                <ul className="session-list">
                  {data.recentSessions.map((session) => (
                    <li
                      key={`${session.visitorId}-${session.lastActiveAt}`}
                      className="session-item"
                    >
                      <div>
                        <div className="vin">{session.visitorId}</div>
                        <div className="muted">
                          {session.source} · {session.pageViews} pages ·{" "}
                          {session.device} · {formatRelative(session.lastActiveAt)}
                        </div>
                      </div>
                      <span className={tierClass(session.tier)}>
                        {session.score}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {copies && (
              <div className="copy-row">
                <button
                  type="button"
                  className={`copy-btn ${copiedChannel === "sms" ? "copied" : ""}`}
                  onClick={() => copyChannel("sms")}
                >
                  {copiedChannel === "sms" ? "Copied!" : "Copy SMS"}
                </button>
                <button
                  type="button"
                  className={`copy-btn ${copiedChannel === "email" ? "copied" : ""}`}
                  onClick={() => copyChannel("email")}
                >
                  {copiedChannel === "email" ? "Copied!" : "Copy Email"}
                </button>
                <button
                  type="button"
                  className={`copy-btn ${copiedChannel === "facebook" ? "copied" : ""}`}
                  onClick={() => copyChannel("facebook")}
                >
                  {copiedChannel === "facebook" ? "Copied!" : "Copy Facebook Reply"}
                </button>
              </div>
            )}

            <button type="button" className="primary" onClick={openFullIntelligence}>
              Open Full Vehicle Intelligence
            </button>
          </>
        )}
      </div>

      <div className="footer">
        <button type="button" className="link-btn" onClick={load}>
          Refresh
        </button>
        <button type="button" className="link-btn" onClick={onLogout}>
          Disconnect
        </button>
      </div>
    </>
  );
}

function App() {
  const [settings, setSettings] = useState<ExtensionSettings | null>(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    getSettings().then(async (s) => {
      if (s.apiKey) {
        const valid = await verifyApiKey(s.apiKey, s.apiBaseUrl).catch(() => false);
        if (valid) setSettings(s);
      }
      setBooting(false);
    });
  }, []);

  async function handleLogout() {
    await saveSettings({
      apiKey: "",
      apiBaseUrl: settings?.apiBaseUrl ?? "http://localhost:3000",
    });
    setSettings(null);
  }

  if (booting) {
    return <div className="loading">Loading…</div>;
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-logo">SD</div>
        <div>
          <h1>SignalDesk</h1>
          <p>Chrome extension · VIN intelligence</p>
        </div>
      </header>
      {!settings ? (
        <LoginView onSuccess={setSettings} />
      ) : (
        <IntelligenceView settings={settings} onLogout={handleLogout} />
      )}
    </div>
  );
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(<App />);
}
