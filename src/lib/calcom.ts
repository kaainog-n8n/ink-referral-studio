export const CAL_EVENT_TYPE_ID = 8119792;
export const CAL_EVENT_URL = "https://cal.com/kairos-4har2p/ltk-studio-tattoo";
export const CAL_TIME_ZONE = "America/Sao_Paulo";
export const SESSION_DURATIONS = [90, 120, 180, 240] as const;

export type AvailabilityRange = { start: string; end: string };
export type AvailabilityDay = { date: string; slots: string[] };

export function toDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: CAL_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function addDays(dateKey: string, amount: number): string {
  const date = new Date(`${dateKey}T12:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function getInitialAvailabilityRange(now = new Date()): AvailabilityRange {
  const start = toDateKey(now);
  return { start, end: addDays(start, 21) };
}

export function normalizeWhatsapp(value: string): string | null {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = digits.slice(1);
  if (digits.length === 10 || digits.length === 11) digits = `55${digits}`;
  if (!/^55\d{10,11}$/.test(digits)) return null;
  return `+${digits}`;
}

export function isStudioCalEvent(eventTypeId: number | undefined): boolean {
  return eventTypeId === CAL_EVENT_TYPE_ID;
}

export function mapCalAppointmentStatus(
  trigger: "BOOKING_CREATED" | "BOOKING_REQUESTED" | "BOOKING_RESCHEDULED" | "BOOKING_CANCELLED" | "BOOKING_REJECTED",
  calStatus?: string,
): "pending" | "confirmed" | "declined" | "cancelled" {
  if (trigger === "BOOKING_CANCELLED") return "cancelled";
  if (trigger === "BOOKING_REJECTED") return "declined";
  if (trigger === "BOOKING_REQUESTED" || calStatus === "pending") return "pending";
  return "confirmed";
}

export function calWebhookEventId(trigger: string, uid: string, startTime: string): string {
  return `${trigger}:${uid}:${startTime}`;
}

export function formatSessionDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours}h${String(remainder).padStart(2, "0")}` : `${hours}h`;
}
