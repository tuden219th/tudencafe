import test from "node:test";
import assert from "node:assert/strict";
import ts from "typescript";
import { readFileSync } from "node:fs";
function load(name) {
  const code = ts.transpileModule(
    readFileSync(
      new URL("../src/lib/" + name + ".ts", import.meta.url),
      "utf8",
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    },
  ).outputText;
  const out = {};
  new Function("exports", code)(out);
  return out;
}
const { related, suggestion } = load("seo");
const { parseReport, priority, period } = load("searchReport");
test("related posts skip self and highlight Vietnamese title duplicates", () => {
  const items = [
    "Cách dùng Siri",
    "Windows 11",
    "Cach dung Siri!",
    "Siri trên iPhone",
  ].map((title, i) => ({ title, topic: "Apple", href: "/" + i }));
  const rows = related(items[0].title, "Apple", "/0", items);
  assert.equal(rows.length, 3);
  assert.ok(rows[0].duplicate);
  assert.equal(rows[1].href, "/3");
});
test("draft suggestions respect limits and remove source URLs", () => {
  const s = suggestion(
    "Một câu dài ".repeat(9),
    "",
    "https://example.org/test\n" + "Mô tả ".repeat(40),
  );
  assert.ok(
    s.title.length <= 65 &&
      s.description.length <= 155 &&
      !s.description.includes("http"),
  );
});
test("read localized Search Console exports, quoted fields and invalid files", () => {
  const [row] = parseReport(
    'Top queries,Clicks,Impressions,CTR,Position\n"cafe, Hà Nội",3,30,10%,7.5',
  );
  assert.equal(row.term, "cafe, Hà Nội");
  assert.ok(priority(row));
  assert.equal(
    parseReport(
      "Truy vấn;Lượt nhấp;Lượt hiển thị;CTR;Vị trí\nphin;4;50;8%;8,3",
    )[0].position,
    8.3,
  );
  assert.throws(() => parseReport("wrong,file"));
  assert.deepEqual(period(Date.parse("2027-01-31T12:00Z")), {
    startDate: "2027-01-01",
    endDate: "2027-01-28",
  });
});

test("traffic uses Vietnam midnight, separates clicks from page views and ranks only current articles", () => {
  const { dates, summarize } = load("traffic");
  const list = dates(Date.parse("2027-01-02T17:01:00Z"));
  assert.equal(list[0], "2027-01-03");
  const article = "/congnghe/test";
  const report = summarize(
    list.map((date, i) => ({
      date,
      events:
        i === 0
          ? ["/menu", "call", "map", article, article]
          : i === 7
            ? [article]
            : [],
    })),
    { [article]: "Test" },
  );
  assert.equal(report.week, 3);
  assert.equal(report.previous, 1);
  assert.equal(report.top[0].views, 2);
  assert.deepEqual(report.days[0], {
    date: list[0],
    menu: 1,
    map: 1,
    call: 1,
    views: 3,
  });
});
