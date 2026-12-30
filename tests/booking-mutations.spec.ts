import { afterAll, describe, expect, it } from "vitest";
import { apiClient } from "../client/apiClient.js";
import { buildBooking, type Booking } from "../fixtures/booking.js";
import { getAuthToken } from "../helpers/auth.js";

type BookingResponse = {
  bookingid: number;
  booking: Booking;
};

describe("Restful Booker booking mutations", () => {
  const createdBookingIds: number[] = [];

  async function createBooking(
    payload: Booking = buildBooking(),
  ): Promise<{ bookingId: number; payload: Booking }> {
    const response = await apiClient.post<BookingResponse, Booking>(
      "/booking",
      payload,
    );
    const bookingId = response.data.bookingid;
    createdBookingIds.push(bookingId);

    expect(response.status).toBe(200);
    expect(Number.isInteger(bookingId)).toBe(true);
    expect(response.data.booking).toEqual(payload);

    return { bookingId, payload };
  }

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

  it("PATCH updates only the supplied fields", async () => {
    const { bookingId, payload } = await createBooking();
    const token = await getAuthToken();
    const partialUpdate = {
      firstname: "Grace",
      totalprice: 450,
    };

    const patchResponse = await apiClient.patch<
      Booking,
      Partial<Booking>
    >(`/booking/${bookingId}`, partialUpdate, {
      headers: {
        Cookie: `token=${token}`,
      },
    });

    expect(patchResponse.status).toBe(200);
    expect(patchResponse.data).toEqual({
      ...payload,
      ...partialUpdate,
    });

    const getResponse = await apiClient.get<Booking>(
      `/booking/${bookingId}`,
    );

    expect(getResponse.status).toBe(200);
    expect(getResponse.data).toEqual({
      ...payload,
      ...partialUpdate,
    });
  });

  it("PUT replaces the complete booking", async () => {
    const { bookingId } = await createBooking();
    const token = await getAuthToken();
    const replacement = buildBooking({
      firstname: "Katherine",
      lastname: "Johnson",
      totalprice: 510,
      depositpaid: false,
      bookingdates: {
        checkin: "2027-08-10",
        checkout: "2027-08-14",
      },
      additionalneeds: "Late checkout",
    });
    const putResponse = await apiClient.put<Booking, Booking>(
      `/booking/${bookingId}`,
      replacement,
      {
        headers: {
          Cookie: `token=${token}`,
        },
      },
    );

    expect(putResponse.status).toBe(200);
    expect(putResponse.data).toEqual(replacement);

    const getResponse = await apiClient.get<Booking>(
      `/booking/${bookingId}`,
    );

    expect(getResponse.status).toBe(200);
    expect(getResponse.data).toEqual(replacement);
  });

  it("DELETE removes the booking and returns 201", async () => {
    const { bookingId } = await createBooking();
    const token = await getAuthToken();

    const deleteResponse = await apiClient.delete(
      `/booking/${bookingId}`,
      {
        headers: {
          Cookie: `token=${token}`,
        },
      },
    );

    // Restful Booker returns 201 Created on DELETE, rather than 204 No Content.
    expect(deleteResponse.status).toBe(201);
    createdBookingIds.splice(createdBookingIds.indexOf(bookingId), 1);

    await expect(
      apiClient.get(`/booking/${bookingId}`),
    ).rejects.toMatchObject({
      response: {
        status: 404,
      },
    });
  });

  it("PATCH without authentication returns 403", async () => {
    const { bookingId } = await createBooking();

    await expect(
      apiClient.patch<Booking, Partial<Booking>>(
        `/booking/${bookingId}`,
        { firstname: "NoAuth" },
      ),
    ).rejects.toMatchObject({
      response: {
        status: 403,
      },
    });
  });

  it("PATCH with an invalid token returns 403", async () => {
    const { bookingId } = await createBooking();

    await expect(
      apiClient.patch<Booking, Partial<Booking>>(
        `/booking/${bookingId}`,
        { firstname: "InvalidToken" },
        {
          headers: {
            Cookie: "token=invalid123",
          },
        },
      ),
    ).rejects.toMatchObject({
      response: {
        status: 403,
      },
    });
  });

  it("GET nonexistent and non-numeric booking ids", async () => {
    await expect(
      apiClient.get("/booking/999999999"),
    ).rejects.toMatchObject({
      response: {
        status: 404,
      },
    });

    // The live API treats a non-numeric id as 404, rather than 400.
    await expect(
      apiClient.get("/booking/abc"),
    ).rejects.toMatchObject({
      response: {
        status: 404,
      },
    });
  });
});
