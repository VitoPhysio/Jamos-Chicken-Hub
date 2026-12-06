import { describe, expect, it } from "vitest";
import { lineTotal } from "../features/catalog/pricing";

describe("lineTotal", () => {
  it("weight: kg × price per kg", () => {
    expect(lineTotal("weight", 16000, 1500)).toBe(24000);
    expect(lineTotal("weight", 16000, 250)).toBe(4000);
  });
  it("unit and package: count × price", () => {
    expect(lineTotal("unit", 30000, 2)).toBe(60000);
    expect(lineTotal("package", 12000, 3)).toBe(36000);
  });
});
