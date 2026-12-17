import React, { useEffect, useState } from "react";
import {
  HeartPulse,
  Upload,
  ClipboardCheck,
  Printer,
  Award,
  History,
  LogOut,
  UserCheck,
} from "lucide-react";
import { IntakeWorkspace } from "./components/IntakeWorkspace";
import { ReviewWorkspace } from "./components/ReviewWorkspace";
import { A4CareSheet } from "./components/A4CareSheet";
import { PatientAudioPage } from "./components/PatientAudioPage";
import { CompetitionPanel } from "./components/CompetitionPanel";
import { CareRecord, StaffSession } from "./types";

type Tab = "intake" | "review" | "print" | "competition";

export function App() {
  // Public QR patient audio route: /care/<token>
  const path = typeof window !== "undefined" ? window.location.pathname : "/";
  const qrMatch = path.match(/^\/care\/([^/]+)$/);
  if (qrMatch) {
    return <PatientAudioPage token={decodeURIComponent(qrMatch[1])} />;
  }

  const [tab, setTab] = useState<Tab>("intake");
  const [sheetLang, setSheetLang] = useState<"en" | "te">("en");
  const [activeRecord, setActiveRecord] = useState<CareRecord | null>(null);
  const [recentRecords, setRecentRecords] = useState<CareRecord[]>([]);
  const [session, setSession] = useState<StaffSession | null>(() => {
    try {
      const raw = sessionStorage.getItem("hc02_staff_session");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const refreshRecords = async (activeSession: StaffSession | null = session) => {
    if (!activeSession) {
      return;
    }
    const r = await fetch("/api/records", {
      headers: { Authorization: `Bearer ${activeSession.token}` },
    });
    if (r.status === 401) {
      setSession(null);
      sessionStorage.removeItem("hc02_staff_session");
      setRecentRecords([]);
      return;
    }
    if (r.ok) {
      const d = await r.json();
      setRecentRecords(d.records || []);
    }
  };

  useEffect(() => {
    if (session) {
      refreshRecords(session);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  const handleLogin = (s: StaffSession) => {
    setSession(s);
    sessionStorage.setItem("hc02_staff_session", JSON.stringify(s));
    refreshRecords(s);
  };

  const handleLogout = () => {
    setSession(null);
    sessionStorage.removeItem("hc02_staff_session");
    setRecentRecords((prev) => (activeRecord ? [activeRecord] : prev.slice(0, 0)));
  };

  const handleRecordCreated = (rec: CareRecord) => {
    setActiveRecord(rec);
    setSheetLang("en");
    setRecentRecords((prev) => [rec, ...prev.filter((x) => x.id !== rec.id)].slice(0, 12));
    if (session) refreshRecords(session);
    setTab("review");
  };

  const handleRecordUpdated = (rec: CareRecord) => {
    setActiveRecord(rec);
    setRecentRecords((prev) => [rec, ...prev.filter((x) => x.id !== rec.id)].slice(0, 12));
    if (session) refreshRecords(session);
  };

  const workflowSteps: Array<{
    id: Exclude<Tab, "competition">;
    step: string;
    label: string;
    icon: React.ReactNode;
    disabled?: boolean;
  }> = [
    {
      id: "intake",
      step: "1",
      label: "Upload Discharge Summary",
      icon: <Upload className="w-4 h-4" />,
    },
    {
      id: "review",
      step: "2",
      label: "Check Patient Instructions",
      icon: <ClipboardCheck className="w-4 h-4" />,
      disabled: !activeRecord,
    },
    {
      id: "print",
      step: "3",
      label: "Ready to Print",
      icon: <Printer className="w-4 h-4" />,
      disabled: !activeRecord,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F8F5] text-[#24352B] flex flex-col">
      {/* Consistent Healthcare Studio Header */}
      <header className="no-print bg-white border-b border-[#DCE8DF] sticky top-0 z-30 shadow-[0_1px_2px_rgba(22,131,75,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Identity */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#16834B] text-white flex items-center justify-center shadow-xs shrink-0">
              <HeartPulse className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-[#24352B] truncate">
                  {activeRecord?.parsed_summary?.hospital_name
                    ? activeRecord.parsed_summary.hospital_name
                    : "CarePlan Studio"}
                </h1>
                <span className="text-xs font-semibold bg-[#EEF6F0] text-[#167D48] border border-[#DCE8DF] px-2.5 py-0.5 rounded-full">
                  Hospital Care Portal
                </span>
              </div>
              <p className="text-xs text-[#718078] truncate">
                Discharge Summary to Clear English &amp; తెలుగు Patient Care Plans · Synthetic data only
              </p>
            </div>
          </div>

          {/* Right: Session Info & Developer Tools Switch */}
          <div className="flex flex-wrap items-center gap-2.5">
            {session && (
              <div className="inline-flex items-center gap-2 bg-[#EEF6F0] border border-[#DCE8DF] rounded-xl px-3 py-1.5 text-xs">
                <UserCheck className="w-3.5 h-3.5 text-[#16834B] shrink-0" />
                <span className="font-semibold text-[#24352B]">
                  {session.name}
                </span>
                <span className="text-[#718078] capitalize">({session.role})</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="ml-1 inline-flex items-center gap-1 text-[#718078] hover:text-[#24352B] font-medium cursor-pointer"
                  title="Sign out of staff session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setTab("competition")}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                tab === "competition"
                  ? "bg-[#24352B] text-white border-[#24352B]"
                  : "bg-white text-[#718078] border-[#DCE8DF] hover:bg-[#F4F8F5] hover:text-[#24352B]"
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              Competition &amp; Score
            </button>
          </div>
        </div>

        {/* Clear Step-by-Step Hospital Workflow Navigation */}
        <div className="border-t border-[#DCE8DF] bg-[#F9FCFA]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
            <nav
              aria-label="Hospital Care Plan Steps"
              className="flex flex-wrap items-center gap-2 w-full sm:w-auto"
            >
              {workflowSteps.map((s) => {
                const isActive = tab === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={s.disabled}
                    onClick={() => setTab(s.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer disabled:bg-[#F1F5F2] disabled:text-[#8E9D95] disabled:border-[#DCE8DF] disabled:cursor-not-allowed ${
                      isActive
                        ? "bg-[#16834B] text-white border border-[#16834B] shadow-xs"
                        : "bg-white text-[#24352B] border border-[#DCE8DF] hover:bg-[#EEF6F0] hover:border-[#C5DEC9]"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                        isActive ? "bg-white text-[#16834B]" : "bg-[#EEF6F0] text-[#167D48]"
                      }`}
                    >
                      {s.step}
                    </span>
                    {s.icon}
                    <span>{s.label}</span>
                  </button>
                );
              })}
            </nav>

            <span className="text-xs text-[#718078] hidden md:inline">
              {tab === "intake" && "Step 1: Upload a file or paste discharge text"}
              {tab === "review" && "Step 2: Review instructions, clinician sign-off & medicine photos"}
              {tab === "print" && "Step 3: Choose language & print the 2-sided A4 care sheet"}
              {tab === "competition" && "Developer tools · Separate from hospital patient workflow"}
            </span>
          </div>
        </div>

        {/* Recent Patient Records Bar */}
        {recentRecords.length > 0 && (
          <div className="bg-white border-t border-[#DCE8DF] px-4 sm:px-6 py-2">
            <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#718078] shrink-0 font-semibold">
                <History className="w-3.5 h-3.5 text-[#16834B]" /> Recent Patients:
              </span>
              {recentRecords.slice(0, 8).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setActiveRecord(r);
                    if (tab === "intake" || tab === "competition") setTab("review");
                  }}
                  className={`shrink-0 px-3 py-1 rounded-full border font-medium cursor-pointer ${
                    activeRecord?.id === r.id
                      ? "bg-[#16834B] text-white border-[#16834B]"
                      : "bg-[#F4F8F5] text-[#24352B] border-[#DCE8DF] hover:bg-[#EEF6F0]"
                  }`}
                >
                  {r.parsed_summary.patient_name || r.summary_id} ({r.summary_id})
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {tab === "intake" && <IntakeWorkspace onRecordCreated={handleRecordCreated} />}
        {tab === "review" && activeRecord && (
          <ReviewWorkspace
            key={activeRecord.id}
            record={activeRecord}
            session={session}
            onLogin={handleLogin}
            onLogout={handleLogout}
            onRecordUpdated={handleRecordUpdated}
            sheetLang={sheetLang}
            onChangeSheetLang={setSheetLang}
            onOpenPrintSheet={() => setTab("print")}
          />
        )}
        {tab === "print" && activeRecord && (
          <A4CareSheet record={activeRecord} lang={sheetLang} onChangeLang={setSheetLang} />
        )}
        {tab === "competition" && <CompetitionPanel />}
      </main>
    </div>
  );
}

export default App;
