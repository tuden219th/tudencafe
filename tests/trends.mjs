import assert from "node:assert/strict";
import {test} from "node:test";
import {lunar,firstDay,lastDay,dayMs} from "../src/lib/lunar.ts";
test("Vietnamese lunar calendar boundaries and leap month",()=>{
  for(const [iso,y,m,d,leap] of [["2025-07-25",2025,6,1,true],["2027-02-05",2026,12,29,false],["2027-02-06",2027,1,1,false],["2026-02-17",2026,1,1,false]]){
    const a=lunar(Date.parse(iso)/dayMs);
    assert.deepEqual([a.year,a.month,a.day,a.leap],[y,m,d,leap]);
  }
  for(let d=firstDay;d<=lastDay;d++){
    const a=lunar(d);
    assert.ok(a.length===29||a.length===30);
    assert.equal(a.start+a.day-1,d);
  }
});
import {calendar} from "../src/lib/tv.ts";
test("Calendar uses UTC+7 and rejects elapsed alarms",()=>{
  const now=Date.parse("2026-12-30T10:00:00Z");
  const file=calendar("VTV3","2026-12-31T01:00",10,now);
  assert.match(file,/DTSTART:20261230T180000Z/);
  assert.match(file,/TRIGGER:-PT10M/);
  assert.equal(calendar("VTV3","2026-12-30T17:04",5,now),null);
});
import {parseTrends} from "../src/lib/trends.ts";
import {remaining, todayVN, daysBetween} from "../src/lib/dates.ts";

test("Vietnam midnight and expired countdown", () => {
  const now = Date.parse("2026-12-31T16:59:59.300Z");
  assert.equal(todayVN(now), "2026-12-31");
  assert.equal(todayVN(now+700), "2027-01-01");
  assert.deepEqual(remaining("2027-01-01", now), [0,0,0,1]);
  assert.deepEqual(remaining("2027-01-01", now+900), [0,0,0,0]);
  assert.equal(daysBetween("2028-03-01","2028-02-28",true),3);
});

test("RSS returns only trends and rejects unavailable data", () => {
  assert.throws(()=>parseTrends("<html>unavailable</html>"));
  const xml='<item><title>A &amp; B</title><ht:approx_traffic>2,000+</ht:approx_traffic><pubDate>Wed, 30 Dec 2026 07:00:00 -0800</pubDate><ht:news_item>not included</ht:news_item></item>';
  assert.deepEqual(parseTrends(xml),[{title:"A & B",volume:2000,published:"2026-12-30T15:00:00.000Z"}]);
});
