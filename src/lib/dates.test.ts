import { describe, expect, it } from "vitest";
import {
  addDaysToKey,
  daysBetween,
  eachDateKey,
  parseDateKey,
  toDateKey,
} from "@/lib/dates";

describe("parseDateKey", () => {
  it("parses valid keys as UTC midnight", () => {
    const leapDay = parseDateKey("2024-02-29");

    expect(toDateKey(leapDay)).toBe("2024-02-29");
    expect(leapDay.getUTCHours()).toBe(0);
  });

  it.each(["2024-02-30", "2024-04-31", "2024-13-01", "2024-00-10", "2023-02-29"])(
    "rejects impossible dates (%s) instead of rolling them over",
    (dateKey) => {
      expect(() => parseDateKey(dateKey)).toThrow(/invalid date key/i);
    },
  );

  it("rejects malformed keys", () => {
    expect(() => parseDateKey("2024-2-9")).toThrow(/invalid date key/i);
    expect(() => parseDateKey("not-a-date")).toThrow(/invalid date key/i);
  });
});

describe("date key arithmetic", () => {
  it("crosses leap day and month boundaries", () => {
    expect(addDaysToKey("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDaysToKey("2024-02-29", 1)).toBe("2024-03-01");
    expect(addDaysToKey("2024-12-31", 1)).toBe("2025-01-01");
  });

  it("enumerates inclusive ranges across a leap year", () => {
    const keys = eachDateKey("2024-02-28", "2024-03-01");

    expect(keys).toEqual(["2024-02-28", "2024-02-29", "2024-03-01"]);
    expect(daysBetween("2024-01-01", "2025-01-01")).toBe(366);
  });
});
