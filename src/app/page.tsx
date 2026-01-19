import AppointmentAgent from "@/components/AppointmentAgent";
import {
  clinicHighlights,
  clinicServices,
  providers,
} from "@/lib/clinic-data";
import { CalendarClock, ShieldCheck, Sparkles } from "lucide-react";

export default function Home() {
  const providerCount = providers.length;
  const serviceCount = clinicServices.length;

  return (
    <main className="relative min-h-screen bg-gradient-to-br from-emerald-50 via-white to-cyan-50 pb-24">
      <div className="absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(circle_at_top,rgba(16,185,129,0.25),rgba(255,255,255,0))]" />
      <section className="mx-auto flex max-w-6xl flex-col gap-16 px-6 pb-12 pt-20 lg:px-8">
        <header className="grid gap-12 lg:grid-cols-[1.05fr,0.95fr] lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">
              <Sparkles className="h-4 w-4" />
              Harborview Integrative Clinic
            </span>
            <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl">
              Intelligent appointment coordination that feels personal.
            </h1>
            <p className="max-w-xl text-lg text-zinc-600">
              Our appointment agent pairs your goals with the right clinician,
              aligns availability, and locks in the visit—no phone tag or email
              threads required.
            </p>
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-3 rounded-2xl bg-white/90 px-5 py-4 text-sm text-zinc-600 shadow-sm shadow-emerald-100">
                <CalendarClock className="h-5 w-5 text-emerald-500" />
                Average booking time under 90 seconds
              </div>
              <div className="flex items-center gap-3 rounded-2xl bg-white/90 px-5 py-4 text-sm text-zinc-600 shadow-sm shadow-emerald-100">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                HIPAA-compliant confirmations and reminders
              </div>
            </div>
          </div>

          <div className="grid gap-4 rounded-3xl bg-white/70 p-8 shadow-xl shadow-emerald-100/40 backdrop-blur">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-600">
              Clinic at a glance
            </p>
            <div className="grid gap-6 sm:grid-cols-3">
              <div>
                <p className="text-3xl font-semibold text-zinc-900">
                  {serviceCount}+
                </p>
                <p className="text-sm text-zinc-500">Visit templates</p>
              </div>
              <div>
                <p className="text-3xl font-semibold text-zinc-900">
                  {providerCount}
                </p>
                <p className="text-sm text-zinc-500">Collaborative providers</p>
              </div>
              <div>
                <p className="text-3xl font-semibold text-zinc-900">98%</p>
                <p className="text-sm text-zinc-500">Patient satisfaction</p>
              </div>
            </div>
            <div className="grid gap-3">
              {clinicHighlights.map((highlight) => (
                <div
                  key={highlight.title}
                  className="rounded-2xl border border-emerald-100 bg-emerald-500/5 p-4 text-sm text-zinc-600 shadow-sm shadow-emerald-100"
                >
                  <p className="font-semibold text-zinc-900">
                    {highlight.title}
                  </p>
                  <p className="mt-1 text-sm text-zinc-600">
                    {highlight.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </header>

        <AppointmentAgent />
      </section>
    </main>
  );
}
