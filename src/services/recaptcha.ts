import "server-only";

type SiteVerifyResponse = {
  success: boolean;
  "error-codes"?: string[];
};

/** Verify a reCAPTCHA v2 checkbox token with Google. Fail closed if unset. */
export async function assertRecaptcha(token: string | undefined): Promise<void> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) {
    throw new Error("reCAPTCHA is not configured.");
  }
  if (!token?.trim()) {
    throw new Error("Confirm you're not a robot.");
  }

  const body = new URLSearchParams({
    secret,
    response: token.trim(),
  });

  let data: SiteVerifyResponse;
  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!res.ok) {
      throw new Error(`siteverify HTTP ${res.status}`);
    }
    data = (await res.json()) as SiteVerifyResponse;
  } catch (error) {
    console.error("reCAPTCHA verify failed", error);
    throw new Error("Couldn't verify reCAPTCHA. Try again.");
  }

  if (!data.success) {
    throw new Error("Confirm you're not a robot.");
  }
}
