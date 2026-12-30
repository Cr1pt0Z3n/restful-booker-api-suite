import { describe, expect, it } from "vitest";
import { apiClient } from "../client/apiClient.js";

describe("Restful Booker health smoke tests", () => {
  it("GET /ping returns the documented health response", async () => {
    const response = await apiClient.get<string>("/ping");

    expect(response.status).toBe(201);
    expect(response.data).toBe("Created");
  });

  it("GET /booking returns a non-empty array of booking identifiers", async () => {
    const response =
      await apiClient.get<Array<{ bookingid: number }>>("/booking");

    expect(response.status).toBe(200);
    expect(Array.isArray(response.data)).toBe(true);
    expect(response.data.length).toBeGreaterThan(0);

    for (const item of response.data) {
      expect(Object.keys(item).sort()).toEqual(["bookingid"]);
      expect(typeof item.bookingid).toBe("number");
    }
  });
});
