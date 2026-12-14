import { z } from "zod"

/**
 * جدولة مشاركة الألعاب والاختبارات.
 * availableFrom: وقت بداية الظهور للطالبات (null = فوراً)
 * availableUntil: وقت الإغلاق (null = بلا نهاية)
 */

const optionalDate = z
  .union([z.string().datetime({ offset: true }), z.null()])
  .optional()

export const scheduleFieldsSchema = {
  availableFrom: optionalDate,
  availableUntil: optionalDate,
}

export type ScheduleInput = {
  availableFrom?: string | null
  availableUntil?: string | null
}

/** يحوّل مدخلات الجدولة إلى قيم قاعدة البيانات، أو يُرجع رسالة خطأ */
export function parseSchedule(
  input: ScheduleInput
): { ok: true; availableFrom: Date | null; availableUntil: Date | null } | { ok: false; error: string } {
  const from = input.availableFrom ? new Date(input.availableFrom) : null
  const until = input.availableUntil ? new Date(input.availableUntil) : null
  if (from && until && until <= from) {
    return { ok: false, error: "وقت الإغلاق يجب أن يكون بعد وقت البداية" }
  }
  if (until && until <= new Date()) {
    return { ok: false, error: "وقت الإغلاق يجب أن يكون في المستقبل" }
  }
  return { ok: true, availableFrom: from, availableUntil: until }
}

/** شرط Prisma: المشاركات المتاحة الآن فقط */
export function activeShareWhere(now: Date = new Date()) {
  return {
    AND: [
      { OR: [{ availableFrom: null }, { availableFrom: { lte: now } }] },
      { OR: [{ availableUntil: null }, { availableUntil: { gt: now } }] },
    ],
  }
}

export type ShareStatus = "active" | "scheduled" | "closed"

export function getShareStatus(
  share: { availableFrom?: Date | string | null; availableUntil?: Date | string | null },
  now: Date = new Date()
): ShareStatus {
  const from = share.availableFrom ? new Date(share.availableFrom) : null
  const until = share.availableUntil ? new Date(share.availableUntil) : null
  if (from && from > now) return "scheduled"
  if (until && until <= now) return "closed"
  return "active"
}
