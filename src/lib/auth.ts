import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
export async function authServer() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const store = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (values) => {
        for (const { name, value, options } of values)
          store.set(name, value, { ...options, httpOnly: true });
      },
    },
  });
}
export async function verifiedUser() {
  const client = await authServer();
  if (!client) return null;
  const { data, error } = await client.auth.getUser();
  if (error && (error.status ?? 0) >= 500)
    throw new Error("Authentication service temporarily unavailable");
  return data.user;
}
export const appOrigin = (request: Request) =>
  new URL(process.env.APP_ORIGIN || request.url).origin;
