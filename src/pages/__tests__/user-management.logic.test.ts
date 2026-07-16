import { describe, it, expect } from "vitest";
import { __testables__ } from "../../helpers/user-management/user-management-helper";

describe("UserManagement logic coverage", () => {
  const { deptAllowed, availableDepts } = __testables__;

  /* ---------------- deptAllowed (1031–1036) ---------------- */

  it("allows all departments when role is empty", () => {
    expect(deptAllowed("Supply Chain", "")).toBe(true);
  });

  it("returns false for unknown department", () => {
    expect(deptAllowed("UnknownDept", "Viewer")).toBe(false);
  });

  it("respects allowedRoles list", () => {
    expect(deptAllowed("Finance", "Viewer")).toBe(true);
    expect(deptAllowed("Finance", "Admin")).toBe(false);
  });

  /* ---------------- availableDepts (1043) ---------------- */

  it("returns all departments when role empty", () => {
    const result = availableDepts("");
    expect(result.length).toBeGreaterThan(0);
  });

  it("filters departments by role", () => {
    const result = availableDepts("Viewer");
    expect(result).toContain("Finance");
    expect(result).toContain("Supply Chain");
  });
});