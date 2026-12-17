import React, { useState } from "react";
import { Printer, ExternalLink, AlertOctagon, PhoneCall, Pill, CheckCircle2, Languages } from "lucide-react";
import { CareRecord } from "../types";
import { Button, Card, SectionHeading } from "./ui/DesignSystem";

export type SheetLang = "en" | "te";

interface Props {
  record: CareRecord;
  lang?: SheetLang;
  onChangeLang?: (lang: SheetLang) => void;
}

export const A4CareSheet: React.FC<Props> = ({ record, lang, onChangeLang }) => {
  const [internalLang, setInternalLang] = useState<SheetLang>("en");
  const activeLang: SheetLang = lang ?? internalLang;
  const setLang = (next: SheetLang) => {
    setInternalLang(next);
    if (onChangeLang) onChangeLang(next);
  };

  const isTe = activeLang === "te";
  const cp = record.competition_record.care_plan;
  const parsed = record.parsed_summary;
  const te = record.localized_te;
  const hospitalName = parsed.hospital_name?.trim() || (isTe ? "మీ ఆసుపత్రి" : "Treating Hospital");
  const patientName = parsed.patient_name || (isTe ? "రోగి" : "Patient");

  const enMedWarnings = (cp.other_advice || []).filter(
    (x) =>
      /\b(?:do not take|don't take|never take|avoid)\b/i.test(x) &&
      /\b(?:painkiller|nsaids?|ibuprofen|diclofenac|aspirin|naproxen|medicine|medication|tablet|drug|dose)\b/i.test(x)
  );
  const teMedWarnings = te?.medication_warnings_te || [];

  const enClinicianLabel = record.clinician_status === "approved" ? record.clinician_name || "Approved" : "Pending";
  const enPharmacyLabel = record.pharmacy_status === "verified" ? record.pharmacist_name || "Verified" : "Pending";
  const teClinicianLabel =
    record.clinician_status === "approved" ? record.clinician_name || "ఆమోదించబడింది" : "పరిశీలనలో ఉంది";
  const tePharmacyLabel =
    record.pharmacy_status === "verified" ? record.pharmacist_name || "నిర్ధారించబడింది" : "పరిశీలనలో ఉంది";

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Screen Toolbar */}
      <Card className="no-print">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <SectionHeading
            icon={<Printer className="w-5 h-5" />}
            title="Two-Sided A4 Printable Care Plan"
            subtitle="Page 1 shows daily medicines, photos, warning signs & QR; Page 2 gives full instructions and a 7-day check-off chart."
          />

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Language Selector (English default / Telugu) */}
            <div
              className="inline-flex items-center gap-1 rounded-xl bg-[#F4F8F5] p-1 border border-[#DCE8DF]"
              role="group"
              aria-label="A4 Sheet Language Selector"
            >
              <span className="inline-flex items-center gap-1 pl-2 pr-1 text-xs font-semibold text-[#718078]">
                <Languages className="w-3.5 h-3.5 text-[#16834B]" />
                Language:
              </span>
              <button
                type="button"
                data-testid="a4-lang-en"
                aria-pressed={!isTe}
                onClick={() => setLang("en")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  !isTe ? "bg-[#16834B] text-white shadow-xs" : "text-[#718078] hover:text-[#24352B]"
                }`}
              >
                English
              </button>
              <button
                type="button"
                data-testid="a4-lang-te"
                aria-pressed={isTe}
                onClick={() => setLang("te")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  isTe ? "bg-[#16834B] text-white shadow-xs" : "text-[#718078] hover:text-[#24352B]"
                }`}
              >
                తెలుగు (Telugu)
              </button>
            </div>

            <a
              href={`/care/${record.patient_token}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold border border-[#DCE8DF] bg-white hover:bg-[#F4F8F5] text-[#24352B] px-3.5 py-2.5 rounded-xl transition-colors"
            >
              <ExternalLink className="w-4 h-4 text-[#16834B]" />
              Open Patient Audio Page
            </a>

            <Button type="button" onClick={handlePrint}>
              <Printer className="w-4 h-4" />
              {isTe ? "Ready to Print / Save PDF (తెలుగు)" : "Ready to Print / Save PDF (English)"}
            </Button>
          </div>
        </div>
      </Card>

      {/* Print Container (Paper Desk Preview) */}
      <div
        className="print-sheet-wrapper space-y-8 flex flex-col items-center bg-[#E7F0EA] border border-[#DCE8DF] rounded-2xl p-4 sm:p-6 overflow-x-auto"
        data-sheet-lang={activeLang}
        lang={activeLang}
      >
        {/* ==================== SIDE 1: OFFICIAL 1-PAGE FRIDGE SHEET ==================== */}
        <section
          data-testid="a4-side-1"
          className="a4-page a4-page-break w-full max-w-[210mm] bg-white border border-slate-300 shadow-md rounded-xl p-6 text-slate-900 text-[11px] leading-snug"
        >
          {/* Header */}
          <div className="border-b-2 border-[#16834B] pb-2.5 mb-3 flex items-start justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#16834B]">
                {isTe ? `${hospitalName} · మొదటి పేజీ (ఫ్రిడ్జ్ షీట్)` : `${hospitalName} · Side 1 (Fridge Sheet)`}
              </div>
              <h1 className="text-lg font-bold text-slate-900">
                {isTe ? `నా గృహ ఆరోగ్య సంరక్షణ ప్రణాళిక — ${patientName}` : `MY HOME CARE PLAN — ${patientName}`}
              </h1>
              <div className="text-xs text-slate-700 mt-0.5">
                {isTe ? (
                  <>
                    {parsed.age_sex ? `వయస్సు/లింగం: ${te?.age_sex_te || parsed.age_sex} · ` : ""}
                    ఇంటికి వెళ్లిన తేదీ: <strong>{te?.discharge_date_te || parsed.discharge_date || "—"}</strong>
                    {parsed.department ? ` · విభాగం: ${parsed.department}` : ""}
                  </>
                ) : (
                  <>
                    {parsed.age_sex ? `Age/Sex: ${parsed.age_sex} · ` : ""}
                    Went home: <strong>{parsed.discharge_date || "—"}</strong>
                    {parsed.department ? ` · Dept: ${parsed.department}` : ""}
                  </>
                )}
              </div>
            </div>

            {/* Secure QR Code (served via unpredictable patient token) */}
            <div className="flex items-center gap-2 shrink-0 border border-slate-300 rounded-lg p-1.5 bg-slate-50">
              <img
                src={`/api/public/care/${record.patient_token}/qr.png`}
                alt={isTe ? "రోగి వాయిస్ ఆడియో QR కోడ్" : "Patient audio QR code"}
                loading="eager"
                decoding="sync"
                className="w-16 h-16 object-contain"
              />
              <div className="text-[9px] leading-tight max-w-[96px] text-slate-700">
                <div className="font-bold text-slate-900">
                  {isTe ? "ఆడియో కోసం స్కాన్ చేయండి" : "Scan for Audio"}
                </div>
                {isTe ? "తెలుగు మరియు ఇంగ్లీష్ వాయిస్ సూచనలు" : "English & Telugu spoken instructions"}
              </div>
            </div>
          </div>

          {/* Quick Medicine Table */}
          <div className="mb-3">
            <h2 className="text-xs font-bold uppercase tracking-wide text-[#167D48] mb-1.5">
              {isTe
                ? "మీరు వేసుకోవాల్సిన మందులు (సూచించిన విధంగానే తీసుకోండి)"
                : "Your Medicines (Take Exactly as Written)"}
            </h2>
            <table className="w-full border-collapse border border-slate-300 text-[10.5px]">
              <thead>
                <tr className="bg-[#EEF6F0] text-left">
                  <th className="border border-slate-300 px-2 py-1 w-14">{isTe ? "ప్యాక్" : "Pack"}</th>
                  <th className="border border-slate-300 px-2 py-1">
                    {isTe ? "మందు & మోతాదు" : "Medicine & Strength"}
                  </th>
                  <th className="border border-slate-300 px-2 py-1">
                    {isTe ? "ఎలా & ఎప్పుడు వేసుకోవాలి" : "Dose & When"}
                  </th>
                  <th className="border border-slate-300 px-2 py-1 w-28">
                    {isTe ? "ఎన్ని రోజులు" : "How Long"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {cp.medicines.map((m, idx) => {
                  const mv = record.medicine_verifications.find((v) => v.med_index === idx);
                  const hasVerifiedPhoto = Boolean(mv && mv.photo_verified && mv.photo_filename);
                  const medTe = te?.medicines[idx];
                  return (
                    <tr key={idx} className="align-top">
                      <td className="border border-slate-300 px-1.5 py-1 text-center">
                        {hasVerifiedPhoto ? (
                          <div className="flex flex-col items-center">
                            <img
                              src={`/api/public/care/${record.patient_token}/photos/${mv!.photo_filename}`}
                              alt={m.name}
                              loading="eager"
                              decoding="sync"
                              className="w-11 h-11 object-cover rounded border border-emerald-400"
                            />
                            <span className="text-[8px] font-semibold text-emerald-700">
                              {isTe ? "నిర్ధారించబడింది" : "Verified"}
                            </span>
                          </div>
                        ) : (
                          <div className="w-11 h-10 mx-auto flex flex-col items-center justify-center rounded bg-slate-50 border border-slate-200 text-slate-400">
                            <Pill className="w-4 h-4" />
                            <span className="text-[7px]">{isTe ? "ఫోటో లేదు" : "No photo"}</span>
                          </div>
                        )}
                      </td>
                      <td className="border border-slate-300 px-2 py-1">
                        <div className="font-bold text-slate-900">{m.name}</div>
                        <div className="text-[9.5px] text-slate-700">
                          {isTe ? "మోతాదు:" : "Dose:"}{" "}
                          <strong>{isTe ? medTe?.dose_te || m.dose : m.dose}</strong>
                        </div>
                        {mv?.confirmed_strength && mv.packaging_confirmed && (
                          <div className="text-[8.5px] text-emerald-700 font-medium">
                            {isTe ? `ప్యాక్ నిర్ధారణ: ${mv.confirmed_strength}` : `Pack confirmed: ${mv.confirmed_strength}`}
                          </div>
                        )}
                      </td>
                      <td className="border border-slate-300 px-2 py-1">
                        {isTe ? (
                          <>
                            <div className="font-semibold text-slate-900">
                              {medTe?.frequency_te || m.frequency}
                              {medTe?.timing_te ? ` · ${medTe.timing_te}` : ""}
                            </div>
                            <div className="text-[9.5px] text-slate-700">
                              {medTe?.how_to_take_te || m.how_to_take_plain}
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="font-semibold text-slate-900">
                              {m.frequency}
                              {m.timing ? ` · ${m.timing}` : ""}
                            </div>
                            <div className="text-[9.5px] text-slate-700">{m.how_to_take_plain}</div>
                          </>
                        )}
                      </td>
                      <td className="border border-slate-300 px-2 py-1 font-medium">
                        {isTe
                          ? medTe?.duration_te || "డాక్టర్ సూచించిన వరకు"
                          : m.duration || (/sos/i.test(m.frequency) ? "Only when needed" : "As advised")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Continue Previous & Stop Medicines */}
          {cp.continue_previous_medications && (
            <div className="mb-2 border border-sky-300 bg-sky-50 rounded-md px-2.5 py-1.5 text-[10px]">
              {isTe ? (
                <>
                  <strong>ముందు నుండి వాడుతున్న మందులు:</strong>{" "}
                  {te?.continue_previous_te ||
                    "మీరు ముందు నుండి వాడుతున్న పాత మందులను డాక్టర్ చెప్పిన విధంగానే కొనసాగించండి."}
                </>
              ) : (
                <>
                  <strong>Continue earlier medicines:</strong>{" "}
                  {parsed.continue_previous_text || "Keep taking your earlier regular medicines exactly as before."}
                </>
              )}
            </div>
          )}

          {(cp.stop_medicines.length > 0 || enMedWarnings.length > 0) && (
            <div className="mb-2.5 border border-rose-300 bg-rose-50 rounded-md px-2.5 py-1.5 space-y-0.5">
              {cp.stop_medicines.length > 0 && (
                <div>
                  <span className="font-bold text-rose-900 uppercase text-[10px]">
                    {isTe ? "ఇప్పుడు ఆపివేయాల్సిన మందులు (వేసుకోవద్దు): " : "Stop These Medicines (Do Not Take): "}
                  </span>
                  <span className="text-rose-950 font-medium">
                    {isTe
                      ? (te?.stop_medicines_te?.length ? te.stop_medicines_te : cp.stop_medicines).join(" | ")
                      : cp.stop_medicines.join(" | ")}
                  </span>
                </div>
              )}
              {(isTe ? teMedWarnings : enMedWarnings).map((warnItem, wi) => (
                <div key={wi}>
                  <span className="font-bold text-rose-900 uppercase text-[10px]">
                    {isTe ? "మందుల హెచ్చరిక: " : "Medicine Warning: "}
                  </span>
                  <span className="text-rose-950 font-semibold">{warnItem}</span>
                </div>
              ))}
            </div>
          )}

          {/* Warning Signs & Follow-ups */}
          <div className="grid grid-cols-12 gap-3 mb-2.5">
            <div className="col-span-7 border-2 border-rose-600 rounded-lg p-2.5 bg-rose-50/50">
              <h2 className="text-[10.5px] font-bold uppercase text-rose-800 flex items-center gap-1 mb-1">
                <AlertOctagon className="w-3.5 h-3.5" />
                {isTe ? "ఈ లక్షణాలు కనిపిస్తే వెంటనే ఆసుపత్రికి రండి:" : "Return to Hospital Immediately If:"}
              </h2>
              <ul className="list-disc pl-4 space-y-0.5 text-[10px] text-slate-900">
                {(isTe ? te?.warning_signs_te || cp.warning_signs : cp.warning_signs).map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>

            <div className="col-span-5 border border-slate-300 rounded-lg p-2.5 bg-slate-50">
              <h2 className="text-[10.5px] font-bold uppercase text-teal-800 mb-1">
                {isTe ? "తదుపరి ఆసుపత్రి తనిఖీ తేదీలు" : "Next Hospital Visits"}
              </h2>
              {cp.follow_ups.length > 0 ? (
                <ul className="space-y-1.5 text-[10px]">
                  {isTe
                    ? (te?.follow_ups_te || []).map((f, i) => (
                        <li key={i} className="border-b border-slate-200 pb-1 last:border-0 last:pb-0">
                          <div className="font-bold text-slate-900">
                            {f.date_te}
                            {f.time_te ? ` (${f.time_te})` : ""} · {f.with_whom}
                          </div>
                          <div className="text-slate-700">{f.purpose_te}</div>
                        </li>
                      ))
                    : cp.follow_ups.map((f, i) => (
                        <li key={i} className="border-b border-slate-200 pb-1 last:border-0 last:pb-0">
                          <div className="font-bold text-slate-900">
                            {f.date} · {f.with_whom}
                          </div>
                          <div className="text-slate-700">{f.purpose}</div>
                        </li>
                      ))}
                </ul>
              ) : (
                <p className="text-slate-600">
                  {isTe ? "మీ డాక్టర్ సూచించిన తేదీన తనిఖీకి రండి." : "Follow up as advised by your doctor."}
                </p>
              )}
            </div>
          </div>

          {/* Emergency & Verification Footer */}
          <div className="border-t border-slate-300 pt-2 flex flex-wrap items-center justify-between gap-2 text-[9.5px]">
            <div className="flex items-center gap-1.5 font-semibold text-rose-800">
              <PhoneCall className="w-3.5 h-3.5" />
              {isTe
                ? `అత్యవసర పరిస్థితిలో ${hospitalName} లోని 24 గంటల ఎమర్జెన్సీ (Casualty) విభాగానికి వెంటనే రండి. మందులు మార్చే ముందు మీ డాక్టర్ లేదా నర్సును తప్పక అడగండి.`
                : `Emergency: ${hospitalName} Casualty (Open 24 Hours). Ask doctor/nurse before changing any medicine.`}
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-teal-700" />
                {isTe ? `వైద్యుల ఆమోదం: ${teClinicianLabel}` : `Clinician: ${enClinicianLabel}`}
              </span>
              <span>·</span>
              <span>
                {isTe ? `ఫార్మసీ నిర్ధారణ: ${tePharmacyLabel}` : `Pharmacy: ${enPharmacyLabel}`}
              </span>
            </div>
          </div>
        </section>

        {/* ==================== SIDE 2: FULL CARE GUIDE & 7-DAY TRACKER (SELECTED LANGUAGE) ==================== */}
        <section
          data-testid="a4-side-2"
          className="a4-page w-full max-w-[210mm] bg-white border border-slate-300 shadow-md rounded-xl p-6 text-slate-900 text-[10.5px] leading-snug"
        >
          <div className="border-b border-slate-300 pb-2 mb-3 flex items-center justify-between">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#16834B]">
                {isTe
                  ? "రెండవ పేజీ · పూర్తి గృహ సంరక్షణ వివరణ & 7-రోజుల మందుల పట్టిక"
                  : "Side 2 · Complete Home Explanation & 7-Day Medicine Tracker"}
              </div>
              <h2 className="text-base font-bold text-slate-900">
                {isTe
                  ? `${patientName} — పూర్తి ఆరోగ్య సంరక్షణ ప్రణాళిక (తెలుగు)`
                  : `${patientName} — Detailed Care Guide (English)`}
              </h2>
            </div>
            <span className="text-[10px] font-mono text-slate-500">
              {isTe
                ? `సులభత స్థాయి: ${record.competition_record.readability.score ?? "—"}`
                : `Readability: Grade ${record.competition_record.readability.score ?? "—"}`}
            </span>
          </div>

          {/* Diet, Activity, Wound Care, Other Advice */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div className="border border-slate-200 rounded-lg p-2.5">
              <h3 className="text-[10px] font-bold uppercase text-teal-800 mb-1">
                {isTe ? "ఆహారం మరియు పానీయాల సూచనలు" : "Food & Drinks"}
              </h3>
              {(isTe ? te?.diet_te || [] : cp.diet).length ? (
                <ul className="list-disc pl-4 space-y-0.5 text-[10px]">
                  {(isTe ? te?.diet_te || [] : cp.diet).map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-[10px] text-slate-600">
                  {isTe
                    ? "ప్రత్యేక ఆహార నియమాలు ఏవీ సూచించబడలేదు — మీ డాక్టర్‌ను అడిగి నిర్ధారించుకోండి."
                    : "No specific diet instructions listed — confirm with your doctor."}
                </p>
              )}
            </div>

            <div className="border border-slate-200 rounded-lg p-2.5 space-y-2">
              <div>
                <h3 className="text-[10px] font-bold uppercase text-teal-800 mb-1">
                  {isTe ? "విశ్రాంతి మరియు రోజువారీ పనులు" : "Activity Restrictions"}
                </h3>
                {(isTe ? te?.activity_te || [] : cp.activity).length ? (
                  <ul className="list-disc pl-4 space-y-0.5 text-[10px]">
                    {(isTe ? te?.activity_te || [] : cp.activity).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[10px] text-slate-600">
                    {isTe ? "డిశ్చార్జ్ సారాంశంలో ప్రత్యేక నియమాలు పేర్కొనబడలేదు." : "None specified in discharge summary."}
                  </p>
                )}
              </div>

              {(isTe ? te?.wound_care_te || [] : cp.wound_care || []).length > 0 && (
                <div>
                  <h3 className="text-[10px] font-bold uppercase text-teal-800 mb-1">
                    {isTe ? "గాయం మరియు కుట్ల సంరక్షణ" : "Wound Care"}
                  </h3>
                  <ul className="list-disc pl-4 space-y-0.5 text-[10px]">
                    {(isTe ? te?.wound_care_te || [] : cp.wound_care || []).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {(isTe ? te?.other_advice_te || [] : cp.other_advice || []).length > 0 && (
                <div>
                  <h3 className="text-[10px] font-bold uppercase text-teal-800 mb-1">
                    {isTe ? "ఇతర ముఖ్యమైన జాగ్రత్తలు" : "Other Advice"}
                  </h3>
                  <ul className="list-disc pl-4 space-y-0.5 text-[10px]">
                    {(isTe ? te?.other_advice_te || [] : cp.other_advice || []).map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Complete Care Plan Explanation strictly in Selected Language */}
          <div className="border border-[#C5DEC9] bg-[#EEF6F0]/60 rounded-lg p-3 mb-3">
            <h3 className="text-[10px] font-bold uppercase text-[#167D48] mb-1">
              {isTe ? "పూర్తి తెలుగు సంరక్షణ ప్రణాళిక" : "Complete Plain-English Care Plan"}
            </h3>
            <pre className="whitespace-pre-wrap font-sans text-[9.5px] leading-relaxed text-slate-800">
              {isTe ? record.competition_record.translation.text : record.competition_record.plain_text_en}
            </pre>
          </div>

          {/* 7-Day Medicine Timetable Grid */}
          <div>
            <h3 className="text-[10px] font-bold uppercase text-slate-700 mb-1">
              {isTe
                ? "7-రోజుల మందుల పట్టిక (వేసుకున్న ప్రతి మోతాదును టిక్ చేయండి)"
                : "7-Day Medicine Check-Off Chart (Tick Each Dose Taken)"}
            </h3>
            <table className="w-full border-collapse border border-slate-300 text-[9.5px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 px-2 py-1 text-left">
                    {isTe ? "మందు" : "Medicine"}
                  </th>
                  {(isTe
                    ? ["రోజు 1", "రోజు 2", "రోజు 3", "రోజు 4", "రోజు 5", "రోజు 6", "రోజు 7"]
                    : ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7"]
                  ).map((d) => (
                    <th key={d} className="border border-slate-300 px-1.5 py-1 text-center w-12">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cp.medicines.map((m, idx) => {
                  const medTe = te?.medicines[idx];
                  return (
                    <tr key={idx}>
                      <td className="border border-slate-300 px-2 py-1 font-medium">
                        {m.name} ({isTe ? medTe?.frequency_te || m.frequency : m.frequency})
                      </td>
                      {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                        <td key={day} className="border border-slate-300 px-1 py-1 text-center text-slate-400">
                          ☐
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
