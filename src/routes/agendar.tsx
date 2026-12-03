import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CalendarDays, Check, Clock3, ExternalLink, LoaderCircle } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Lily, StarDivider } from "@/components/ltk/ornaments";
import { Page } from "@/components/ltk/Page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  CAL_EVENT_URL,
  CAL_TIME_ZONE,
  formatSessionDuration,
  getInitialAvailabilityRange,
  SESSION_DURATIONS,
  type AvailabilityRange,
} from "@/lib/calcom";
import { createStudioBooking, getStudioAvailability } from "@/lib/calcom.functions";
import { cn } from "@/lib/utils";

function studioAvailabilityQuery(range: AvailabilityRange) {
  return queryOptions({
    queryKey: ["studio-availability", range.start, range.end],
    queryFn: () => getStudioAvailability({ data: range }),
    staleTime: 60_000,
  });
}

export const Route = createFileRoute("/agendar")({
  head: () => ({
    meta: [
      { title: "Agendar — LTK Tattoo Studio" },
      { name: "description", content: "Escolha a duração da tatuagem e reserve um horário disponível no LTK Tattoo Studio." },
      { property: "og:title", content: "Agendar — LTK Tattoo Studio" },
      { property: "og:description", content: "Escolha a duração da tatuagem e reserve um horário disponível no LTK Tattoo Studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    const range = getInitialAvailabilityRange();
    await context.queryClient.ensureQueryData(studioAvailabilityQuery(range));
    return { range };
  },
  component: Agendar,
  errorComponent: () => (
    <Page title="Agendar">
      <p className="text-sm text-muted-foreground">Não foi possível abrir a agenda agora. Atualize a página para tentar de novo.</p>
    </Page>
  ),
  notFoundComponent: () => (
    <Page title="Agendar">
      <p className="text-sm text-muted-foreground">Página não encontrada.</p>
    </Page>
  ),
});

const dayFormatter = new Intl.DateTimeFormat("pt-BR", { weekday: "short", timeZone: "UTC" });
const dayNumberFormatter = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", timeZone: "UTC" });
const monthFormatter = new Intl.DateTimeFormat("pt-BR", { month: "short", timeZone: "UTC" });
const timeFormatter = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: CAL_TIME_ZONE,
});
const confirmationFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: CAL_TIME_ZONE,
});

function dateFromKey(date: string) {
  return new Date(`${date}T12:00:00.000Z`);
}

function Agendar() {
  const { range } = Route.useLoaderData();
  const availability = useSuspenseQuery(studioAvailabilityQuery(range));
  const createBooking = useServerFn(createStudioBooking);
  const availableDays = availability.data.days.filter((day) => day.slots.length > 0);
  const [selectedDate, setSelectedDate] = useState(availableDays[0]?.date ?? "");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [duration, setDuration] = useState<number>(120);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<{ start: string; duration: number } | null>(null);
  const selectedDay = availableDays.find((day) => day.date === selectedDate);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedSlot) {
      setError("Escolha um dia e um horário disponíveis.");
      return;
    }
    setError("");
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    const result = await createBooking({
      data: {
        start: selectedSlot,
        duration,
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        whatsapp: String(form.get("whatsapp") ?? ""),
        address: String(form.get("address") ?? ""),
        idea: String(form.get("idea") ?? ""),
      },
    });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      void availability.refetch();
      return;
    }
    setConfirmation({ start: result.booking.start, duration });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (confirmation) {
    return (
      <Page title="Horário reservado" subtitle="Sua ideia já tem um lugar na agenda.">
        <section className="rounded-3xl border border-border bg-card p-7 text-center shadow-soft">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary text-foreground">
            <Check className="size-7" aria-hidden />
          </span>
          <Lily className="mx-auto mt-5 size-16 text-primary" />
          <h2 className="mt-4 text-2xl">Até logo!</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {confirmationFormatter.format(new Date(confirmation.start))}, com duração de {formatSessionDuration(confirmation.duration)}.
          </p>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            O Cal.com enviará a confirmação e os links para remarcar ou cancelar por e-mail.
          </p>
          <Button className="tap mt-6 w-full rounded-full bg-ink text-ink-foreground hover:bg-ink/90" onClick={() => {
            setConfirmation(null);
            setSelectedSlot("");
            void availability.refetch();
          }}>
            Fazer outro agendamento
          </Button>
        </section>
      </Page>
    );
  }

  return (
    <Page title="Agendar" subtitle="Escolha um horário para sua sessão.">
      <section className="rounded-3xl border border-border bg-card p-5 shadow-soft">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary">
            <Lily className="size-8 text-foreground" />
          </span>
          <div>
            <p className="tracking-studio text-[11px] text-muted-foreground">Sessão de tatuagem</p>
            <h2 className="mt-1 text-xl">LTK Studio Tattoo</h2>
            <p className="mt-1 text-sm text-muted-foreground">Conte sua ideia e vamos eternizar a arte escolhida.</p>
          </div>
        </div>
        <StarDivider className="my-5" />
        <Label>Quanto tempo você precisa?</Label>
        <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label="Duração da sessão">
          {SESSION_DURATIONS.map((minutes) => (
            <button
              key={minutes}
              type="button"
              aria-pressed={duration === minutes}
              onClick={() => setDuration(minutes)}
              className={cn(
                "tap rounded-xl border text-sm font-medium transition-colors",
                duration === minutes ? "border-ink bg-ink text-ink-foreground" : "border-border bg-background hover:bg-secondary",
              )}
            >
              {formatSessionDuration(minutes)}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-6" aria-labelledby="horarios-title">
        <div className="flex items-center gap-2">
          <CalendarDays className="size-5" aria-hidden />
          <h2 id="horarios-title" className="text-xl">Dias e horários</h2>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Horário de São Paulo</p>

        {availability.data.error ? (
          <div className="mt-4 rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">
            <p>{availability.data.error}</p>
            <Button variant="outline" className="tap mt-3" onClick={() => void availability.refetch()}>Tentar novamente</Button>
          </div>
        ) : availableDays.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">
            Não há horários livres nos próximos 21 dias. Você pode ver outras datas diretamente no Cal.com.
          </div>
        ) : (
          <>
            <div className="mt-4 flex gap-2 overflow-x-auto pb-3" aria-label="Dias disponíveis">
              {availableDays.map((day) => (
                <button
                  key={day.date}
                  type="button"
                  aria-pressed={selectedDate === day.date}
                  onClick={() => {
                    setSelectedDate(day.date);
                    setSelectedSlot("");
                  }}
                  className={cn(
                    "tap flex min-w-16 flex-col items-center rounded-2xl border px-3 py-2 transition-colors",
                    selectedDate === day.date ? "border-ink bg-ink text-ink-foreground" : "border-border bg-card hover:bg-secondary",
                  )}
                >
                  <span className="text-[11px] uppercase">{dayFormatter.format(dateFromKey(day.date)).replace(".", "")}</span>
                  <span className="text-xl font-semibold">{dayNumberFormatter.format(dateFromKey(day.date))}</span>
                  <span className="text-[11px] uppercase">{monthFormatter.format(dateFromKey(day.date)).replace(".", "")}</span>
                </button>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2" aria-label="Horários disponíveis">
              {selectedDay?.slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  aria-pressed={selectedSlot === slot}
                  onClick={() => setSelectedSlot(slot)}
                  className={cn(
                    "tap rounded-xl border text-sm font-medium transition-colors",
                    selectedSlot === slot ? "border-primary bg-secondary text-secondary-foreground" : "border-border bg-card hover:bg-secondary",
                  )}
                >
                  {timeFormatter.format(new Date(slot))}
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <StarDivider />
        <div>
          <h2 className="text-xl">Seus dados</h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">Use o mesmo e-mail do seu cadastro para a sessão aparecer no app.</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="name">Nome completo</Label>
          <Input id="name" name="name" autoComplete="name" required minLength={2} maxLength={120} className="tap bg-card" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required maxLength={160} className="tap bg-card" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="whatsapp">WhatsApp com DDD</Label>
          <Input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 99999-9999" required maxLength={24} className="tap bg-card" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="address">Endereço da sessão</Label>
          <Input id="address" name="address" autoComplete="street-address" placeholder="Rua, número, bairro e cidade" required minLength={5} maxLength={240} className="tap bg-card" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="idea">Sua ideia <span className="font-normal text-muted-foreground">(opcional)</span></Label>
          <Textarea id="idea" name="idea" rows={4} maxLength={1000} placeholder="Conte o que você imagina para essa tatuagem." className="resize-none bg-card" />
        </div>

        {error && <p role="alert" className="rounded-xl border border-destructive/30 bg-card p-3 text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={submitting || !selectedSlot} className="tap w-full rounded-full bg-ink text-ink-foreground hover:bg-ink/90">
          {submitting ? <LoaderCircle className="animate-spin" aria-hidden /> : <Clock3 aria-hidden />}
          {submitting ? "Reservando..." : "Confirmar agendamento"}
        </Button>
        <p className="text-center text-xs leading-5 text-muted-foreground">
          Ao confirmar, o Cal.com enviará e-mails para você e para o estúdio.
        </p>
      </form>

      <a href={CAL_EVENT_URL} target="_blank" rel="noreferrer" className="tap mt-5 flex items-center justify-center gap-2 text-sm text-muted-foreground underline underline-offset-4">
        Abrir a agenda diretamente no Cal.com <ExternalLink className="size-4" aria-hidden />
      </a>
    </Page>
  );
}
