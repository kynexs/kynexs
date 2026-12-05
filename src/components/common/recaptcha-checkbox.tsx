"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const SCRIPT_ID = "google-recaptcha-v2";
const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY ?? "";

type Grecaptcha = {
  ready: (cb: () => void) => void;
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: "dark" | "light";
      callback?: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    },
  ) => number;
  reset: (widgetId?: number) => void;
};

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
  }
}

function loadScript(): Promise<void> {
  if (window.grecaptcha?.render) return Promise.resolve();

  const existing = document.getElementById(SCRIPT_ID);
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("reCAPTCHA script failed")),
        { once: true },
      );
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.src = "https://www.google.com/recaptcha/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("reCAPTCHA script failed"));
    document.head.appendChild(script);
  });
}

export function RecaptchaCheckbox({
  onChange,
  className,
  error,
}: {
  onChange: (token: string) => void;
  className?: string;
  error?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    if (!SITE_KEY) return;

    let cancelled = false;

    const mount = async () => {
      try {
        await loadScript();
      } catch (err) {
        console.error(err);
        onChangeRef.current("");
        return;
      }
      if (cancelled || !containerRef.current || !window.grecaptcha) return;

      window.grecaptcha.ready(() => {
        if (cancelled || !containerRef.current || !window.grecaptcha) return;
        containerRef.current.innerHTML = "";
        widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
          sitekey: SITE_KEY,
          theme: "dark",
          callback: (token) => onChangeRef.current(token),
          "expired-callback": () => onChangeRef.current(""),
          "error-callback": () => onChangeRef.current(""),
        });
      });
    };

    void mount();

    return () => {
      cancelled = true;
      onChangeRef.current("");
      widgetIdRef.current = null;
      if (containerRef.current) containerRef.current.innerHTML = "";
    };
  }, []);

  if (!SITE_KEY) {
    return (
      <p role="alert" className="text-sm text-status-danger">
        reCAPTCHA is not configured. Set NEXT_PUBLIC_RECAPTCHA_SITE_KEY.
      </p>
    );
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div ref={containerRef} />
      {error ? (
        <p role="alert" className="text-sm text-status-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
