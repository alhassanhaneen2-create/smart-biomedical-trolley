import { describe, it, expect } from "vitest";
import { checkParam, stockStatus, calStatus, PARAMS } from "@/components/sbmt/rules";

const earth = PARAMS["Electrical Safety Testing"][0]!;
const ins = PARAMS["Electrical Safety Testing"][4]!;
const flow = PARAMS["Performance Testing"][0]!;

describe("pass/fail thresholds", () => {
  it("earth leakage above limit fails", () => {
    expect(checkParam(earth, 500)).toBe("Pass");
    expect(checkParam(earth, 501)).toBe("Fail");
  });
  it("insulation below minimum fails", () => expect(checkParam(ins, 1.5)).toBe("Fail"));
  it("flow accuracy outside ±5% fails", () => {
    expect(checkParam(flow, -5)).toBe("Pass");
    expect(checkParam(flow, 5.1)).toBe("Fail");
  });
});

describe("stock status", () => {
  it("below minimum needs attention", () => expect(stockStatus(2, 5, false)).toBe("Attention Required"));
  it("missing or empty is critical", () => {
    expect(stockStatus(5, 2, true)).toBe("Critical/Missing");
    expect(stockStatus(0, 2, false)).toBe("Critical/Missing");
  });
  it("at minimum is available", () => expect(stockStatus(5, 5, false)).toBe("Available"));
});

describe("calibration status", () => {
  const today = new Date("2026-12-01T10:00:00");
  it("past due is overdue", () => expect(calStatus("2026-11-30", today)).toBe("Overdue"));
  it("within 30 days is due soon", () => expect(calStatus("2026-12-31", today)).toBe("Due Soon"));
  it("beyond 30 days is valid", () => expect(calStatus("2027-01-01", today)).toBe("Valid"));
});
