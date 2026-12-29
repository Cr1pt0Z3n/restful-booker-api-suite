import "dotenv/config";

const requiredEnvironmentVariables = ["BASE_URL", "USERNAME", "PASSWORD"] as const;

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

const missingEnvironmentVariables = requiredEnvironmentVariables.filter(
  (name) => !process.env[name]?.trim(),
);

if (missingEnvironmentVariables.length > 0) {
  throw new Error(
    `Missing required environment variables: ${missingEnvironmentVariables.join(", ")}. ` +
      "Set them in the environment or in a .env file.",
  );
}

export const config = {
  baseUrl: readRequiredEnvironmentVariable("BASE_URL"),
  credentials: {
    username: readRequiredEnvironmentVariable("USERNAME"),
    password: readRequiredEnvironmentVariable("PASSWORD"),
  },
} as const;
