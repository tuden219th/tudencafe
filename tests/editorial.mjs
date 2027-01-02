import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { z } from "zod";

// Compile only the units under test. Never load the production Supabase client.
function unit(name, dependencies = {}) {
  const src = readFileSync(
    new URL("../src/lib/editorial/" + name + ".ts", import.meta.url),
    "utf8",
  );
  const out = {};
  const code = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  new Function("exports", "require", code)(out, (key) => {
    if (key === "zod") return { z };
    assert.ok(key in dependencies);
    return dependencies[key];
  });
  return out;
}
const art = unit("illustrations");
const core = unit("core", { "./illustrations": art });
test("CMS verifies the session and only accepts the matching admin profile", async () => {
  const db = {
    auth: {
      getUser: async (token) => ({
        data: { user: token === "expired" ? null : { id: token } },
      }),
    },
    from: () => ({
      select: () => ({
        eq: (key, id) => ({
          maybeSingle: async () => ({
            error: id === "offline",
            data:
              id === "missing"
                ? null
                : { role: key === "id" && id === "editor" ? "admin" : "user" },
          }),
        }),
      }),
    }),
  };
  const { adminStatus } = unit("admin", {
    "@/lib/supabase/admin": { supabaseAdmin: db },
  });
  for (const [token, expected] of [
    ["", 401],
    ["expired", 401],
    ["reader", 403],
    ["missing", 403],
    ["offline", 503],
    ["editor", 200],
  ]) {
    const headers = token ? { Authorization: "Bearer " + token } : {};
    assert.equal(
      await adminStatus(new Request("https://example.invalid", { headers })),
      expected,
    );
  }
});
const now = Date.parse("2027-01-01T07:00:00Z");
const make = (id = 1, extra = {}) =>
  core.release(
    core.sources[0],
    {
      id,
      tag_name: "v2.0",
      published_at: "2026-12-30T11:00:00Z",
      draft: false,
      prerelease: false,
      ...extra,
    },
    now,
  );
test("30 Vietnam calendar days", () => {
  for (const [time, ok] of [
    ["2026-12-31T16:59:59Z", false],
    ["2026-12-31T17:00:00Z", true],
    ["2027-01-30T16:59:59Z", true],
    ["2027-01-30T17:00:00Z", false],
  ])
    assert.equal(core.inTrial(Date.parse(time)), ok);
});
test("only recent stable releases, max three and no repeats", () => {
  for (const extra of [
    { draft: true },
    { prerelease: true },
    { published_at: "2026-12-20T00:00:00Z" },
    { published_at: "2027-01-02T00:00:00Z" },
    { tag_name: "../bad" },
  ])
    assert.equal(make(1, extra), null);
  assert.deepEqual(
    core.pick(
      [1, 2, 2, 3, 4, 5].map((n) => make(n)),
      [make(1)],
    ),
    [make(2), make(3), make(4)],
  );
  assert.equal(core.fields.safeParse(core.baseline(make())).success, true);
});
test("pause, daily dedup, save, skip, restore, explicit approval and single publication", async (t) => {
  t.mock.method(Date, "now", () => now);
  const files = new Map(),
    posts = [];
  const bucket = {
    list: async (_, opts) => ({
      data: [...files.keys()]
        .filter((k) => k === opts.search)
        .map((name) => ({ name })),
    }),
    upload: async (k, v, opts) => {
      if (files.has(k) && !opts.upsert) return { error: true };
      files.set(k, v);
      return {};
    },
    remove: async ([k]) => files.delete(k),
    download: async (k) => ({
      data: files.has(k) ? new Blob([files.get(k)]) : null,
    }),
  };
  const db = {
    storage: {
      from: () => bucket,
      getBucket: async () => ({ data: { public: false } }),
    },
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: async () => ({ data: posts[0] }) }),
      }),
      insert: async (p) => {
        posts.push(p);
        return {};
      },
    }),
  };
  let runs = 0;
  const draft = {
    ...make(),
    ...core.baseline(make()),
    revision: 1,
    state: "pending",
    created: new Date(now).toISOString(),
    ai: false,
  };
  let retries = 0;
  const { update, command } = unit("desk", {
    "./core": core,
    "@/lib/supabase/admin": { supabaseAdmin: db },
    "./collect": {
      generate: async (rows) => {
        assert.equal(rows.length, 1);
        retries++;
        return new Map();
      },
      collect: async () => {
        runs++;
        return { checked: 2, drafts: [draft] };
      },
    },
  });
  await update({ action: "pause", paused: true });
  await update({ action: "run" });
  assert.equal(runs, 0);
  await update({ action: "pause", paused: false });
  await update({ action: "run" });
  await update({ action: "run" });
  assert.equal(runs, 1);
  const copy = { ...core.baseline(make()), title: "Bài thử đã qua chỉnh sửa" };
  const obj = {
    slug: draft.slug,
    copy: { ...copy, cover_image: art.picture("notes") },
  };
  await update({ ...obj, action: "save", revision: 1 });
  await update({ action: "run" });
  assert.equal(retries, 1);
  await assert.rejects(update({ ...obj, action: "skip", revision: 1 }));
  await update({ ...obj, action: "skip", revision: 2 });
  await update({ ...obj, action: "restore", revision: 3 });
  const approve = { ...obj, action: "publish", revision: 4 };
  assert.equal(command.safeParse(approve).success, false);
  assert.equal(posts.length, 0);
  const valid = command.parse({ ...approve, confirmed: true });
  await update(valid);
  await assert.rejects(update(valid));
  assert.equal(posts.length, 1);
  assert.equal(posts[0].title, copy.title);
  assert.equal(posts[0].cover_image, art.picture("notes"));
  assert.ok(posts[0].content.endsWith(draft.url));
});
test("RSS and Atom accept fresh vendor links only and deduplicate by slug", () => {
  const apple = core.feeds[0],
    now = Date.parse("2027-01-02T00:00:00Z");
  const url = "https://www.apple.com/newsroom/iphone/";
  const rss = `<item><title><![CDATA[iPhone]]></title><pubDate>2027-01-01</pubDate><link>${url}</link></item>`;
  const row = core.bulletin(apple, rss, now);
  assert.equal(row.url, url);
  assert.equal(
    core.bulletin(apple, rss.replace("www.apple.com", "example.org"), now),
    null,
  );
  assert.equal(core.bulletin(apple, rss, now + 15 * 86400000), null);
  assert.equal(core.bulletin(apple, rss, now - 2 * 86400000), null);
  const atom = `<entry><title>iPhone</title><updated>2027-01-01</updated><link href="${url}?utm_source=test"/></entry>`;
  assert.equal(core.bulletin(apple, atom, now).slug, row.slug);
  assert.deepEqual(core.pick([row], [row]), []);
});

test("covers match topics, keep custom images and reject unlisted automatic choices", () => {
  for (const [slug, key] of [
    ["cap-nhat-powertoys-47", "windows"],
    ["cap-nhat-obs-studio-100", "studio"],
    ["goc-samsung-odyssey", "monitor"],
    ["goc-google-gemini", "ai"],
    ["cap-nhat-joplin-7", "notes"],
  ]) {
    const subject = { slug, title: "Bài viết mới" };
    const src = art.coverFor(subject);
    assert.equal(src, art.picture(key));
    assert.ok(
      readFileSync(new URL("../public" + src, import.meta.url)).length > 10000,
    );
    assert.equal(
      art.coverFor({ ...subject, cover_image: "/images/example.jpg" }),
      "/images/example.jpg",
    );
  }
  assert.equal(
    core.fields.shape.cover_image.safeParse("https://example.com/photo")
      .success,
    false,
  );
});

test("priority records only matched topics and favors local sources", () => {
  const now = Date.parse("2027-01-02T12:00:00Z");
  const r = {
    name: "iPhone",
    slug: "goc-apple-iphone",
    publisher: "Apple",
    category: "Apple",
    tip: "example",
    angle: "chọn máy",
    mentions: [],
    date: new Date(now).toISOString(),
  };
  const global = core.rank(r, now, ["bóng đá"]);
  const local = core.rank(
    { ...r, publisher: "Apple VN", slug: "goc-apple-vn-iphone" },
    now,
    ["iPhone"],
  );
  assert.equal(local.priority, 100);
  assert.equal(global.priority, 60);
  assert.deepEqual(core.pick([global, local], []), [local]);
  assert.deepEqual(core.pick([local], [global]), []);
});
test("secondary illustrations require long content and avoid repeating the cover", () => {
  const p = { title: "Joplin", slug: "joplin" };
  assert.equal(art.inlineImage(p, "ghi chú ngắn"), undefined);
  const body = "ghi chú ".repeat(60) + "\n" + "Lưu trữ đám mây ".repeat(42);
  assert.equal(art.inlineImage(p, body).src, art.picture("cloud"));
  assert.equal(
    art.inlineImage({ ...p, cover_image: art.picture("cloud") }, body),
    undefined,
  );
});
