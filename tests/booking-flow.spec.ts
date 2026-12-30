import { afterAll, describe, expect, it } from "vitest";
import { apiClient } from "../client/apiClient.js";
import { buildBooking, type Booking } from "../fixtures/booking.js";
import { getAuthToken } from "../helpers/auth.js";

type BookingResponse = {
  bookingid: number;
  booking: Booking;
};

// The live API's User-Agent/Accept 418 quirk is handled in client/apiClient.ts.

describe("Restful Booker booking flow", () => {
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

  it("creates a booking and round-trips the full payload", async () => {
    const payload = buildBooking();
    const createResponse = await apiClient.post<BookingResponse, Booking>(
      "/booking",
      payload,
    );

    expect(createResponse.status).toBe(200);
    expect(Number.isInteger(createResponse.data.bookingid)).toBe(true);
    expect(createResponse.data.booking).toEqual(payload);

    const bookingId = createResponse.data.bookingid;
    createdBookingIds.push(bookingId);

    const getResponse = await apiClient.get<Booking>(
      `/booking/${bookingId}`,
    );

    expect(getResponse.status).toBe(200);
    expect(getResponse.data.firstname).toBe(payload.firstname);
    expect(getResponse.data.lastname).toBe(payload.lastname);
    expect(getResponse.data.totalprice).toBe(payload.totalprice);
    expect(getResponse.data.depositpaid).toBe(payload.depositpaid);
    expect(getResponse.data.bookingdates.checkin).toBe(
      payload.bookingdates.checkin,
    );
    expect(getResponse.data.bookingdates.checkout).toBe(
      payload.bookingdates.checkout,
    );
    expect(getResponse.data.additionalneeds).toBe(payload.additionalneeds);
  });
});
