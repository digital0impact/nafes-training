"use client";

/**
 * حقول جدولة الإرسال (تُستخدم في نوافذ إرسال الألعاب والاختبارات)
 */

export type ScheduleState = {
  mode: "now" | "later";
  from: string; // قيمة datetime-local
  until: string; // قيمة datetime-local (اختياري)
};

export const initialSchedule: ScheduleState = { mode: "now", from: "", until: "" };

/** يحوّل وقتاً محلياً من حقل datetime-local إلى ISO (بتوقيت جهاز المعلمة) */
function localToIso(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d.toISOString();
}

/** قيمة datetime-local للوقت الحالي (حدّ أدنى للحقول) */
function nowLocal(): string {
  const d = new Date();
  d.setSeconds(0, 0);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

/** يُرجع حقول الجدولة لإرسالها للخادم، أو رسالة خطأ */
export function scheduleToPayload(
  s: ScheduleState
): { ok: true; availableFrom: string | null; availableUntil: string | null } | { ok: false; error: string } {
  const availableUntil = localToIso(s.until);
  if (s.mode === "now") {
    return { ok: true, availableFrom: null, availableUntil };
  }
  const availableFrom = localToIso(s.from);
  if (!availableFrom) return { ok: false, error: "الرجاء تحديد موعد الإرسال" };
  if (new Date(availableFrom) <= new Date()) {
    return { ok: false, error: "موعد الإرسال يجب أن يكون في المستقبل" };
  }
  if (availableUntil && new Date(availableUntil) <= new Date(availableFrom)) {
    return { ok: false, error: "وقت الإغلاق يجب أن يكون بعد موعد الإرسال" };
  }
  return { ok: true, availableFrom, availableUntil };
}

/** وصف مختصر لنتيجة الإرسال لرسالة النجاح */
export function scheduleSummary(s: ScheduleState): string {
  const fmt = (v: string) =>
    new Date(v).toLocaleString("ar-SA", { dateStyle: "medium", timeStyle: "short" });
  const parts: string[] = [];
  if (s.mode === "later" && s.from) parts.push(`سيظهر للطالبات ${fmt(s.from)}`);
  if (s.until) parts.push(`ويُغلق ${fmt(s.until)}`);
  return parts.join(" ");
}

export function ScheduleFields({
  value,
  onChange,
  itemLabel = "الاختبار",
}: {
  value: ScheduleState;
  onChange: (v: ScheduleState) => void;
  itemLabel?: string;
}) {
  const min = nowLocal();
  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4" dir="rtl">
      <p className="text-sm font-semibold text-slate-800">موعد الإرسال</p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onChange({ ...value, mode: "now" })}
          className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
            value.mode === "now"
              ? "border-blue-600 bg-blue-600 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          إرسال الآن
        </button>
        <button
          type="button"
          onClick={() => onChange({ ...value, mode: "later" })}
          className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
            value.mode === "later"
              ? "border-blue-600 bg-blue-600 text-white"
              : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
          }`}
        >
          جدولة لوقت لاحق
        </button>
      </div>

      {value.mode === "later" && (
        <label className="block space-y-1">
          <span className="text-xs font-semibold text-slate-600">
            يظهر {itemLabel} للطالبات في:
          </span>
          <input
            type="datetime-local"
            min={min}
            value={value.from}
            onChange={(e) => onChange({ ...value, from: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </label>
      )}

      <label className="block space-y-1">
        <span className="text-xs font-semibold text-slate-600">
          إغلاق {itemLabel} تلقائياً في (اختياري):
        </span>
        <div className="flex gap-2">
          <input
            type="datetime-local"
            min={value.mode === "later" && value.from ? value.from : min}
            value={value.until}
            onChange={(e) => onChange({ ...value, until: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          {value.until && (
            <button
              type="button"
              onClick={() => onChange({ ...value, until: "" })}
              className="rounded-xl border border-slate-300 bg-white px-3 text-xs text-slate-600 hover:bg-slate-100"
            >
              مسح
            </button>
          )}
        </div>
      </label>
      <p className="text-xs text-slate-500">
        الأوقات حسب توقيت جهازك. لا يظهر {itemLabel} للطالبات قبل الموعد، ويختفي بعد وقت الإغلاق.
      </p>
    </div>
  );
}
