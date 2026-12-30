export type Booking = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: {
    checkin: string;
    checkout: string;
  };
  additionalneeds: string;
};

const defaultBooking: Booking = {
  firstname: "Ada",
  lastname: "Lovelace",
  totalprice: 325,
  depositpaid: true,
  bookingdates: {
    checkin: "2027-04-12",
    checkout: "2027-04-16",
  },
  additionalneeds: "Breakfast",
};

export function buildBooking(overrides?: Partial<Booking>): Booking {
  return {
    ...defaultBooking,
    ...overrides,
  };
}
