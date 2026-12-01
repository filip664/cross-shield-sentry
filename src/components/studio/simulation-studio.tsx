import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Activity,
  Apple,
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  Bitcoin,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  FileLock2,
  FlaskConical,
  FolderClosed,
  History,
  Info,
  LayoutGrid,
  LockKeyhole,
  Maximize2,
  Minus,
  Monitor,
  Play,
  RotateCcw,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Square,
  Terminal,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  demoPasskey,
  demoWallet,
  formatCountdown,
  getDemoFiles,
  isValidPasskey,
  operatingSystems,
  type OperatingSystem,
} from "@/lib/simulation";

type StudioView = "studio" | "sessions" | "presets" | "guide";
type Session = { id: string; os: OperatingSystem; status: string; time: string };

function OsIcon({ os }: { os: OperatingSystem }) {
  return os === "macOS" ? <Apple /> : os === "Linux" ? <Terminal /> : <LayoutGrid />;
}
function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <Button
      variant="ghost"
      className="toggle"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
    />
  );
}

export function SimulationStudio() {
  const [view, setView] = useState<StudioView>("studio");
  const [os, setOs] = useState<OperatingSystem>("Windows");
  const [hours, setHours] = useState(72);
  const [amount, setAmount] = useState("0.450");
  const [passkey, setPasskey] = useState(demoPasskey);
  const [showPasskey, setShowPasskey] = useState(false);
  const [scanlines, setScanlines] = useState(true);
  const [boot, setBoot] = useState(true);
  const [tab, setTab] = useState<"locker" | "vault">("locker");
  const [launched, setLaunched] = useState(false);
  const [phase, setPhase] = useState<"idle" | "boot" | "locked" | "recovered">("idle");
  const [seconds, setSeconds] = useState(72 * 3600);
  const [code, setCode] = useState("");
  const [notice, setNotice] = useState("");
  const [sessions, setSessions] = useState<Session[]>([]);
  const [sessionId, setSessionId] = useState("BLK-7F2A9C41");
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recovered = phase === "recovered";
  const files = getDemoFiles(os);
  const notify = (text: string) => {
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    setNotice(text);
    noticeTimer.current = setTimeout(() => setNotice(""), 3500);
  };
  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    [],
  );
  useEffect(() => {
    if (phase !== "boot") return;
    const timer = setTimeout(() => setPhase("locked"), 1800);
    return () => clearTimeout(timer);
  }, [phase]);
  useEffect(() => {
    if (phase !== "locked" || !launched) return;
    const timer = setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [phase, launched]);
  useEffect(() => {
    if (!launched) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLaunched(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [launched]);
  const changeHours = (value: number) => {
    const next = Number.isFinite(value) ? Math.min(168, Math.max(1, value)) : 72;
    setHours(next);
    setSeconds(next * 3600);
  };
  const reset = () => {
    setOs("Windows");
    changeHours(72);
    setAmount("0.450");
    setPasskey(demoPasskey);
    setScanlines(true);
    setBoot(true);
    setPhase("idle");
    setCode("");
    setTab("locker");
    notify("Default configuration restored.");
  };
  const launch = () => {
    if (!passkey.trim()) {
      notify("Add a demo recovery passkey before launching.");
      return;
    }
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      notify("Enter a positive demo BTC amount.");
      return;
    }
    const id = `BLK-${Math.random().toString(16).slice(2, 10).toUpperCase()}`;
    setSessionId(id);
    setSeconds(hours * 3600);
    setCode("");
    setTab("locker");
    setLaunched(true);
    setPhase(boot ? "boot" : "locked");
    setSessions((previous) => [
      {
        id,
        os,
        status: "Running",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
      ...previous,
    ]);
  };
  const recover = () => {
    setPhase("recovered");
    setSessions((previous) =>
      previous.map((session) =>
        session.id === sessionId ? { ...session, status: "Recovered" } : session,
      ),
    );
    notify("Demo recovery complete. No real files were modified.");
  };
  const unlock = (event: FormEvent) => {
    event.preventDefault();
    if (isValidPasskey(code, passkey)) recover();
    else notify("Incorrect demo passkey. Check your configuration.");
  };
  const download = (kind: "preset" | "bundle") => {
    const configuration = {
      name: "BLACKOUT Studio",
      mode: "visual-only",
      operatingSystem: os,
      hours,
      demoAmount: amount,
      passkey,
      scanlines,
      boot,
      wallet: demoWallet,
    };
    let body = JSON.stringify(configuration, null, 2);
    let type = "application/json";
    let extension = "json";
    if (kind === "bundle") {
      type = "text/html";
      extension = "html";
      const safeConfig = JSON.stringify(configuration).replaceAll("<", "\\u003c");
      body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BLACKOUT — Offline Mockup</title><style>body{margin:0;background:#111114;color:#eee;font:14px system-ui;display:grid;place-items:center;min-height:100vh}main{max-width:600px;padding:35px}small{color:#7ee0b6}h1{font-size:42px}h1 span{color:#ff615a}button,input,select{background:#242429;color:#eee;border:1px solid #444;padding:12px;border-radius:4px}button{cursor:pointer}code{overflow-wrap:anywhere}#timer{font:36px monospace;color:#ff615a}p{line-height:1.8;color:#aaa}</style></head><body><main><small>VISUAL-ONLY SIMULATION · NO FILE ACCESS · NO PAYMENTS</small><p>BLACKOUT // LOCKER</p><label>Operating system <select id="os"><option>Windows</option><option>macOS</option><option>Linux</option></select></label><h1 id="title">Your files have been<br><span>encrypted.</span></h1><p>Fictional workstation scenario. No actual files have been encrypted, accessed, or changed.</p><div id="timer"></div><p>KRONOS VAULT · Demo settlement: <b id="amount"></b> BTC<br><code>${demoWallet}</code></p><form id="form"><input id="code" type="password" placeholder="Demo recovery passkey" aria-label="Demo recovery passkey"><button>Recover demo</button></form><p id="status"></p><button id="pay">Simulate settlement</button> <button id="reset">Reset</button></main><script>const config=${safeConfig};let remaining=config.hours*3600;const os=document.getElementById('os');os.value=config.operatingSystem;document.getElementById('amount').textContent=config.demoAmount;function draw(){document.getElementById('timer').textContent=[Math.floor(remaining/3600),Math.floor(remaining%3600/60),remaining%60].map(n=>String(n).padStart(2,'0')).join(':')}draw();const timer=setInterval(()=>{remaining=Math.max(0,remaining-1);draw()},1000);function recover(){clearInterval(timer);document.getElementById('title').textContent='Demo files recovered.';document.getElementById('status').textContent='Simulation complete. No real files were modified.'}document.getElementById('form').onsubmit=e=>{e.preventDefault();if(document.getElementById('code').value.trim().toUpperCase()===config.passkey.trim().toUpperCase())recover();else document.getElementById('status').textContent='Incorrect demo passkey.'};document.getElementById('pay').onclick=recover;document.getElementById('reset').onclick=()=>location.reload();<\/script></body></html>`;
    }
    const url = URL.createObjectURL(new Blob([body], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `blackout-${kind}.${extension}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify(
      kind === "bundle"
        ? "Offline mockup bundle downloaded."
        : "Configuration exported. Includes your demo passkey.",
    );
  };
  const windowBar = (
    <div className="window-bar">
      <div className="window-dots">
        <i />
        <i />
        <i />
      </div>
      <span>
        {os === "Windows" ? "BLACKOUT.exe" : os === "macOS" ? "BLACKOUT.app" : "blackout.sh"} —{" "}
        {os === "Windows" ? "Windows 11" : os === "macOS" ? "macOS Sequoia" : "Ubuntu 24.04"}
      </span>
      <div className="window-controls">
        <Minus />
        <Square />
        <X />
      </div>
    </div>
  );
  const lockScreen = (
    <div className={`lock-screen ${scanlines ? "scanlines" : ""} ${recovered ? "recovered" : ""}`}>
      <div className="lock-topline">
        <span className="lock-brand">
          BLACKOUT <span>//</span> LOCKER
        </span>
        <span className="lock-status">
          <i className="status-dot" />
          {recovered ? "SYSTEM RESTORED" : "SYSTEM LOCKED · DEMO"}
        </span>
      </div>
      <div className="lock-center">
        <div className="lock-emblem">{recovered ? <ShieldCheck /> : <LockKeyhole />}</div>
        <h2>
          {recovered ? (
            <>
              YOUR FILES HAVE BEEN
              <br />
              <span>RECOVERED.</span>
            </>
          ) : (
            <>
              YOUR FILES HAVE BEEN
              <br />
              <span>ENCRYPTED.</span>
            </>
          )}
        </h2>
        <p>
          {recovered
            ? "The simulation has ended. Your fictional workstation is restored and all demo files are available."
            : "Your documents, photos, and important files are no longer accessible in this fictional scenario. A recovery key is required to restore access."}
        </p>
      </div>
      <div className="countdown-row">
        <div>
          <small>FILES {recovered ? "RESTORED" : "ENCRYPTED"}</small>
          <strong>12,847</strong>
        </div>
        <div>
          <small>TIME REMAINING</small>
          <strong className="timer">{recovered ? "RESTORED" : formatCountdown(seconds)}</strong>
        </div>
        <div>
          <small>RECOVERY AMOUNT</small>
          <strong>
            {Number(amount || 0).toFixed(3)} <span className="text-warning">BTC</span>
          </strong>
        </div>
      </div>
      <div className="lock-bottom">
        <div className="file-index">
          <h3 className="mini-heading">
            WORKSTATION FILE INDEX <span>6 OF 12,847</span>
          </h3>
          {files.slice(0, 5).map((file) => (
            <div className="file-line" key={file.name}>
              {recovered ? <Check /> : <FileLock2 />}
              <span title={file.path + file.name}>{file.name}</span>
              <em>{recovered ? "RESTORED" : ".BLK"}</em>
            </div>
          ))}
        </div>
        <div>
          <h3 className="mini-heading">
            SETTLEMENT & RECOVERY <Bitcoin size={10} />
          </h3>
          <p className="settlement-copy">
            Demo settlement amount: <b>{Number(amount || 0).toFixed(3)} BTC</b>.<br />
            Enter your configured passkey to restore the mockup.
          </p>
          <div className="demo-wallet">{demoWallet}</div>
          <form className="unlock-form" onSubmit={unlock}>
            <input
              aria-label="Recovery passkey"
              type="password"
              placeholder="ENTER RECOVERY KEY"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              disabled={recovered}
            />
            <Button type="submit" disabled={recovered}>
              {recovered ? <Check /> : <ArrowRight />}
            </Button>
          </form>
        </div>
      </div>
      <div className="lock-footnote">
        <span>SESSION: {sessionId}</span>
        <span>VISUAL SIMULATION · NO REAL FILES AFFECTED</span>
      </div>
    </div>
  );
  const vaultScreen = (
    <div className="vault-screen">
      <div className="vault-brand">
        <Bitcoin /> KRONOS VAULT <small>DEMO NETWORK</small>
      </div>
      <h2>{recovered ? "Settlement complete." : "Recovery settlement"}</h2>
      <p>
        BLACKOUT session <span className="mono">{sessionId}</span>
        <br />
        Fictional Bitcoin settlement. No wallet connection or real funds.
      </p>
      <div className="vault-amount">
        <small>DEMO AMOUNT DUE</small>
        <strong>{Number(amount || 0).toFixed(3)} BTC</strong>
      </div>
      <label className="field-label">
        Settlement reference <span className="tiny-label">NON-PAYABLE</span>
      </label>
      <div className="demo-wallet">{demoWallet}</div>
      <label className="field-label">
        Network <span className="text-success">● Sandbox only</span>
      </label>
      <div className="studio-input flex items-center justify-between">
        Bitcoin · Simulated network
        <ChevronDown size={12} />
      </div>
      <Button onClick={recover} disabled={recovered}>
        {recovered ? <Check /> : <FlaskConical />}
        {recovered ? "Demo settled · Files restored" : "Simulate settlement"}
        {!recovered && <ArrowRight />}
      </Button>
      <div className="vault-secure">
        <ShieldCheck /> No real transaction will be created
      </div>
    </div>
  );

  return (
    <div className="studio-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={25} />
          </div>
          <span className="brand-name">
            BLACKOUT<span className="brand-divider">/</span>
          </span>
        </div>
        <div className="brand-sub">SIMULATION STUDIO</div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {(
            [
              { id: "studio", label: "Simulation studio", icon: LayoutGrid },
              { id: "sessions", label: "Session history", icon: History },
              { id: "presets", label: "Saved presets", icon: FolderClosed },
            ] as const
          ).map((item) => (
            <Button
              key={item.id}
              variant="ghost"
              className={`nav-item ${view === item.id ? "active" : ""}`}
              title={item.label}
              onClick={() => setView(item.id)}
            >
              <item.icon />
              <span className="nav-text">{item.label}</span>
              {item.id === "presets" && <span className="nav-number">3</span>}
            </Button>
          ))}
        </nav>
        <div className="nav-label mt-9">RESOURCES</div>
        <nav className="side-nav" aria-label="Resources">
          <Button
            variant="ghost"
            className={`nav-item ${view === "guide" ? "active" : ""}`}
            title="Documentation"
            onClick={() => setView("guide")}
          >
            <BookOpen />
            <span className="nav-text">Documentation</span>
          </Button>
        </nav>
        <div className="sidebar-bottom">
          <div className="safe-note">
            <strong>
              <ShieldCheck size={13} /> A safe space to simulate.
            </strong>
            <p>Zero real encryption. Zero real payments. Everything stays in your browser.</p>
          </div>
          <div className="sidebar-version">
            <span>v5.0.0</span>
            <span>
              LOCAL ENGINE <i className="status-dot text-success" />
            </span>
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <ChevronRight size={11} />
            <strong>
              {view === "studio"
                ? "Simulation studio"
                : view === "sessions"
                  ? "Session history"
                  : view === "presets"
                    ? "Saved presets"
                    : "Documentation"}
            </strong>
          </div>
          <div className="topbar-right">
            <span className="sandbox">
              <i className="status-dot" /> Sandbox environment
            </span>
            <div className="avatar">OP</div>
          </div>
        </header>
        <div className="workspace">
          <div className="page-heading">
            <div>
              <p className="eyebrow">BLACKOUT / SIMULATION STUDIO</p>
              <h1>
                {view === "studio"
                  ? "Set the scene."
                  : view === "sessions"
                    ? "Session history."
                    : view === "presets"
                      ? "Ready-made scenarios."
                      : "Inside the sandbox."}
              </h1>
              <p className="page-subtitle">
                {view === "studio"
                  ? "One studio. Every system. A completely controlled simulation."
                  : view === "sessions"
                    ? "Your simulation activity from this visit."
                    : view === "presets"
                      ? "A starting point for your next simulation."
                      : "Local, fictional, and always under your control."}
              </p>
            </div>
            {view === "studio" && (
              <div className="heading-actions">
                <Button variant="outline" onClick={() => download("bundle")}>
                  <ArrowDownToLine /> Export bundle
                </Button>
                <Button onClick={launch}>
                  <Play size={12} fill="currentColor" /> Launch simulation
                </Button>
              </div>
            )}
          </div>
          {view === "studio" ? (
            <>
              <div className="studio-grid">
                <section className="config-panel" aria-label="Simulation configuration">
                  <div className="panel-title">
                    <span>
                      <SlidersHorizontal /> Configuration
                    </span>
                    <Settings2 />
                  </div>
                  <div className="config-section">
                    <div className="field-label">Operating system</div>
                    <div className="os-options">
                      {operatingSystems.map((system) => (
                        <Button
                          key={system}
                          variant="ghost"
                          className={`os-option ${system === os ? "selected" : ""}`}
                          aria-pressed={system === os}
                          onClick={() => setOs(system)}
                        >
                          <OsIcon os={system} />
                          {system}
                        </Button>
                      ))}
                    </div>
                    <p className="os-caption">
                      <Info size={10} />
                      {os === "Windows"
                        ? "Windows 11 · Desktop"
                        : os === "macOS"
                          ? "macOS Sequoia · Desktop"
                          : "Ubuntu 24.04 · Desktop"}
                    </p>
                  </div>
                  <div className="config-section">
                    <label className="field-label" htmlFor="scenario">
                      Scenario
                    </label>
                    <select
                      className="studio-input"
                      id="scenario"
                      value="blackout"
                      onChange={() => {}}
                    >
                      <option value="blackout">Blackout Locker</option>
                    </select>
                    <div className="config-field mt-5">
                      <label className="field-label" htmlFor="hours">
                        Countdown duration
                      </label>
                      <div className="input-unit">
                        <input
                          id="hours"
                          className="studio-input"
                          type="number"
                          min="1"
                          max="168"
                          value={hours}
                          onChange={(event) => changeHours(Number(event.target.value))}
                        />
                        <span>HRS</span>
                      </div>
                      <div className="presets">
                        {[1, 24, 72, 168].map((value) => (
                          <Button
                            key={value}
                            variant="ghost"
                            className={hours === value ? "selected" : ""}
                            onClick={() => changeHours(value)}
                          >
                            {value === 168 ? "7d" : `${value}h`}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="config-section">
                    <div className="config-field">
                      <label className="field-label" htmlFor="amount">
                        Recovery amount <span className="tiny-label">DEMO</span>
                      </label>
                      <div className="input-unit">
                        <input
                          className="studio-input"
                          id="amount"
                          type="number"
                          min="0.001"
                          step="0.001"
                          value={amount}
                          onChange={(event) => setAmount(event.target.value)}
                        />
                        <span>BTC</span>
                      </div>
                    </div>
                    <div className="config-field">
                      <label className="field-label" htmlFor="passkey">
                        Recovery passkey <LockKeyhole size={10} />
                      </label>
                      <div className="input-with-icon">
                        <input
                          id="passkey"
                          className="studio-input mono"
                          value={passkey}
                          type={showPasskey ? "text" : "password"}
                          onChange={(event) => setPasskey(event.target.value)}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          title={showPasskey ? "Hide passkey" : "Show passkey"}
                          aria-label={showPasskey ? "Hide passkey" : "Show passkey"}
                          onClick={() => setShowPasskey(!showPasskey)}
                        >
                          {showPasskey ? <EyeOff /> : <Eye />}
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="config-section">
                    <div className="field-label">
                      Visual effects <Activity size={11} />
                    </div>
                    <div className="effect-row">
                      <span>CRT scanlines</span>
                      <Toggle
                        label="CRT scanlines"
                        checked={scanlines}
                        onChange={() => setScanlines(!scanlines)}
                      />
                    </div>
                    <div className="effect-row">
                      <span>System boot sequence</span>
                      <Toggle
                        label="System boot sequence"
                        checked={boot}
                        onChange={() => setBoot(!boot)}
                      />
                    </div>
                  </div>
                  <div className="config-footer">
                    <Button variant="ghost" onClick={reset}>
                      <RotateCcw size={11} /> Reset defaults
                    </Button>
                    <Button
                      variant="ghost"
                      title="Export preset"
                      aria-label="Export preset"
                      onClick={() => download("preset")}
                    >
                      <ArrowDownToLine size={12} />
                    </Button>
                  </div>
                </section>
                <div className="preview-column">
                  <div className="preview-toolbar">
                    <div className="preview-tabs">
                      <Button
                        variant="ghost"
                        className={tab === "locker" ? "selected" : ""}
                        onClick={() => setTab("locker")}
                      >
                        <Monitor /> Locker preview
                      </Button>
                      <Button
                        variant="ghost"
                        className={tab === "vault" ? "selected" : ""}
                        onClick={() => setTab("vault")}
                      >
                        <Bitcoin /> Payment portal
                      </Button>
                    </div>
                    <span className="live-label">
                      <i className="status-dot" /> LIVE PREVIEW
                    </span>
                  </div>
                  <section
                    className="preview-frame"
                    aria-label={`${os} ${tab === "locker" ? "locker" : "payment"} preview`}
                  >
                    {windowBar}
                    {tab === "locker" ? lockScreen : vaultScreen}
                  </section>
                  <div className="preview-footer">
                    <span>
                      <Monitor />
                      {os === "Windows"
                        ? "1920 × 1080"
                        : os === "macOS"
                          ? "2560 × 1600"
                          : "1920 × 1200"}
                      <span className="mx-1">·</span>
                      {os}
                      <span className="mx-1">·</span>Auto-fit
                    </span>
                    <Button
                      variant="ghost"
                      title="Expand preview"
                      aria-label="Expand preview"
                      onClick={() => {
                        setLaunched(true);
                        if (phase === "boot") setPhase("locked");
                      }}
                    >
                      <Maximize2 />
                    </Button>
                  </div>
                  <div className="session-band">
                    <div className="session-detail">
                      <ShieldCheck size={23} className="text-muted-foreground" />
                      <div>
                        <h3>All the impact. None of the risk.</h3>
                        <p>FICTIONAL FILES. SIMULATED TRANSACTIONS. REAL CREATIVE CONTROL.</p>
                      </div>
                    </div>
                    <span className="session-ready">
                      <i className="status-dot" /> READY
                    </span>
                  </div>
                </div>
              </div>
            </>
          ) : view === "sessions" ? (
            <section className="detail-view">
              <h2>
                Recent sessions <span className="tiny-label">{sessions.length} THIS VISIT</span>
              </h2>
              {sessions.length ? (
                sessions.map((session) => (
                  <div key={session.id} className="detail-row">
                    <code>{session.id}</code>
                    <span>
                      {session.os} · {session.time}
                    </span>
                    <strong
                      className={session.status === "Recovered" ? "text-success" : "text-warning"}
                    >
                      {session.status}
                    </strong>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  <History size={30} />
                  <p>No sessions yet.</p>
                  <Button variant="outline" onClick={() => setView("studio")}>
                    <ArrowLeft /> Back to studio
                  </Button>
                </div>
              )}
            </section>
          ) : view === "presets" ? (
            <section className="detail-view">
              {operatingSystems.map((system) => (
                <div key={system} className="detail-row">
                  <div className="flex items-center gap-3">
                    <OsIcon os={system} />
                    <strong>{system} · Blackout Locker</strong>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setOs(system);
                      changeHours(72);
                      setView("studio");
                      notify(`${system} scenario loaded.`);
                    }}
                  >
                    Use preset <ArrowRight />
                  </Button>
                </div>
              ))}
            </section>
          ) : (
            <section className="detail-view">
              <h2>A visual-only simulation</h2>
              {[
                [
                  "Safe by design",
                  "All displayed files are fictional. The app has no file access, encryption, or deletion capabilities.",
                ],
                [
                  "Recovery",
                  "Use your configured passkey in the locker, or simulate a settlement in KRONOS VAULT. The default demo passkey is OMEGA-900.",
                ],
                [
                  "Offline bundle",
                  "Export bundle downloads a standalone HTML mockup with OS selection, countdown, demo settlement, and recovery. No internet connection is required.",
                ],
                [
                  "Session history",
                  "History lasts only for this browser visit. Preset exports include the demo passkey, so do not use a real password.",
                ],
              ].map(([title, text]) => (
                <div key={title} className="detail-row flex-col">
                  <strong>{title}</strong>
                  <span>{text}</span>
                </div>
              ))}
            </section>
          )}
          <footer className="bottom-bar">
            <span>
              <ShieldCheck /> Built for awareness. Designed for control.
            </span>
            <span>
              BLACKOUT LOCKER <b>×</b> KRONOS VAULT <span className="mx-1">/</span>{" "}
              <b>Unified. Upgraded.</b>
            </span>
          </footer>
        </div>
      </main>
      {launched && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Live simulation">
          <div className="modal-window">
            <div className="modal-toolbar">
              <span className="flex items-center gap-2">
                <ShieldCheck size={13} /> VISUAL-ONLY SIMULATION · {os}
              </span>
              <Button
                variant="outline"
                onClick={() => {
                  setLaunched(false);
                  if (phase === "boot") setPhase("locked");
                }}
              >
                <X /> Exit simulation
              </Button>
            </div>
            <div className="preview-frame">
              {windowBar}
              {phase === "boot" ? (
                <div className="lock-screen flex flex-col items-center justify-center gap-6">
                  <div className="text-foreground">
                    <OsIcon os={os} />
                  </div>
                  <span className="mono text-muted-foreground text-xs">
                    Starting {os} simulation…
                  </span>
                  <Activity className="text-primary animate-pulse" />
                </div>
              ) : tab === "vault" ? (
                vaultScreen
              ) : (
                lockScreen
              )}
            </div>
            {phase !== "boot" && (
              <div className="flex justify-center gap-3 mt-4">
                <Button
                  variant="outline"
                  onClick={() => setTab(tab === "locker" ? "vault" : "locker")}
                >
                  {tab === "locker" ? <Bitcoin /> : <Monitor />}
                  {tab === "locker" ? "Open demo payment portal" : "Back to locker"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setPhase("locked");
                    setSeconds(hours * 3600);
                    setCode("");
                    setTab("locker");
                  }}
                >
                  <RotateCcw /> Replay
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
      {notice && (
        <div role="status" className="notice">
          {notice}
        </div>
      )}
    </div>
  );
}
