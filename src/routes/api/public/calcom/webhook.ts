import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import {
  calWebhookEventId,
  isStudioCalEvent,
  mapCalAppointmentStatus,
} from "@/lib/calcom";
import type { Json } from "@/integrations/supabase/types";

const webhookSchema = z.object({
  triggerEvent: z.enum([
    "BOOKING_CREATED",
    "BOOKING_REQUESTED",
    "BOOKING_RESCHEDULED",
    "BOOKING_CANCELLED",
    "BOOKING_REJECTED",
  ]),
  createdAt: z.string().optional(),
  payload: z.object({
    uid: z.string().min(1).max(200),
    startTime: z.iso.datetime({ offset: true }),
    endTime: z.iso.datetime({ offset: true }),
    eventTypeId: z.number().int().optional(),
    status: z.string().max(50).optional(),
    rescheduleUid: z.string().max(200).nullish(),
    attendees: z.array(z.object({
      email: z.string().email().optional(),
    }).passthrough()).max(20).optional(),
  }).passthrough(),
}).passthrough();

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let index = 0; index < a.length; index += 1) {
    difference |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return difference === 0;
}

async function verifySignature(rawBody: string, signature: string, secret: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signed = await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody));
  const expected = Array.from(new Uint8Array(signed), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return constantTimeEqual(expected, signature.toLowerCase());
}

export const Route = createFileRoute("/api/public/calcom/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["CALCOM_WEBHOOK_SECRET"];
        if (!secret) {
          console.error("CALCOM_WEBHOOK_SECRET is not configured");
          return Response.json({ error: "Webhook não configurado" }, { status: 503 });
        }

        const rawBody = await request.text();
        if (rawBody.length > 1_000_000) return Response.json({ error: "Payload muito grande" }, { status: 413 });
        const signature = request.headers.get("x-cal-signature-256");
        if (!signature || !(await verifySignature(rawBody, signature, secret))) {
          return Response.json({ error: "Assinatura inválida" }, { status: 401 });
        }

        let parsed: z.infer<typeof webhookSchema>;
        try {
          parsed = webhookSchema.parse(JSON.parse(rawBody));
        } catch {
          return Response.json({ error: "Payload inválido" }, { status: 400 });
        }

        if (!isStudioCalEvent(parsed.payload.eventTypeId)) {
          return Response.json({ received: true, ignored: true });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { triggerEvent, payload } = parsed;
        const eventId = calWebhookEventId(triggerEvent, payload.uid, payload.startTime);
        const status = mapCalAppointmentStatus(triggerEvent, payload.status);

        try {
          const { error: eventError } = await supabaseAdmin.from("webhook_events").upsert({
            provider: "calcom",
            event_id: eventId,
            payload: parsed as unknown as Json,
          }, { onConflict: "provider,event_id", ignoreDuplicates: true });
          if (eventError) throw eventError;

          if (triggerEvent === "BOOKING_CANCELLED" || triggerEvent === "BOOKING_REJECTED") {
            const { error } = await supabaseAdmin.from("appointments").update({ status })
              .eq("cal_booking_uid", payload.uid);
            if (error) throw error;
          } else {
            let linkedExisting = false;
            if (triggerEvent === "BOOKING_RESCHEDULED" && payload.rescheduleUid) {
              const { data: oldRows, error: oldError } = await supabaseAdmin.from("appointments")
                .update({
                  cal_booking_uid: payload.uid,
                  starts_at: payload.startTime,
                  ends_at: payload.endTime,
                  status,
                })
                .eq("cal_booking_uid", payload.rescheduleUid)
                .select("id");
              if (oldError) throw oldError;
              linkedExisting = (oldRows?.length ?? 0) > 0;
            }

            if (!linkedExisting) {
              const email = payload.attendees?.find((attendee) => attendee.email)?.email;
              if (email) {
                const { data: profiles, error: profileError } = await supabaseAdmin.from("profiles")
                  .select("id").ilike("email", email).limit(1);
                if (profileError) throw profileError;
                const profile = profiles?.[0];
                if (profile) {
                  const { error } = await supabaseAdmin.from("appointments").upsert({
                    user_id: profile.id,
                    cal_booking_uid: payload.uid,
                    type: "sessao",
                    starts_at: payload.startTime,
                    ends_at: payload.endTime,
                    status,
                  }, { onConflict: "cal_booking_uid" });
                  if (error) throw error;
                }
              }
            }
          }

          const { error: processedError } = await supabaseAdmin.from("webhook_events")
            .update({ processed_at: new Date().toISOString() })
            .eq("provider", "calcom").eq("event_id", eventId);
          if (processedError) throw processedError;
          return Response.json({ received: true });
        } catch (error) {
          console.error("Cal.com webhook processing failed", error);
          return Response.json({ error: "Não foi possível processar o evento" }, { status: 500 });
        }
      },
    },
  },
});
