"use client";

import { useActionState } from "react";
import type { ActionState } from "@/app/actions/public";

function Msg({ state }: { state: ActionState }) {
  if (!state || state.ok) return null;
  return (
    <p className="text-[13.5px] font-semibold rounded-xl px-3 py-2" style={{ background: "#fde8e2", color: "#992d15" }} role="alert">
      {state.message}
    </p>
  );
}

/** Shared email+password(+TOTP) login form. `action` is a server action passed as prop. */
export function LoginForm({ action, title, hint, totp = false }: { action: (p: ActionState, f: FormData) => Promise<ActionState>; title: string; hint: string; totp?: boolean }) {
  const [state, fn, pending] = useActionState(action, null);
  return (
    <form action={fn} className="card-float p-6 flex flex-col gap-3.5 w-full max-w-[420px]" aria-label={title}>
      <h1 className="display text-[26px]">{title}</h1>
      <p className="text-[13.5px]" style={{ color: "var(--fg-muted)" }}>{hint}</p>
      <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">Email
        <input name="email" type="email" required className="field" autoComplete="username" />
      </label>
      <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">Password
        <input name="password" type="password" required className="field" autoComplete="current-password" />
      </label>
      {totp && (
        <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">2FA code (6 digits)
          <input name="totp" inputMode="numeric" pattern="[0-9]{6}" className="field font-mono" autoComplete="one-time-code" />
        </label>
      )}
      <Msg state={state} />
      <button className="pill-btn btn-primary" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
