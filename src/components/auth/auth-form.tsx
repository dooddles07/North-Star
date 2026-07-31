"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Info, Loader2 } from "lucide-react";

import { StarMark } from "@/components/layout/logo";
import { photo } from "@/lib/images";
import { nameFromEmail, useSession } from "@/store/session";
import { cn } from "@/lib/utils";

type Mode = "login" | "register";

const COPY = {
  login: {
    title: "Welcome back",
    blurb: "Your garage, orders and wishlist are waiting.",
    action: "Sign in",
    altPrompt: "Need an account?",
    altLabel: "Create one",
    altHref: "/register",
  },
  register: {
    title: "Create your garage",
    blurb: "Save your vehicles once and every part gets checked against them.",
    action: "Create account",
    altPrompt: "Already registered?",
    altLabel: "Sign in",
    altHref: "/login",
  },
} as const;

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const signIn = useSession((s) => s.signIn);
  const copy = COPY[mode];

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; name?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();

    const next: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email address.";
    if (password.length < 8) next.password = "Use at least 8 characters.";
    if (mode === "register" && name.trim().length < 2) next.name = "Tell us what to call you.";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    // The password is validated above and then discarded. It is never stored,
    // persisted or sent anywhere - see src/store/session.ts.
    setPassword("");
    window.setTimeout(() => {
      signIn({ name: mode === "register" ? name.trim() : nameFromEmail(email), email });
      router.push("/account");
    }, 550);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Form side */}
      <div className="flex flex-col justify-center px-4 py-24 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-10 inline-flex items-center gap-2.5">
            <StarMark className="size-5 text-signal" />
            <span className="font-display text-sm font-bold text-chrome">North Star</span>
          </Link>

          <h1 className="heading-tight text-3xl font-bold text-chrome sm:text-4xl">{copy.title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-chrome-dim">{copy.blurb}</p>

          <div className="mt-6 flex items-start gap-3 border border-steel bg-surface p-4">
            <Info className="mt-0.5 size-4 shrink-0 text-amber" aria-hidden />
            <p className="text-xs leading-relaxed text-chrome-dim">
              <span className="font-semibold text-amber">Demo sign-in.</span> There is no server and
              no real account. Any valid-looking email works, and the password is checked for length
              then discarded - it is never stored or sent anywhere.
            </p>
          </div>

          <form onSubmit={submit} noValidate className="mt-8 space-y-5">
            {mode === "register" ? (
              <Field
                id="name"
                label="Name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={setName}
                error={errors.name}
              />
            ) : null}

            <Field
              id="email"
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={setEmail}
              error={errors.email}
            />

            <Field
              id="password"
              label="Password"
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={setPassword}
              error={errors.password}
              hint="Minimum 8 characters"
            />

            <button
              type="submit"
              disabled={busy}
              className="flex h-12 w-full items-center justify-center gap-2 border border-signal bg-signal text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-signal-hot disabled:opacity-70"
            >
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {copy.action}
            </button>
          </form>

          <p className="mt-6 text-sm text-chrome-dim">
            {copy.altPrompt}{" "}
            <Link href={copy.altHref} className="text-chrome underline underline-offset-4 hover:text-signal-hot">
              {copy.altLabel}
            </Link>
          </p>
        </div>
      </div>

      {/* Image side */}
      <div className="relative hidden lg:block">
        <Image
          src={photo("garageCyan", 1400, 1800)}
          alt=""
          fill
          sizes="50vw"
          className="object-cover opacity-70"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-carbon via-carbon/30 to-transparent" />
        <blockquote className="absolute inset-x-0 bottom-0 p-14">
          <p className="heading-tight max-w-md text-2xl font-bold text-chrome">
            &ldquo;Save the car once. Stop cross-referencing part numbers forever.&rdquo;
          </p>
          <footer className="spec mt-4">North Star fitment engine</footer>
        </blockquote>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  type,
  value,
  onChange,
  error,
  hint,
  autoComplete,
}: {
  id: string;
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  autoComplete?: string;
}) {
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      {/* Visible label, never placeholder-only. */}
      <label htmlFor={id} className="spec mb-2 block text-chrome">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className={cn(
          "h-12 w-full border bg-carbon px-3 text-sm text-chrome transition-colors focus:outline-none",
          error ? "border-destructive focus:border-destructive" : "border-steel focus:border-signal",
        )}
      />
      {/* Error sits next to the field it belongs to, not in a summary at the top. */}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-2 text-xs text-chrome-dim">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
