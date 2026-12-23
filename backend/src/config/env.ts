import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production"]),
  PORT: z.coerce.number().int().positive(),
  DATABASE_URL: z.url({ protocol: /^postgresql$/ }),
  SESSION_SECRET: z.string().min(32),
  PUBLIC_URL: z.url({ protocol: /^https$/ }),
  UPLOAD_DIR: z.string().min(1),
  // Optional until the 42 login is implemented.
  FORTYTWO_CLIENT_ID: z.string().optional(),
  FORTYTWO_CLIENT_SECRET: z.string().optional(),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  // Only names and reasons are printed, never the values: they may be secrets.
  console.error("Invalid environment variables. Check your .env file:");
  for (const issue of result.error.issues) {
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = result.data;
