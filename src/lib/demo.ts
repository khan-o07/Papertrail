export const demoEmails = ["alice@test.com", "bob@test.com"];
export const userCookie = "papertrail-user";

export function demoEnabled() {
  return process.env.PAPERTRAIL_DEMO === "true" ||
    (process.env.NODE_ENV === "development" && process.env.PAPERTRAIL_DEMO !== "false");
}
