import { NextRequest } from "next/server";
import { z } from "zod";
import { hasTrustedOrigin, resetPasswordWithToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

const schema = z.object({
  token: z.string().min(20),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export async function POST(req: NextRequest) {
  if (!hasTrustedOrigin(req)) return Response.json({ error: "Invalid request origin" }, { status: 403 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0].message }, { status: 400 });

  const ok = await resetPasswordWithToken(parsed.data.token, parsed.data.password);
  if (!ok) return Response.json({ error: "This reset link is invalid or has expired." }, { status: 400 });
  return Response.json({ ok: true });
}
