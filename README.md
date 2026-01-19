## Harborview Clinic Appointment Agent

This project delivers a guided scheduling experience for Harborview Integrative Clinic. The agent walks patients through visit selection, clinician matching, availability discovery, and confirmation in a single flow optimised for web and Vercel deployment.

### Key Features

- **Guided multi-step agent** – captures visit reason, care team preference, availability window, and patient contact details with contextual insights.
- **Dynamic availability engine** – surfaces two weeks of schedule options tailored to visit durations and provider working hours.
- **Responsive clinic landing page** – highlights services, providers, and operational differentiators with a polished, deploy-ready UI.

### Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000 to explore the live agent. Linting and production checks are available via `npm run lint` and `npm run build`.

### Deployment

The application is configured for Vercel. Trigger a production release with:

```bash
vercel deploy --prod
```

The latest deployment is available at https://agentic-ae5b1f26.vercel.app.
