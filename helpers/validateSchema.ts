import Ajv from "ajv";

const ajv = new Ajv({
  allErrors: true,
  formats: {
    date: (value: string): boolean => {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

      if (!match) {
        return false;
      }

      const [, yearText, monthText, dayText] = match;
      const year = Number(yearText);
      const month = Number(monthText);
      const day = Number(dayText);
      const date = new Date(Date.UTC(year, month - 1, day));

      return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
      );
    },
  },
});

export function validateAgainstSchema(schema: object, data: unknown): void {
  const validate = ajv.compile(schema);
  const valid = validate(data);

  if (valid) {
    return;
  }

  const errors = (validate.errors ?? [])
    .map((error) => `${error.instancePath || "/"} ${error.message ?? "invalid"}`)
    .join("; ");

  throw new Error(`Schema validation failed: ${errors}`);
}
