"use client";

import {
  type ElementType,
  type ReactNode,
  useMemo,
  useState,
} from "react";
import {
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Loader2,
  MapPin,
  Phone,
  Send,
  Stethoscope,
  User,
} from "lucide-react";
import {
  AppointmentRequest,
  clinicServices,
  getAvailableSlots,
  providers,
} from "@/lib/clinic-data";

type AgentStep = 0 | 1 | 2 | 3 | 4;

const steps = [
  {
    id: "service",
    title: "Reason for visit",
    description: "Choose the visit that best matches the care you need.",
  },
  {
    id: "provider",
    title: "Care team",
    description: "Select a clinician that aligns with your goals.",
  },
  {
    id: "schedule",
    title: "Date & time",
    description: "Pick an appointment window that fits your routine.",
  },
  {
    id: "details",
    title: "Patient details",
    description: "Tell us how to reach you with confirmations and reminders.",
  },
  {
    id: "review",
    title: "Review",
    description: "Confirm the plan and we’ll handle the rest.",
  },
];

const defaultRequest: AppointmentRequest = {
  patientName: "",
  patientEmail: "",
  patientPhone: "",
  providerId: "",
  serviceId: "",
  appointmentDate: "",
  appointmentTime: "",
  notes: "",
};

const FieldLabel = ({ children }: { children: ReactNode }) => (
  <span className="text-sm font-medium text-zinc-600">{children}</span>
);

const StepBadge = ({
  index,
  active,
  complete,
}: {
  index: number;
  active: boolean;
  complete: boolean;
}) => {
  if (complete) {
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-sm font-semibold text-white">
        <CheckCircle2 className="h-4 w-4" />
      </span>
    );
  }

  return (
    <span
      className={`flex h-7 w-7 items-center justify-center rounded-full border text-sm font-semibold ${
        active
          ? "border-emerald-500 bg-emerald-50 text-emerald-600"
          : "border-zinc-200 text-zinc-400"
      }`}
    >
      {index + 1}
    </span>
  );
};

const SummaryCard = ({
  heading,
  value,
  icon: Icon,
}: {
  heading: string;
  value: string;
  icon: ElementType;
}) => (
  <div className="flex items-start gap-3 rounded-xl border border-zinc-100 bg-white/60 p-4 shadow-sm shadow-emerald-100">
    <div className="rounded-full bg-emerald-100 p-2 text-emerald-600">
      <Icon className="h-4 w-4" />
    </div>
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
        {heading}
      </p>
      <p className="mt-1 text-sm font-medium text-zinc-900">{value}</p>
    </div>
  </div>
);

const AppointmentAgent = () => {
  const [stepIndex, setStepIndex] = useState<AgentStep>(0);
  const [request, setRequest] = useState<AppointmentRequest>(defaultRequest);
  const [submitting, setSubmitting] = useState(false);
  const [confirmationId, setConfirmationId] = useState<string | null>(null);

  const selectedService = useMemo(
    () => clinicServices.find((service) => service.id === request.serviceId),
    [request.serviceId],
  );

  const availableProviders = useMemo(() => {
    if (!selectedService) {
      return providers;
    }
    return providers.filter((provider) =>
      provider.services.includes(selectedService.id),
    );
  }, [selectedService]);

  const selectedProvider = useMemo(
    () => providers.find((provider) => provider.id === request.providerId),
    [request.providerId],
  );

  const slots = useMemo(() => {
    if (!selectedProvider || !selectedService) {
      return [];
    }
    return getAvailableSlots(selectedProvider.id, selectedService.id);
  }, [selectedProvider, selectedService]);

  const selectedSchedule = useMemo(() => {
    if (!request.appointmentDate || !request.appointmentTime) {
      return null;
    }

    const date = slots.find((slot) => slot.date === request.appointmentDate);
    if (!date) {
      return null;
    }

    return {
      dateLabel: date.dayLabel,
      timeLabel: request.appointmentTime,
    };
  }, [request.appointmentDate, request.appointmentTime, slots]);

  const isStepComplete = (index: AgentStep) => {
    switch (index) {
      case 0:
        return Boolean(request.serviceId);
      case 1:
        return Boolean(request.providerId);
      case 2:
        return Boolean(request.appointmentDate && request.appointmentTime);
      case 3:
        return Boolean(
          request.patientName && request.patientEmail && request.patientPhone,
        );
      case 4:
        return Boolean(confirmationId);
      default:
        return false;
    }
  };

  const isCurrentStepValid = () => {
    switch (stepIndex) {
      case 4:
        return Boolean(
          request.serviceId &&
            request.providerId &&
            request.appointmentDate &&
            request.appointmentTime &&
            request.patientName &&
            request.patientEmail &&
            request.patientPhone,
        );
      default:
        return isStepComplete(stepIndex);
    }
  };

  const gotoStep = (next: AgentStep) => {
    setStepIndex(next);
  };

  const goForward = () => {
    if (stepIndex === steps.length - 1) {
      return;
    }
    gotoStep((stepIndex + 1) as AgentStep);
  };

  const goBack = () => {
    if (stepIndex === 0) {
      return;
    }
    gotoStep((stepIndex - 1) as AgentStep);
  };

  const resetJourney = () => {
    setRequest(defaultRequest);
    setStepIndex(0);
    setConfirmationId(null);
  };

  const handleConfirm = () => {
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setConfirmationId(
        `APT-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Date.now().toString().slice(-4)}`,
      );
    }, 900);
  };

  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-emerald-100 bg-white/80 shadow-xl shadow-emerald-100/30">
      <div className="grid gap-12 p-8 md:grid-cols-[280px,1fr] md:p-12">
        <aside className="space-y-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">
              <Stethoscope className="h-4 w-4" />
              Clinic appointment agent
            </span>
            <h2 className="mt-5 text-2xl font-semibold text-zinc-900">
              Guided scheduling, built for your routine
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              Our agent curates the best match between your needs, provider
              expertise, and availability. Make selections below and confirm in
              minutes.
            </p>
          </div>

          <ul className="space-y-4 rounded-2xl bg-zinc-50/80 p-4">
            {steps.map((step, index) => {
              const idx = index as AgentStep;
              const complete = isStepComplete(idx);
              const active = stepIndex === idx;
              return (
                <li
                  key={step.id}
                  className={`flex cursor-default items-start gap-4 rounded-xl p-3 transition ${
                    active
                      ? "bg-white shadow-sm shadow-emerald-100/50"
                      : "bg-transparent"
                  }`}
                >
                  <StepBadge
                    index={index}
                    active={active}
                    complete={complete}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-zinc-900">
                      {step.title}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {step.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="space-y-3 rounded-2xl border border-emerald-50 bg-emerald-500/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
              Agent insights
            </p>
            <p className="text-sm text-emerald-700">
              Most patients pairing a {selectedService?.name ?? "visit"} with{" "}
              {selectedProvider?.name ?? "their preferred clinician"} choose{" "}
              {selectedSchedule
                ? `${selectedSchedule.dateLabel} at ${selectedSchedule.timeLabel}`
                : "a morning slot for fewer wait times"}
              .
            </p>
            {confirmationId ? (
              <div className="rounded-xl bg-white p-3 text-sm text-emerald-700 shadow-sm shadow-emerald-100/70">
                Confirmed • <span className="font-semibold">{confirmationId}</span>
              </div>
            ) : (
              <p className="text-xs text-emerald-600">
                Complete the flow to reserve a spot instantly. No phone tag.
              </p>
            )}
          </div>
        </aside>

        <div className="space-y-10">
          {stepIndex === 0 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-zinc-900">
                  What brings you in?
                </h3>
                <p className="mt-1 text-sm text-zinc-500">
                  Pick a visit type so we can tailor availability and prep
                  resources ahead of time.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {clinicServices.map((service) => {
                  const selected = request.serviceId === service.id;
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => {
                        setRequest((prev) => ({
                          ...prev,
                          serviceId: service.id,
                          providerId: selected
                            ? prev.providerId
                            : availableProviders.some(
                                  (provider) => provider.id === prev.providerId,
                                )
                              ? prev.providerId
                              : "",
                          appointmentDate: "",
                          appointmentTime: "",
                        }));
                        gotoStep(1);
                      }}
                      className={`flex h-full flex-col items-start rounded-2xl border p-5 text-left transition ${
                        selected
                          ? "border-emerald-500 bg-emerald-50 shadow-sm shadow-emerald-100"
                          : "border-zinc-200 hover:border-emerald-400 hover:bg-emerald-50/50"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600">
                          <Clock className="h-3.5 w-3.5" />
                          {service.durationMinutes} min
                        </span>
                      </div>
                      <h4 className="mt-4 text-lg font-semibold text-zinc-900">
                        {service.name}
                      </h4>
                      <p className="mt-2 text-sm text-zinc-500">
                        {service.description}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-600">
                        Select visit
                        <Send className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {stepIndex === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-zinc-900">
                  Meet your care team
                </h3>
                <p className="mt-1 text-sm text-zinc-500">
                  We’ve filtered clinicians experienced with{" "}
                  {selectedService?.name ?? "this visit type"}.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {availableProviders.map((provider) => {
                  const selected = request.providerId === provider.id;
                  return (
                    <button
                      key={provider.id}
                      type="button"
                      onClick={() => {
                        setRequest((prev) => ({
                          ...prev,
                          providerId: provider.id,
                          appointmentDate: "",
                          appointmentTime: "",
                        }));
                        gotoStep(2);
                      }}
                      className={`flex h-full flex-col gap-4 rounded-2xl border p-5 text-left transition ${
                        selected
                          ? "border-emerald-500 bg-emerald-50 shadow-sm shadow-emerald-100"
                          : "border-zinc-200 hover:border-emerald-400 hover:bg-emerald-50/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
                          <User className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="text-base font-semibold text-zinc-900">
                            {provider.name}
                          </h4>
                          <p className="text-sm text-zinc-500">
                            {provider.specialty}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-zinc-600">{provider.bio}</p>
                      <div className="mt-auto flex flex-wrap gap-2 text-xs font-medium text-zinc-500">
                        {provider.services.map((serviceId) => {
                          const service = clinicServices.find(
                            (item) => item.id === serviceId,
                          );
                          return (
                            <span
                              key={serviceId}
                              className="rounded-full bg-white px-3 py-1 shadow-sm shadow-emerald-100"
                            >
                              {service?.name.split(" ")[0]}
                            </span>
                          );
                        })}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

  {stepIndex === 2 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-zinc-900">
                  Reserve a time
                </h3>
                <p className="mt-1 text-sm text-zinc-500">
                  Select a date and slot that works best. We only surface
                  openings that fit the visit length.
                </p>
              </div>

              <div className="grid gap-4 lg:grid-cols-[1fr,1.2fr]">
                <div className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
                  <FieldLabel>Preferred location</FieldLabel>
                  <div className="flex items-center gap-3 rounded-xl bg-zinc-50 p-3 text-sm text-zinc-600">
                    <MapPin className="h-4 w-4 text-emerald-500" />
                    1120 Harbor Plaza Suite 320 • Waterfront Medical Campus
                  </div>
                  <FieldLabel>Visit duration</FieldLabel>
                  <div className="flex items-center gap-3 rounded-xl bg-zinc-50 p-3 text-sm text-zinc-600">
                    <Clock className="h-4 w-4 text-emerald-500" />
                    {selectedService?.durationMinutes ?? 30} minutes
                  </div>
                </div>

                <div className="space-y-4">
                  <FieldLabel>Available windows</FieldLabel>
                  <div className="flex snap-x gap-3 overflow-x-auto pb-2">
                    {slots.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-6 text-center text-sm text-zinc-500">
                        Choose a clinician to load availability over the next two
                        weeks.
                      </div>
                    ) : (
                      slots.map((day) => {
                        const selected = request.appointmentDate === day.date;
                        return (
                          <button
                            key={day.date}
                            type="button"
                            onClick={() => {
                              setRequest((prev) => ({
                                ...prev,
                                appointmentDate: day.date,
                                appointmentTime: prev.appointmentTime,
                              }));
                            }}
                            className={`flex min-w-[180px] flex-col gap-2 rounded-2xl border p-4 text-left transition ${
                              selected
                                ? "border-emerald-500 bg-emerald-50 shadow-sm shadow-emerald-100"
                                : "border-zinc-200 hover:border-emerald-400 hover:bg-emerald-50/50"
                            }`}
                          >
                            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                              {day.dayLabel.split(",")[0]}
                            </span>
                            <span className="text-sm font-medium text-zinc-900">
                              {day.dayLabel.split(",").slice(1).join(",")}
                            </span>
                            <span className="text-xs text-zinc-500">
                              {day.slots.length} open{" "}
                              {day.slots.length === 1 ? "slot" : "slots"}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>

                  {request.appointmentDate && (
                    <div className="space-y-3">
                      <FieldLabel>Pick a time</FieldLabel>
                      <div className="flex flex-wrap gap-2">
                        {slots
                          .find((day) => day.date === request.appointmentDate)
                          ?.slots.map((slot) => {
                            const selected = request.appointmentTime === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() =>
                                  setRequest((prev) => ({
                                    ...prev,
                                    appointmentTime: slot,
                                  }))
                                }
                                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                                  selected
                                    ? "bg-emerald-500 text-white shadow-sm shadow-emerald-200"
                                    : "bg-zinc-100 text-zinc-600 hover:bg-emerald-100 hover:text-emerald-700"
                                }`}
                              >
                                {slot}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {stepIndex === 3 && (
            <form
              className="space-y-6"
              onSubmit={(event) => {
                event.preventDefault();
                if (!isCurrentStepValid()) {
                  return;
                }
                goForward();
              }}
            >
              <div>
                <h3 className="text-xl font-semibold text-zinc-900">
                  How should we reach you?
                </h3>
                <p className="mt-1 text-sm text-zinc-500">
                  Securely share contact details. We will send confirmations,
                  reminders, and pre-visit instructions.
                </p>
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                <label className="flex flex-col gap-2">
                  <FieldLabel>Full name *</FieldLabel>
                  <input
                    required
                    type="text"
                    value={request.patientName}
                    onChange={(event) =>
                      setRequest((prev) => ({
                        ...prev,
                        patientName: event.target.value,
                      }))
                    }
                    className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 shadow-sm shadow-emerald-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                    placeholder="Jamie Lee"
                  />
                </label>
                <label className="flex flex-col gap-2">
                  <FieldLabel>Email address *</FieldLabel>
                  <input
                    required
                    type="email"
                    value={request.patientEmail}
                    onChange={(event) =>
                      setRequest((prev) => ({
                        ...prev,
                        patientEmail: event.target.value,
                      }))
                    }
                    className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 shadow-sm shadow-emerald-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                    placeholder="you@email.com"
                  />
                </label>
                <label className="flex flex-col gap-2">
                  <FieldLabel>Mobile number *</FieldLabel>
                  <input
                    required
                    type="tel"
                    value={request.patientPhone}
                    onChange={(event) =>
                      setRequest((prev) => ({
                        ...prev,
                        patientPhone: event.target.value,
                      }))
                    }
                    className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 shadow-sm shadow-emerald-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                    placeholder="(555) 123-4567"
                  />
                </label>
                <label className="flex flex-col gap-2 md:col-span-2">
                  <FieldLabel>Pre-visit notes</FieldLabel>
                  <textarea
                    value={request.notes}
                    onChange={(event) =>
                      setRequest((prev) => ({
                        ...prev,
                        notes: event.target.value,
                      }))
                    }
                    className="min-h-[110px] rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 shadow-sm shadow-emerald-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                    placeholder="Anything we should prep or review before your visit?"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={goBack}
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-500 transition hover:border-zinc-300 hover:text-zinc-700"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-emerald-300"
                  disabled={!isCurrentStepValid()}
                >
                  Continue
                </button>
              </div>
            </form>
          )}

          {stepIndex === 4 && (
            <div className="space-y-8">
              <div className="rounded-3xl border border-emerald-100 bg-emerald-500/10 p-6">
                <h3 className="text-xl font-semibold text-emerald-900">
                  Appointment summary
                </h3>
                <p className="mt-1 text-sm text-emerald-800">
                  Confirm the details below. We’ll send an instant email and SMS
                  with follow-up instructions.
                </p>
                <div className="mt-6 grid gap-3 md:grid-cols-2">
                  <SummaryCard
                    heading="Visit type"
                    value={
                      selectedService?.name ?? "No service selected yet"
                    }
                    icon={Stethoscope}
                  />
                  <SummaryCard
                    heading="Clinician"
                    value={selectedProvider?.name ?? "Pending selection"}
                    icon={User}
                  />
                  <SummaryCard
                    heading="Schedule"
                    value={
                      selectedSchedule
                        ? `${selectedSchedule.dateLabel} • ${selectedSchedule.timeLabel}`
                        : "Choose a date and time"
                    }
                    icon={CalendarCheck}
                  />
                  <SummaryCard
                    heading="Contact"
                    value={`${request.patientName} · ${request.patientPhone}`}
                    icon={Phone}
                  />
                </div>

                {request.notes && (
                  <div className="mt-6 rounded-2xl bg-white/90 p-4 text-sm text-emerald-900 shadow-sm shadow-emerald-100">
                    <p className="font-semibold uppercase tracking-wide">
                      Pre-visit notes
                    </p>
                    <p className="mt-1 whitespace-pre-line text-emerald-800">
                      {request.notes}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-sm text-zinc-500">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  Secure booking with encrypted health data handling.
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={goBack}
                    className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-500 transition hover:border-zinc-300 hover:text-zinc-700"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Adjust details
                  </button>
                  {confirmationId ? (
                    <button
                      type="button"
                      onClick={resetJourney}
                      className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition hover:bg-emerald-600"
                    >
                      Start new request
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleConfirm}
                      disabled={submitting || !isCurrentStepValid()}
                      className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-emerald-300"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending confirmation…
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Confirm appointment
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {stepIndex !== 3 && stepIndex !== 4 && (
            <div className="flex items-center justify-end gap-3 pt-2">
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={goBack}
                  className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-500 transition hover:border-zinc-300 hover:text-zinc-700"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </button>
              )}
              {stepIndex < 2 && (
                <button
                  type="button"
                  onClick={goForward}
                  disabled={!isCurrentStepValid()}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-emerald-300"
                >
                  Continue
                </button>
              )}
              {stepIndex === 2 && (
                <button
                  type="button"
                  onClick={goForward}
                  disabled={!isCurrentStepValid()}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-200 transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:bg-emerald-300"
                >
                  Continue
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {confirmationId && (
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-center bg-gradient-to-r from-emerald-500 via-emerald-400 to-emerald-500 px-4 py-3 text-sm font-semibold text-white">
          Appointment secured • Confirmation {confirmationId}
        </div>
      )}
    </section>
  );
};

export default AppointmentAgent;
