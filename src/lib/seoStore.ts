import { sign, createPrivateKey } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { analyze, windowsFor, type Row } from "./seoDaily";

const bucket = "tuden-editorial-2027";
const site = "https://tudencafe.com/";
const endpoint = "https://oauth2.googleapis.com/token";
const encode = (x: object) =>
  Buffer.from(JSON.stringify(x)).toString("base64url");
async function access() {
  const key = process.env.SEO_DAILY_KEY;
  if (!key) throw Error("configuration");
  const iat = Math.floor(Date.now() / 1000);
  const body =
    encode({ alg: "RS256", typ: "JWT" }) +
    "." +
    encode({
      iss: "seo-daily@tu-den-coffee-seo.iam.gserviceaccount.com",
      scope: "https://www.googleapis.com/auth/webmasters.readonly",
      aud: endpoint,
      iat,
      exp: iat + 1800,
    });
  const signature = sign(
    "sha256",
    Buffer.from(body),
    createPrivateKey({
      key: Buffer.from(key, "base64"),
      type: "pkcs8",
      format: "der",
    }),
  );
  const res = await fetch(endpoint, {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: body + "." + signature.toString("base64url"),
    }),
  });
  if (!res.ok) throw Error("authentication " + res.status);
  const token = (await res.json()).access_token;
  if (!token) throw Error("authentication");
  return token;
}
async function collect() {
  const now = Date.now();
  const [current, previous] = windowsFor(now);
  const token = await access();
  async function query(
    range: typeof current,
    dimensions: string[],
  ): Promise<Row[]> {
    const res = await fetch(
      "https://www.googleapis.com/webmasters/v3/sites/" +
        encodeURIComponent(site) +
        "/searchAnalytics/query",
      {
        method: "POST",
        cache: "no-store",
        signal: AbortSignal.timeout(20000),
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...range,
          dimensions,
          rowLimit: 5000,
          type: "web",
          dataState: "final",
        }),
      },
    );
    if (!res.ok) throw Error("search " + res.status);
    return (await res.json()).rows ?? [];
  }
  const [total, old, terms, prior, pages] = await Promise.all([
    query(current, []),
    query(previous, []),
    query(current, ["query"]),
    query(previous, ["query"]),
    query(current, ["query", "page"]),
  ]);
  return {
    at: now,
    current,
    previous,
    total: total[0] ?? null,
    old: old[0] ?? null,
    ...analyze(terms, prior, pages),
  };
}
export type Digest = Awaited<ReturnType<typeof collect>>;
export async function dailySeo(refresh: boolean) {
  const { data, error } = await supabaseAdmin.storage.getBucket(bucket);
  if (error || !data || data.public) throw Error("storage");
  const store = supabaseAdmin.storage.from(bucket);
  const file = "seo-daily/latest.json";
  if (refresh) {
    const result = await collect();
    const saved = await store.upload(file, JSON.stringify(result), {
      upsert: true,
      contentType: "application/json",
      cacheControl: "0",
    });
    if (saved.error) throw Error("save");
    return result;
  }
  const read = await store.download(file);
  if (!read.data) throw Error("read");
  return JSON.parse(await read.data.text()) as Digest;
}
