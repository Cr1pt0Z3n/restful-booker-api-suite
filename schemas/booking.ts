export const bookingSchema = {
  type: "object",
  required: [
    "firstname",
    "lastname",
    "totalprice",
    "depositpaid",
    "bookingdates",
  ],
  properties: {
    firstname: {
      type: "string",
    },
    lastname: {
      type: "string",
    },
    totalprice: {
      type: "integer",
    },
    depositpaid: {
      type: "boolean",
    },
    bookingdates: {
      type: "object",
      required: ["checkin", "checkout"],
      properties: {
        checkin: {
          type: "string",
          format: "date",
        },
        checkout: {
          type: "string",
          format: "date",
        },
      },
      additionalProperties: false,
    },
    additionalneeds: {
      type: "string",
    },
  },
  additionalProperties: false,
} as const;

export const bookingIdSchema = {
  type: "object",
  required: ["bookingid"],
  properties: {
    bookingid: {
      type: "integer",
    },
  },
  additionalProperties: false,
} as const;
