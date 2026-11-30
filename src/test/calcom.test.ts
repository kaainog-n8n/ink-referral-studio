import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  calWebhookEventId,
  isStudioCalEvent,
  mapCalAppointmentStatus,
  normalizeWhatsapp,
} from "@/lib/calcom";

describe("Cal.com booking rules", () => {
  it("accepts a Brazilian WhatsApp with DDD and normalizes it to international format", () => {
    expect(normalizeWhatsapp("(11) 99999-9999")).toBe("+5511999999999");
  });

  it("rejects a WhatsApp without a valid Brazilian DDD and number", () => {
    expect(normalizeWhatsapp("1234")).toBeNull();
  });

  it("accepts slots in the São Paulo offset returned by Cal.com", () => {
    expect(z.iso.datetime({ offset: true }).safeParse("2026-12-01T09:00:00.000-03:00").success).toBe(true);
    expect(new Date("2026-12-01T09:00:00.000-03:00").toISOString()).toBe("2026-12-01T12:00:00.000Z");
  });

  it("processes only the LTK Studio Tattoo event", () => {
    expect(isStudioCalEvent(8119792)).toBe(true);
    expect(isStudioCalEvent(4965958)).toBe(false);
  });

  it("marks a requested booking as pending", () => {
    expect(mapCalAppointmentStatus("BOOKING_REQUESTED", "pending")).toBe("pending");
  });

  it("marks a cancelled booking as cancelled", () => {
    expect(mapCalAppointmentStatus("BOOKING_CANCELLED", "cancelled")).toBe("cancelled");
  });

  it("distinguishes creation and cancellation events for the same booking", () => {
    const created = calWebhookEventId("BOOKING_CREATED", "booking-uid", "2027-01-10T12:00:00.000Z");
    const cancelled = calWebhookEventId("BOOKING_CANCELLED", "booking-uid", "2027-01-10T12:00:00.000Z");
    expect(created).not.toBe(cancelled);
  });
});
