import { expect } from "@playwright/test";

const MAILPIT_URL = process.env.MAILPIT_URL || "http://127.0.0.1:54324";

export const VERIFY_SUBJECT = "Xác nhận email của bạn";

type Mail = { subject: string; html: string };

/** Every email sent to an address, newest first. */
export async function mailsTo(email: string): Promise<Mail[]> {
  const search = await getJson<{ messages: { ID: string }[] }>(
    `/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`,
  );
  return Promise.all(
    search.messages.map(async ({ ID }) => {
      const message = await getJson<{ Subject: string; HTML: string }>(`/api/v1/message/${ID}`);
      return { subject: message.Subject, html: message.HTML };
    }),
  );
}

/** Waits for the newest email to an address. */
export async function waitForMail(email: string): Promise<Mail> {
  await expect.poll(async () => (await mailsTo(email)).length, { message: `email to ${email}` }).toBeGreaterThan(0);
  return (await mailsTo(email))[0];
}

/** The link in an email whose URL contains `path`. */
export function linkIn(mail: Mail, path: string): string {
  const links = [...mail.html.matchAll(/href="([^"]+)"/g)].map(([, href]) => href.replaceAll("&amp;", "&"));
  const link = links.find((href) => href.includes(path));
  if (!link) throw new Error(`No link to ${path} in "${mail.subject}"`);
  return link;
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(MAILPIT_URL + path);
  if (!response.ok) throw new Error(`Mailpit ${path}: HTTP ${response.status}`);
  return response.json() as Promise<T>;
}
