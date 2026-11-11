# NayePankh AI Navigator

NayePankh AI Navigator is a web application project exploring an AI-assisted navigation experience for opportunities and related information.

## Technology

The repository declares a modern TypeScript web stack, including:

- React 19 and Vite
- TanStack Router and TanStack Start
- Supabase client integration
- AI SDK and an OpenAI-compatible provider adapter
- Tailwind CSS and Radix UI components

## Local development

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run build
npm run lint
```

## Environment and secrets

Do not commit `.env` files containing real credentials. Keep local secrets out of Git, use deployment secret storage, and provide a sanitized `.env.example` containing variable names only. If a credential was committed, revoke or rotate it; removing the file in a later commit does not invalidate it.

## Status

This README describes the declared project stack and repository intent. AI workflows, Supabase policies, data handling, and production readiness must be reviewed and tested before being treated as complete.