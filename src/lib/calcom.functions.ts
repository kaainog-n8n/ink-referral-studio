import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
  addDays,
  CAL_EVENT_TYPE_ID,
  CAL_TIME_ZONE,
  normalizeWhatsapp,
  SESSION_DURATIONS,
  toDateKey,
  type AvailabilityDay,
} from "@/lib/calcom";

const rangeSchema = z.object({
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
}).refine((value) => value.end > value.start && value.end <= addDays(value.start, 31), {
  message: "O período deve ter de 1 a 31 dias",
});

const bookingSchema = z.object({
  start: z.iso.datetime({ offset: true }),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  whatsapp: z.string().trim().min(8).max(24),
  address: z.string().trim().min(5).max(240),
  idea: z.string().trim().max(1000).optional(),
  duration: z.union(SESSION_DURATIONS.map((duration) => z.literal(duration))),
});

type CalKeys = { apiKey: string; connectionKey: string };
type CalBooking = { uid: string; start: string; end: string; status: string };

async function calcomRequest<T>(options: {
  keys: CalKeys;
  path: string;
  version: "2024-09-04" | "2026-02-25";
  method?: "GET" | "POST";
  body?: unknown;
}): Promise<T> {
  const { keys, path, version, method = "GET", body } = options;
  const response = await fetch(`https://connector-gateway.lovable.dev/calcom/${path}`, {
    method,
    redirect: "manual",
    headers: {
      Authorization: `Bearer ${keys.apiKey}`,
      "X-Connection-Api-Key": keys.connectionKey,
      "cal-api-version": version,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const responseBody = await response.text();
  if (!response.ok) {
    console.error(`Cal.com request failed [${response.status}]: ${responseBody}`);
    throw new Error(`Cal.com request failed [${response.status}]: ${responseBody}`);
  }
  const payload = JSON.parse(responseBody) as { status: string; data: T; error?: { message?: string } };
  if (payload.status === "error") {
    const message = payload.error?.message ?? "Unknown Cal.com error";
    console.error(`Cal.com request failed: ${message}`);
    throw new Error(message);
  }
  return payload.data;
}

async function fetchSlots(keys: CalKeys, start: string, end: string): Promise<AvailabilityDay[]> {
  const query = new URLSearchParams({
    eventTypeId: String(CAL_EVENT_TYPE_ID),
    start,
    end,
    timeZone: CAL_TIME_ZONE,
  });
  const data = await calcomRequest<Record<string, Array<{ start: string }>>>({
    keys,
    path: `slots?${query.toString()}`,
    version: "2024-09-04",
  });
  return Object.entries(data)
    .map(([date, slots]) => ({
      date,
      slots: slots.map((slot) => slot.start).filter((slot) => z.iso.datetime({ offset: true }).safeParse(slot).success),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export const getStudioAvailability = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => rangeSchema.parse(data))
  .handler(async ({ data }): Promise<{ days: AvailabilityDay[]; error?: string }> => {
    try {
      const apiKey = process.env["LOVABLE_API_KEY"];
      const connectionKey = process.env["CALCOM_CONNECTION_KEY"];
      if (!apiKey || !connectionKey) throw new Error("A conexão com o Cal.com não está configurada");
      return { days: await fetchSlots({ apiKey, connectionKey }, data.start, data.end) };
    } catch (error) {
      console.error(error);
      return { days: [], error: "Não foi possível carregar os horários agora. Tente novamente." };
    }
  });

export const createStudioBooking = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => bookingSchema.parse(data))
  .handler(async ({ data }): Promise<
    { ok: true; booking: CalBooking } | { ok: false; error: string }
  > => {
    try {
      const apiKey = process.env["LOVABLE_API_KEY"];
      const connectionKey = process.env["CALCOM_CONNECTION_KEY"];
      if (!apiKey || !connectionKey) throw new Error("A conexão com o Cal.com não está configurada");
      const keys = { apiKey, connectionKey };
      const whatsapp = normalizeWhatsapp(data.whatsapp);
      if (!whatsapp) return { ok: false, error: "Informe um WhatsApp brasileiro válido com DDD." };

      const selectedDate = toDateKey(new Date(data.start));
      const availableDays = await fetchSlots(keys, selectedDate, addDays(selectedDate, 1));
      const isAvailable = availableDays.some((day) => day.slots.includes(data.start));
      if (!isAvailable) {
        return { ok: false, error: "Esse horário acabou de ser reservado. Escolha outro horário." };
      }

      const booking = await calcomRequest<CalBooking>({
        keys,
        path: "bookings",
        version: "2026-02-25",
        method: "POST",
        body: {
          eventTypeId: CAL_EVENT_TYPE_ID,
          start: new Date(data.start).toISOString(),
          lengthInMinutes: data.duration,
          attendee: {
            name: data.name,
            email: data.email,
            phoneNumber: whatsapp,
            timeZone: CAL_TIME_ZONE,
            language: "pt-BR",
          },
          location: { type: "attendeeAddress", address: data.address },
          bookingFieldsResponses: {
            ...(data.idea ? { notes: data.idea } : {}),
          },
          metadata: { source: "ltk-studio-web", whatsapp },
        },
      });
      return { ok: true, booking };
    } catch (error) {
      console.error(error);
      return {
        ok: false,
        error: "Não foi possível concluir o agendamento. Confira os dados ou tente novamente pelo Cal.com.",
      };
    }
  });
