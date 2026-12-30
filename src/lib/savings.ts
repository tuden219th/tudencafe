const dayMs = 86400000;
export function maturity(start: string, months: number) {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(start) ||
    !Number.isInteger(months) ||
    months < 1 ||
    months > 120
  )
    return null;
  const first = Date.parse(start);
  if (
    !Number.isFinite(first) ||
    new Date(first).toISOString().slice(0, 10) !== start
  )
    return null;
  const [y, m, d] = start.split("-").map(Number);
  if (y < 1900 || y > 9900) return null;
  const lastDay = new Date(Date.UTC(y, m + months, 0)).getUTCDate();
  const end = Date.UTC(y, m - 1 + months, Math.min(d, lastDay));
  return {
    date: new Date(end).toISOString().slice(0, 10),
    days: (end - first) / dayMs,
  };
}
export function parseMoney(input: string) {
  const value = input.trim();
  if (!/^(?:\d+|\d{1,3}([., ])\d{3}(?:\1\d{3})*)$/.test(value)) return null;
  const amount = Number(value.replace(/[., ]/g, ""));
  return amount > 0 && amount <= 99999999999999 ? amount : null;
}
export function interest(amount: number, rate: string, days: number) {
  if (
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    amount > 99999999999999 ||
    !Number.isInteger(days) ||
    days <= 0 ||
    days > 3660
  )
    return null;
  const value = rate.trim().replace(",", ".");
  if (!/^\d{1,3}(?:\.\d{1,4})?$/.test(value) || Number(value) > 100)
    return null;
  const [whole, part = ""] = value.split(".");
  const scaled = BigInt(whole + part.padEnd(4, "0"));
  const denominator = BigInt(365 * 100 * 10000);
  return Number(
    (BigInt(amount) * scaled * BigInt(days) + denominator / BigInt(2)) /
      denominator,
  );
}
