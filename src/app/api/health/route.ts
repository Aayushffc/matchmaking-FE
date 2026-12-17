import { NextResponse } from "next/server";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/env";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      configured: false,
      restReachable: false,
      schemaReady: false,
      storageReady: false,
    });
  }

  const { url, anonKey } = getSupabaseEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || anonKey!;

  try {
    const [restRes, bucketRes] = await Promise.all([
      fetch(`${url}/rest/v1/`, {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
        cache: "no-store",
      }),
      fetch(`${url}/storage/v1/bucket/member-photos`, {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
        cache: "no-store",
      }),
    ]);

    let schemaReady = false;
    if (restRes.ok) {
      const schemaJson = (await restRes.json()) as {
        paths?: Record<string, unknown>;
      };
      schemaReady = Boolean(
        schemaJson.paths && "/members" in schemaJson.paths,
      );
    }

    return NextResponse.json({
      configured: true,
      restReachable: restRes.ok,
      schemaReady,
      storageReady: bucketRes.ok,
    });
  } catch {
    return NextResponse.json(
      {
        configured: true,
        restReachable: false,
        schemaReady: false,
        storageReady: false,
      },
      { status: 503 },
    );
  }
}
