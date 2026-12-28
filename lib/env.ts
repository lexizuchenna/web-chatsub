import { z } from "zod";

const optionalString = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().min(1).optional(),
);

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().default("ChatSub"),
  NEXT_PUBLIC_BASE_DOMAIN: z.string().min(1),
  NEXT_PUBLIC_WEB_BASE_URL: z.url(),
  NEXT_PUBLIC_ADMIN_BASE_URL: z.url(),
  NEXT_PUBLIC_API_BASE_URL: z.url(),
  NEXT_PUBLIC_NODE_API_BASE_URL: z.url(),
  NEXT_PUBLIC_ASSISTANT_BASE_URL: z.url(),
  NEXT_PUBLIC_SUPPORT_EMAIL: z.email(),
  NEXT_PUBLIC_TELEGRAM_BOT_USERNAME: optionalString,
  NEXT_PUBLIC_WHATSAPP_NUMBER: optionalString,
  NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY: z.string().min(1),
  NEXT_PUBLIC_TAWKTO_PROPERTY_ID: optionalString,
  NEXT_PUBLIC_TAWKTO_WIDGET_ID: optionalString,
  NEXT_PUBLIC_ANALYTICS_ID: optionalString,
});

// Next.js only inlines NEXT_PUBLIC_ variables when each one is accessed
// directly, so do not replace this object with process.env.
export const publicEnv = publicEnvSchema.parse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_BASE_DOMAIN: process.env.NEXT_PUBLIC_BASE_DOMAIN,
  NEXT_PUBLIC_WEB_BASE_URL: process.env.NEXT_PUBLIC_WEB_BASE_URL,
  NEXT_PUBLIC_ADMIN_BASE_URL: process.env.NEXT_PUBLIC_ADMIN_BASE_URL,
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  NEXT_PUBLIC_NODE_API_BASE_URL: process.env.NEXT_PUBLIC_NODE_API_BASE_URL,
  NEXT_PUBLIC_ASSISTANT_BASE_URL: process.env.NEXT_PUBLIC_ASSISTANT_BASE_URL,
  NEXT_PUBLIC_SUPPORT_EMAIL: process.env.NEXT_PUBLIC_SUPPORT_EMAIL,
  NEXT_PUBLIC_TELEGRAM_BOT_USERNAME:
    process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME,
  NEXT_PUBLIC_WHATSAPP_NUMBER: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER,
  NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY,
  NEXT_PUBLIC_TAWKTO_PROPERTY_ID: process.env.NEXT_PUBLIC_TAWKTO_PROPERTY_ID,
  NEXT_PUBLIC_TAWKTO_WIDGET_ID: process.env.NEXT_PUBLIC_TAWKTO_WIDGET_ID,
  NEXT_PUBLIC_ANALYTICS_ID: process.env.NEXT_PUBLIC_ANALYTICS_ID,
});

const serverEnvSchema = z.object({
  APP_NAME: z.string().default("ChatSub"),
  APP_ENV: z
    .enum(["development", "staging", "production", "test"])
    .default("development"),
});

// Server-only values are undefined in browser bundles. Only read serverEnv
// from Server Components, Route Handlers, or other server code.
export const serverEnv =
  typeof window === "undefined"
    ? serverEnvSchema.parse({
        APP_NAME: process.env.APP_NAME,
        APP_ENV: process.env.APP_ENV,
      })
    : undefined;

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;
