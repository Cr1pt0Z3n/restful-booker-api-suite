import "dotenv/config";

const requiredEnvironmentVariables = [
  "API_BASE_URL",
  "USERNAME",
  "PASSWORD",
] as const;

type RequiredEnvironmentVariable = (typeof requiredEnvironmentVariables)[number];

function readRequiredEnvironmentVariable(
  name: RequiredEnvironmentVariable,
): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. Set it in the environment or in a .env file.`,
    );
  }

  return value;
}

const baseUrl = process.env.API_BASE_URL?.trim();

if (!baseUrl) {
  throw new Error(
    "Missing required environment variable: API_BASE_URL. Set it in the environment or in a .env file.",
  );
}

const missingEnvironmentVariables = requiredEnvironmentVariables.filter(
  (name) => name === "API_BASE_URL" ? false : !process.env[name]?.trim(),
);

if (missingEnvironmentVariables.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missingEnvironmentVariables.join(", ")}. ` +
      "Set them in the environment or in a .env file.",
  );
}

export const config = {
  baseUrl,
  credentials: {
    username: readRequiredEnvironmentVariable("USERNAME"),
    password: readRequiredEnvironmentVariable("PASSWORD"),
  },
} as const;
