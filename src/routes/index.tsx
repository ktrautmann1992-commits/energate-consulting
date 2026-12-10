import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { z } from "zod";
import * as Accordion from "@radix-ui/react-accordion";
import {
  ArrowRight,
  BatteryCharging,
  Building2,
  Car,
  CalendarCheck,
  Check,
  ChevronDown,
  Factory,
  Gauge,
  Hotel,
  LineChart,
  Mail,
  MapPin,
  Phone,
  Receipt,
  Settings2,
  ShoppingCart,
  Store,
  Sun,
  type LucideIcon,
} from "lucide-react";
import heroImg from "@/assets/hero-cool.jpg";
import hero640 from "@/assets/hero-640.webp";
import hero1024 from "@/assets/hero-1024.webp";
import hero1600 from "@/assets/hero-1600.webp";
import { CountUp } from "@/components/site/CountUp";
import { Button } from "@/components/ui/button";
import { SiteLayout, ctaGhostDark, ctaPrimary } from "@/components/site/Layout";
import { Reveal } from "@/components/site/Reveal";
import {
  ADDRESS,
  BOOKING_URL,
  EMAIL,
  PHONE,
  faqs,
  industries,
  models,
  services,
  stats,
  steps,
} from "@/lib/content";
import { cn } from "@/lib/utils";

const TITLE = "Energiebeschaffung für Unternehmen | Saarland & RLP | EGC Energie";
const DESC =
  "Gewerbestrom und Gewerbegas günstiger beschaffen: EGC Energie aus Waldmohr prüft Netzentgelte und Stromsteuer und wählt den passenden Versorger – für Unternehmen im Saarland und in Rheinland-Pfalz.";

const ORG_JSON_LD = "{\"@context\": \"https://schema.org\", \"@type\": \"ProfessionalService\", \"@id\": \"https://egc-energie.de/#unternehmen\", \"name\": \"EGC Energie\", \"url\": \"https://egc-energie.de/\", \"logo\": \"https://egc-energie.de/apple-touch-icon.png\", \"image\": \"https://egc-energie.de/og-image.jpg\", \"description\": \"Unabhängiger Dienstleister in der Energiewirtschaft: Energiebeschaffung für Unternehmen, Prüfung von Netzentgelten und Energienebenkosten, Stromsteuer-Rückerstattung, Batteriespeicher und Smart Metering.\", \"founder\": {\"@type\": \"Person\", \"name\": \"Karsten Trautmann\"}, \"telephone\": \"+49 6373 8920114\", \"email\": \"anfrage@egc-energie.de\", \"address\": {\"@type\": \"PostalAddress\", \"streetAddress\": \"In den Erlenwiesen 11\", \"postalCode\": \"66914\", \"addressLocality\": \"Waldmohr\", \"addressRegion\": \"Rheinland-Pfalz\", \"addressCountry\": \"DE\"}, \"areaServed\": [{\"@type\": \"State\", \"name\": \"Saarland\"}, {\"@type\": \"State\", \"name\": \"Rheinland-Pfalz\"}], \"knowsAbout\": [\"Energiebeschaffung\", \"Gewerbestrom\", \"Gewerbegas\", \"Netzentgelte\", \"Stromsteuer-Rückerstattung\", \"Energienebenkosten\", \"Batteriespeicher\", \"Smart Metering\"]}";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://egc-energie.de/" },
      { property: "og:image", content: "https://egc-energie.de/og-image.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://egc-energie.de/og-image.jpg" },
    ],
    links: [{ rel: "canonical", href: "https://egc-energie.de/" }],
    scripts: [{ type: "application/ld+json", children: ORG_JSON_LD }],
  }),
  component: Index,
});

function onTabKey(
  e: KeyboardEvent<HTMLDivElement>,
  prefix: string,
  count: number,
  active: number,
  setActive: (i: number) => void,
) {
  const keys: Record<string, number> = {
    ArrowRight: (active + 1) % count,
    ArrowLeft: (active - 1 + count) % count,
    Home: 0,
    End: count - 1,
  };
  const next = keys[e.key];
  if (next === undefined) return;
  e.preventDefault();
  setActive(next);
  document.getElementById(`${prefix}-tab-${next}`)?.focus();
}

const icons: Record<string, LucideIcon> = {
  cart: ShoppingCart,
  receipt: Receipt,
  battery: BatteryCharging,
  sun: Sun,
  gauge: Gauge,
  chart: LineChart,
  factory: Factory,
  cog: Settings2,
  hotel: Hotel,
  store: Store,
  building: Building2,
  car: Car,
};

function SectionHead({
  title,
  text,
  light,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  light?: boolean;
}) {
  return (
    <Reveal className="max-w-3xl">
      <h2
        className={cn(
          "text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl",
          light && "text-on-dark",
        )}
      >
        {title}
      </h2>
      {text && (
        <p
          className={cn(
            "mt-5 text-lg leading-relaxed",
            light ? "text-on-dark-muted" : "text-muted-foreground",
          )}
        >
          {text}
        </p>
      )}
    </Reveal>
  );
}

function Index() {
  return (
    <SiteLayout>
      <Hero />
      <Services />
      <Procurement />
      <Industries />
      <Process />
      <About />
      <Faq />
      <Contact />
    </SiteLayout>
  );
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden bg-primary-deep">
      <picture>
        <source
          type="image/webp"
          srcSet={`${hero640} 640w, ${hero1024} 1024w, ${hero1600} 1600w`}
          sizes="100vw"
        />
        <img
          src={heroImg}
          alt=""
          width={1600}
          height={1104}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
        />
      </picture>
      <div className="absolute inset-0 bg-hero" />
      <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-20 sm:pt-28 lg:px-8 lg:pb-24 lg:pt-36">
        <Reveal className="max-w-3xl">
          <h1 className="text-4xl font-extrabold leading-[1.05] text-on-dark sm:text-5xl lg:text-6xl">
            Energie strategisch einkaufen.{" "}
            <span className="text-energy">Effizienz messbar steigern.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-on-dark-muted sm:text-xl">
            Als unabhängiger Dienstleister in der Energiewirtschaft betreuen wir Industrie,
            Mittelstand und Immobilienportfolios im Saarland und in Rheinland-Pfalz bei strategischem
            Energieeinkauf, Energienebenkosten, Batteriespeichern, PV-Großanlagen und Smart Metering
            — datenbasiert, unabhängig und planbar.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href={BOOKING_URL} target="_blank" rel="noopener" className={ctaPrimary}>
              <CalendarCheck className="size-5" /> Kostenloses Erstgespräch
            </a>
            <a href="#kontakt" className={ctaGhostDark}>
              Angebot anfragen <ArrowRight className="size-4" />
            </a>
          </div>
          <p className="mt-8 text-sm font-bold tracking-[0.3em] text-on-dark-muted">
            ENERGIE. EFFIZIENZ. ERFOLG.
          </p>
        </Reveal>
        <Reveal
          delay={150}
          className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-on-dark/15 bg-on-dark/15 lg:grid-cols-4"
        >
          {stats.map((s) => (
            <div key={s.label} className="bg-primary-deep/70 p-5 backdrop-blur sm:p-6">
              <p className="text-3xl font-extrabold text-on-dark sm:text-4xl">
                <CountUp value={s.value} />
              </p>
              <p className="mt-1 text-sm text-on-dark-muted">{s.label}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="leistungen" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
      <SectionHead
        eyebrow="Leistungen"
        title="Alles, was Ihre Energieabteilung leisten müsste"
        text="Energiebeschaffung für Unternehmen, dauerhaft statt projektweise: Marktbeobachtung, Ausschreibung von Gewerbestrom und Gewerbegas, Verträge, Fristen und Rechnungsprüfung in einer Hand."
      />
      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {services.map((s, i) => {
          const Icon = icons[s.icon] ?? Gauge;
          return (
            <Reveal key={s.title} delay={(i % 3) * 80}>
              <article className="group flex h-full flex-col rounded-2xl border border-border bg-card p-7 shadow-card transition hover:-translate-y-1 hover:shadow-lift">
                <h3 className="flex items-start gap-3 text-xl font-bold">
                  <Icon className="mt-0.5 size-6 shrink-0 text-energy-strong" aria-hidden="true" />
                  {s.title}
                </h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">{s.text}</p>
                <ul className="mt-6 space-y-2.5 border-t border-border pt-5 text-sm font-medium">
                  {s.points.map((p) => (
                    <li key={p} className="flex gap-2.5">
                      <Check className="mt-0.5 size-4 shrink-0 text-energy-strong" />
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

function Procurement() {
  const [active, setActive] = useState(2);
  const m = models[active];
  if (!m) return null;
  return (
    <section id="beschaffung" className="bg-deep py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHead
          light
          eyebrow="Energiebeschaffung"
          title="Viele Modelle. Ein klarer Plan."
          text="Wir stellen aus Festpreis, Spotmarkt, Tranchen und PPA den Beschaffungsmix zusammen, der zu Ihrem Lastgang, Ihrem Risikoprofil und Ihren Nachhaltigkeitszielen passt – und bewirtschaften ihn für Sie beim passenden Versorger."
        />
        <div
          role="tablist"
          aria-label="Beschaffungsmodelle"
          onKeyDown={(e) => onTabKey(e, "modell", models.length, active, setActive)}
          className="mt-10 flex gap-2 overflow-x-auto pb-2"
        >
          {models.map((x, i) => (
            <Button
              variant="ghost"
              key={x.key}
              id={`modell-tab-${i}`}
              role="tab"
              aria-selected={i === active}
              aria-controls="modell-panel"
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={cn(
                "min-h-12 shrink-0 rounded-full px-5 text-sm font-bold transition",
                i === active
                  ? "bg-energy text-energy-foreground"
                  : "border border-on-dark/25 text-on-dark hover:bg-on-dark/10",
              )}
            >
              {x.key}
            </Button>
          ))}
        </div>
        <div
          key={m.key}
          id="modell-panel"
          role="tabpanel"
          aria-labelledby={`modell-tab-${active}`}
          className="mt-8 grid gap-6 rounded-3xl bg-card p-7 text-card-foreground shadow-lift animate-in fade-in duration-500 sm:p-10 lg:grid-cols-[1.2fr_1fr_1fr]"
        >
          <div>
            <h3 className="text-2xl font-extrabold">{m.title}</h3>
            <p className="mt-4 leading-relaxed text-muted-foreground">{m.text}</p>
            <a href={BOOKING_URL} target="_blank" rel="noopener" className={cn(ctaPrimary, "mt-7")}>
              Strategiegespräch vereinbaren
            </a>
          </div>
          {[
            ["Für wen geeignet", m.forWhom],
            ["Ihre Vorteile", m.benefits],
          ].map(([h, list]) => (
            <div key={h as string} className="rounded-2xl bg-secondary p-6">
              <p className="eyebrow">{h as string}</p>
              <ul className="mt-4 space-y-3 text-sm font-medium">
                {(list as string[]).map((t) => (
                  <li key={t} className="flex gap-2.5">
                    <Check className="mt-0.5 size-4 shrink-0 text-energy-strong" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Industries() {
  const [active, setActive] = useState(1);
  const startedCounters = useRef(new Set<string>());
  const ind = industries[active];
  if (!ind) return null;
  return (
    <section id="branchen" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
      <SectionHead
        eyebrow="Branchen"
        title="Ihre Branche, Ihre Herausforderungen"
        text="Ob Produktionsbetrieb, Hotel, Bäckerei oder Hausverwaltung: Wählen Sie Ihren Bereich — dahinter liegt jeweils eine eigene Seite mit Angebotsanfrage und Checkliste."
      />
      <div
        className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
        role="tablist"
        aria-label="Branchen"
        onKeyDown={(e) => onTabKey(e, "branche", industries.length, active, setActive)}
      >
        {industries.map((x, i) => {
          const Icon = icons[x.icon] ?? Factory;
          return (
            <Button
              variant="ghost"
              key={x.key}
              id={`branche-tab-${i}`}
              role="tab"
              aria-selected={i === active}
              aria-controls="branche-panel"
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={cn(
                "flex h-auto min-h-28 whitespace-normal flex-col items-start justify-between gap-3 rounded-2xl border p-4 text-left text-sm font-bold transition",
                i === active
                  ? "border-energy bg-energy text-energy-foreground shadow-lift hover:bg-energy hover:text-energy-foreground"
                  : "border-border bg-card hover:border-energy/40 hover:shadow-card",
              )}
            >
              <Icon
                aria-hidden="true"
                className={cn(
                  "size-6",
                  i === active ? "text-energy-foreground" : "text-energy-strong",
                )}
              />
              {x.key}
            </Button>
          );
        })}
      </div>
      <div
        key={ind.key}
        id="branche-panel"
        role="tabpanel"
        aria-labelledby={`branche-tab-${active}`}
        className="mt-6 grid gap-8 rounded-3xl border border-border bg-card p-7 shadow-card animate-in fade-in duration-500 sm:p-10 lg:grid-cols-2"
      >
        <div>
          <h3 className="text-2xl font-extrabold">{ind.subtitle}</h3>
          <p className="mt-4 leading-relaxed text-muted-foreground">{ind.text}</p>
          <div className="mt-7 inline-flex max-w-full flex-wrap items-baseline gap-3 rounded-2xl bg-accent px-5 py-4">
            <span className="text-3xl font-extrabold text-energy-strong">
              <CountUp
                value={ind.kpi}
                animate={!startedCounters.current.has(ind.key)}
                onStart={() => {
                  startedCounters.current.add(ind.key);
                }}
              />
            </span>
            <span className="text-sm font-medium text-accent-foreground">{ind.kpiLabel}</span>
          </div>
          <div className="mt-7">
            <a href={ind.url} target="_blank" rel="noopener" className={ctaPrimary}>
              Angebot anfragen <ArrowRight className="size-4" />
            </a>
          </div>
        </div>
        <div className="rounded-2xl bg-secondary p-6 sm:p-8">
          <p className="eyebrow">Typische Themen</p>
          <ul className="mt-5 space-y-4">
            {ind.topics.map((t) => (
              <li key={t} className="flex gap-3 font-medium">
                <Check className="mt-0.5 size-5 shrink-0 text-energy-strong" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section id="ablauf" className="bg-secondary py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHead eyebrow="Ablauf" title="So starten wir gemeinsam" />
        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="absolute left-6 top-6 h-[calc(100%-3rem)] w-px bg-primary/20 lg:left-6 lg:right-6 lg:h-px lg:w-auto"
          />
          <ol className="relative grid gap-8 lg:grid-cols-4 lg:gap-6">
            {steps.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={i * 100} className="relative flex gap-5 lg:flex-col">
                  <span
                    aria-hidden="true"
                    className="relative z-10 grid size-12 shrink-0 place-items-center rounded-full bg-energy text-base font-extrabold text-energy-foreground"
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-xl font-bold">
                      <span className="sr-only">Schritt {i + 1}: </span>
                      {s.title}
                    </h3>
                    <p className="mt-2 leading-relaxed text-muted-foreground">{s.text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
        <Reveal className="mt-12">
          <a href={BOOKING_URL} target="_blank" rel="noopener" className={ctaPrimary}>
            <CalendarCheck className="size-5" /> 30-Minuten-Termin buchen
          </a>
        </Reveal>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="ueber-uns" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <SectionHead
          eyebrow="Über uns"
          title="EGC Energie aus Waldmohr — Ihr Dienstleister in der Energiewirtschaft"
          text="Von Waldmohr aus betreuen wir Unternehmen im Saarland und in Rheinland-Pfalz, etwa rund um Homburg, Saarbrücken, Kaiserslautern, Zweibrücken und Pirmasens. Wir arbeiten dauerhaft für Sie, nicht projektweise: Marktbeobachtung, Beschaffung, Verträge, Fristen und Rechnungsprüfung in einer Hand."
        />
        <Reveal delay={120}>
          <div className="rounded-3xl bg-deep p-8 text-on-dark shadow-lift sm:p-10">
            <MapPin className="size-7 text-energy" />
            <p className="mt-5 text-xl font-bold">{ADDRESS.person}</p>
            <p className="mt-1 text-on-dark-muted">
              {ADDRESS.street}, {ADDRESS.city}
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-on-dark/15 pt-6">
              {stats.slice(0, 4).map((s) => (
                <div key={s.label}>
                  <p className="text-2xl font-extrabold">
                    <CountUp value={s.value} />
                  </p>
                  <p className="text-sm text-on-dark-muted">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="fragen" className="border-t border-border py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[1fr_1.5fr] lg:px-8">
        <SectionHead eyebrow="Häufige Fragen" title="Kurz beantwortet" />
        <Reveal>
          <Accordion.Root
            type="single"
            collapsible
            className="divide-y divide-border rounded-2xl border border-border bg-card shadow-card"
          >
            {faqs.map((f) => (
              <Accordion.Item key={f.q} value={f.q}>
                <Accordion.Header>
                  <Accordion.Trigger className="group flex min-h-16 w-full items-center justify-between gap-4 px-6 py-4 text-left text-lg font-bold">
                    {f.q}
                    <ChevronDown className="size-5 shrink-0 text-energy-strong transition group-data-[state=open]:rotate-180" />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="overflow-hidden px-6 pb-5 leading-relaxed text-muted-foreground data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                  {f.a}
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </Reveal>
      </div>
    </section>
  );
}

const schema = z.object({
  name: z.string().trim().min(1, "Bitte Namen angeben").max(100),
  betrieb: z.string().trim().max(150).optional(),
  email: z.string().trim().email("Bitte gültige E-Mail angeben").max(255),
  telefon: z.string().trim().max(40).optional(),
  nachricht: z.string().trim().max(2000).optional(),
});

const field =
  "mt-1.5 block min-h-12 w-full rounded-xl border border-input bg-background px-4 text-base outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/30";

function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      setErrors(
        Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])),
      );
      return;
    }
    setErrors({});
    setStatus("sending");
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, _subject: "Angebotsanfrage über egc-energie.de" }),
      });
      if (!res.ok) throw new Error();
      setStatus("ok");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="kontakt" className="bg-deep py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[1fr_1.3fr] lg:px-8">
        <div>
          <SectionHead light eyebrow="Kontakt" title="Sprechen wir über Ihre Energiekosten" />
          <Reveal className="mt-10 space-y-5 text-on-dark">
            <p className="font-bold">{ADDRESS.company}</p>
            <p className="flex gap-3 text-on-dark-muted">
              <MapPin className="size-5 shrink-0 text-energy" />
              <span>
                {ADDRESS.person}
                <br />
                {ADDRESS.street}
                <br />
                {ADDRESS.city}
              </span>
            </p>
            <a
              href={`mailto:${EMAIL}`}
              className="flex min-h-12 items-center gap-3 font-semibold hover:text-energy"
            >
              <Mail className="size-5 text-energy" />
              {EMAIL}
            </a>
            {PHONE && (
              <a
                href={`tel:${PHONE.tel}`}
                className="flex min-h-12 items-center gap-3 font-semibold hover:text-energy"
              >
                <Phone className="size-5 text-energy" />
                {PHONE.display}
              </a>
            )}
            <a href={BOOKING_URL} target="_blank" rel="noopener" className={cn(ctaPrimary, "mt-2")}>
              <CalendarCheck className="size-5" /> 30-Minuten-Termin buchen
            </a>
          </Reveal>
          <Reveal className="mt-12">
            <p className="eyebrow text-energy">Branchenseiten</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {industries.map((i) => (
                <a
                  key={i.key}
                  href={i.url}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-11 items-center rounded-full border border-on-dark/25 px-4 text-sm font-semibold text-on-dark hover:bg-on-dark/10"
                >
                  {i.key} →
                </a>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal>
          <form
            onSubmit={onSubmit}
            noValidate
            className="rounded-3xl bg-card p-6 text-card-foreground shadow-lift sm:p-10"
          >
            <h3 className="text-2xl font-extrabold">Angebot anfragen</h3>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold sm:col-span-2">
                Ihre Branche
                <select name="branche" className={field} defaultValue="Industrie">
                  {industries.map((i) => (
                    <option key={i.key}>{i.key}</option>
                  ))}
                  <option>Andere Branche</option>
                </select>
              </label>
              <label className="text-sm font-semibold">
                Name *
                <input
                  name="name"
                  autoComplete="name"
                  className={field}
                  required
                  aria-invalid={!!errors["name"]}
                  aria-describedby={errors["name"] ? "name-error" : undefined}
                />
                {errors["name"] && (
                  <span id="name-error" className="mt-1 block text-destructive">{errors["name"]}</span>
                )}
              </label>
              <label className="text-sm font-semibold">
                Betrieb
                <input name="betrieb" autoComplete="organization" className={field} />
              </label>
              <label className="text-sm font-semibold">
                E-Mail *
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  className={field}
                  required
                  aria-invalid={!!errors["email"]}
                  aria-describedby={errors["email"] ? "email-error" : undefined}
                />
                {errors["email"] && (
                  <span id="email-error" className="mt-1 block text-destructive">{errors["email"]}</span>
                )}
              </label>
              <label className="text-sm font-semibold">
                Telefon
                <input name="telefon" type="tel" autoComplete="tel" className={field} />
              </label>
              <label className="text-sm font-semibold">
                Stromverbrauch pro Jahr
                <input
                  name="strom"
                  inputMode="numeric"
                  placeholder="250.000 kWh"
                  className={field}
                />
              </label>
              <label className="text-sm font-semibold">
                Erdgasverbrauch pro Jahr
                <input name="gas" inputMode="numeric" placeholder="400.000 kWh" className={field} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">
                Vertragsbindung bis (optional)
                <input name="vertragsbindung" type="date" className={field} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">
                Ihre Nachricht (optional)
                <textarea name="nachricht" rows={4} className={cn(field, "py-3")} />
              </label>
            </div>
            <button
              type="submit"
              disabled={status === "sending"}
              className={cn(ctaPrimary, "mt-7 w-full disabled:opacity-60")}
            >
              {status === "sending" ? "Wird gesendet …" : "Angebot anfragen"}
            </button>
            <div aria-live="polite" className="mt-4 text-sm font-semibold">
              {status === "ok" && (
                <p className="text-primary">
                  Vielen Dank – wir melden uns innerhalb eines Werktags.
                </p>
              )}
              {status === "error" && (
                <p className="text-destructive">
                  Senden fehlgeschlagen. Bitte schreiben Sie uns an {EMAIL}.
                </p>
              )}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Alternativ direkt einen Termin wählen:{" "}
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener"
                className="font-semibold text-primary underline underline-offset-4"
              >
                30-Minuten-Erstgespräch buchen
              </a>
              .
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Pflicht sind Name und E-Mail. Wir antworten innerhalb eines Werktags.
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
