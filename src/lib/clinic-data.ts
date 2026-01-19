export type ClinicService = {
  id: string;
  name: string;
  durationMinutes: number;
  description: string;
};

export type Provider = {
  id: string;
  name: string;
  specialty: string;
  bio: string;
  services: string[];
  workdays: number[];
  startHour: number;
  endHour: number;
};

export type AppointmentRequest = {
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  providerId: string;
  serviceId: string;
  appointmentDate: string;
  appointmentTime: string;
  notes: string;
};

export const clinicServices: ClinicService[] = [
  {
    id: "wellness-exam",
    name: "Comprehensive Wellness Exam",
    durationMinutes: 45,
    description:
      "Annual preventive visit that includes vitals, lab work review, and personalized wellness planning.",
  },
  {
    id: "follow-up",
    name: "Primary Care Follow-Up",
    durationMinutes: 30,
    description:
      "Focused visit for ongoing care, medication reviews, and care plan adjustments.",
  },
  {
    id: "telehealth",
    name: "Virtual Telehealth Visit",
    durationMinutes: 25,
    description:
      "Secure video visit for minor concerns, medication refills, and lab interpretation.",
  },
  {
    id: "nutrition",
    name: "Nutrition Consultation",
    durationMinutes: 50,
    description:
      "Collaborative session to craft nutrition strategies aligned with your goals and lifestyle.",
  },
];

export const providers: Provider[] = [
  {
    id: "dr-ramirez",
    name: "Dr. Elena Ramirez",
    specialty: "Family Medicine",
    bio: "Board-certified family physician focused on preventive medicine and chronic disease care.",
    services: ["wellness-exam", "follow-up", "telehealth"],
    workdays: [1, 2, 4],
    startHour: 8,
    endHour: 16,
  },
  {
    id: "dr-campbell",
    name: "Dr. Marcus Campbell",
    specialty: "Internal Medicine",
    bio: "Internal medicine specialist with a passion for partnering with patients on complex care.",
    services: ["follow-up", "telehealth"],
    workdays: [1, 3, 5],
    startHour: 9,
    endHour: 17,
  },
  {
    id: "kelly-cho",
    name: "Kelly Cho, RD",
    specialty: "Registered Dietitian",
    bio: "Registered dietitian helping patients craft sustainable nutrition and lifestyle plans.",
    services: ["nutrition", "telehealth"],
    workdays: [2, 4],
    startHour: 10,
    endHour: 18,
  },
];

export const clinicHighlights = [
  {
    title: "Same-week availability",
    description: "Reserve slots up to 14 days ahead with automatic reminders.",
  },
  {
    title: "Coordinated care team",
    description:
      "Collaborate with physicians, dietitians, and health coaches who share your goals.",
  },
  {
    title: "Hybrid visits",
    description:
      "Choose between on-site or secure virtual appointments to fit your routine.",
  },
];

const SLOT_INTERVAL_MINUTES = 15;
const LOOKAHEAD_DAYS = 14;

const pad = (value: number) => value.toString().padStart(2, "0");

const toTimeString = (hours: number, minutes: number) =>
  `${pad(hours)}:${pad(minutes)}`;

const isSlotAvailable = (
  slotMinutes: number,
  duration: number,
  endMinutes: number,
) => slotMinutes + duration <= endMinutes;

export const getAvailableSlots = (
  providerId: string,
  serviceId: string,
  referenceDate = new Date(),
) => {
  const provider = providers.find((p) => p.id === providerId);
  const service = clinicServices.find((s) => s.id === serviceId);

  if (!provider || !service) {
    return [];
  }

  const availability: {
    date: string;
    dayLabel: string;
    slots: string[];
  }[] = [];

  const ref = new Date(referenceDate);

  for (let i = 0; i < LOOKAHEAD_DAYS; i++) {
    const date = new Date(ref);
    date.setDate(ref.getDate() + i);

    const dayOfWeek = date.getDay();
    if (!provider.workdays.includes(dayOfWeek)) {
      continue;
    }

    const startMinutes = provider.startHour * 60;
    const endMinutes = provider.endHour * 60;
    const slots: string[] = [];

    for (
      let minutes = startMinutes;
      isSlotAvailable(minutes, service.durationMinutes, endMinutes);
      minutes += SLOT_INTERVAL_MINUTES
    ) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      slots.push(toTimeString(hours, mins));
    }

    if (slots.length > 0) {
      availability.push({
        date: date.toISOString().slice(0, 10),
        dayLabel: date.toLocaleDateString(undefined, {
          weekday: "long",
          month: "short",
          day: "numeric",
        }),
        slots,
      });
    }
  }

  return availability;
};
