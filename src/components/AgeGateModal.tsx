"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { GreenVaultWordmark } from "@/components/GreenVaultWordmark";
import {
  ageConfirmationCookieString,
  shouldShowClientAgeGate,
} from "@/lib/age-gate";

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

function currentVisitor() {
  return {
    cookieHeader: document.cookie,
    userAgent: navigator.userAgent,
    webdriver: Boolean(navigator.webdriver),
  };
}

export function AgeGateModal() {
  const pathname = usePathname() || "/";
  const titleId = useId();
  const copyId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [declined, setDeclined] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const show = shouldShowClientAgeGate({
      pathname,
      ...currentVisitor(),
    });
    setOpen(show);
    if (!show) setDeclined(false);
  }, [mounted, pathname]);

  useEffect(() => {
    if (!open) return;

    const html = document.documentElement;
    const body = document.body;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.classList.add("age-gate-open");

    const previouslyFocused = document.activeElement as HTMLElement | null;
    confirmRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const nodes = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (node) => !node.hasAttribute("disabled") && node.tabIndex !== -1,
      );
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
      body.classList.remove("age-gate-open");
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus?.();
    };
  }, [open, declined]);

  async function confirmAge() {
    if (submitting) return;
    setSubmitting(true);
    const secure = window.location.protocol === "https:";
    document.cookie = ageConfirmationCookieString({ secure });
    try {
      const form = new FormData();
      form.set("next", pathname || "/");
      await fetch("/api/age", {
        method: "POST",
        body: form,
        headers: { Accept: "application/json" },
        credentials: "same-origin",
      });
    } catch {
      // The first-party cookie is already set; the popup can still close.
    }
    setOpen(false);
    setDeclined(false);
    setSubmitting(false);
  }

  // Stay out of the server HTML so crawlers receive the real page with no overlay copy.
  if (!mounted || !open) return null;

  return (
    <div className="age-gate-root" data-age-gate="">
      <div className="age-gate-backdrop" aria-hidden="true" />
      <div
        ref={dialogRef}
        className="age-gate-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={copyId}
      >
        <p className="age-gate-kicker">Adults 21+</p>
        <div className="age-gate-mark">
          <GreenVaultWordmark size="hero" />
        </div>
        <h2 id={titleId} className="age-gate-title">
          Are you 21 or older?
        </h2>
        <p id={copyId} className="age-gate-copy">
          Green Vault is an independent cannabis review site for adults 21 and over. Not a
          store. Green Vault does not sell cannabis. Reviews are user opinions.
        </p>
        <p className="age-gate-note">
          By entering, you confirm you are 21 or older and accept the site{" "}
          <Link href="/privacy">Privacy</Link> and <Link href="/terms">Terms</Link>.
        </p>
        <div className="age-gate-actions">
          <button
            ref={confirmRef}
            type="button"
            className="age-gate-confirm"
            onClick={confirmAge}
            disabled={submitting}
          >
            I am 21 or older
          </button>
          <button
            type="button"
            className="age-gate-exit"
            onClick={() => setDeclined(true)}
          >
            Under 21 / Exit
          </button>
        </div>
        {declined ? (
          <p role="alert" className="age-gate-declined">
            You must be 21 or older to enter Green Vault.{" "}
            <a href="https://www.google.com/">Leave this site</a>
          </p>
        ) : null}
      </div>
    </div>
  );
}
