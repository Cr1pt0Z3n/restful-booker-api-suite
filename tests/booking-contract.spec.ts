import { afterAll, describe, expect, it } from "vitest";
import { apiClient } from "../client/apiClient.js";
import { buildBooking, type Booking } from "../fixtures/booking.js";
import { getAuthToken } from "../helpers/auth.js";
import { validateAgainstSchema } from "../helpers/validateSchema.js";
import {
  bookingIdSchema,
  bookingSchema,
} from "../schemas/booking.js";

type BookingResponse = {
  bookingid: number;
  booking: Booking;
};

describe("Restful Booker booking contracts", () => {
  const createdBookingIds: number[] = [];

  afterAll(async () => {
    if (createdBookingIds.length === 0) {
      return;
    }

    const token = await getAuthToken();

    for (const bookingId of createdBookingIds) {
      await apiClient.delete(`/booking/${bookingId}`, {
        headers: {
          Cookie: `token=${token}`,
        },
      });
    }
  });

  it("GET /booking items conform to bookingIdSchema", async () => {
    const response = await apiClient.get<Array<{ bookingid: number }>>(
      "/booking",
    );

    expect(response.status).toBe(200);
    expect(Array.isArray(response.data)).toBe(true);

    for (const item of response.data) {
      validateAgainstSchema(bookingIdSchema, item);
    }
  });

  it("POST /booking response conforms to bookingSchema", async () => {
    const payload = buildBooking();
    const response = await apiClient.post<BookingResponse, Booking>(
      "/booking",
      payload,
    );

    expect(response.status).toBe(200);
    expect(Object.keys(response.data).sort()).toEqual([
      "booking",
      "bookingid",
    ]);
    validateAgainstSchema(bookingSchema, response.data.booking);

    createdBookingIds.push(response.data.bookingid);
  });

  it("GET /booking/{id} conforms to bookingSchema", async () => {
    const payload = buildBooking();
    const createResponse = await apiClient.post<BookingResponse, Booking>(
      "/booking",
      payload,
    );
    const bookingId = createResponse.data.bookingid;
    createdBookingIds.push(bookingId);

    const getResponse = await apiClient.get<Booking>(
      `/booking/${bookingId}`,
    );

    expect(getResponse.status).toBe(200);
    validateAgainstSchema(bookingSchema, getResponse.data);
  });
});
