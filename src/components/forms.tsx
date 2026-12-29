"use client";

import { useActionState, useEffect, useState } from "react";
import { submitLead, bookOrientation, type ActionState } from "@/app/actions/public";
import { approveProposal } from "@/app/actions/proposals";
import { waLink } from "@/lib/format";

/** Hidden attribution fields: copies UTM params from the URL at mount. */
export function UtmFields({ source }: { source: string }) {
  const [utm, setUtm] = useState<{ s: string; m: string; c: string; l: string }>({ s: "", m: "", c: "", l: "" });
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setUtm({
      s: q.get("utm_source") || "",
      m: q.get("utm_medium") || "",
      c: q.get("utm_campaign") || "",
      l: window.location.pathname + (window.location.search || ""),
    });
  }, []);
  return (
    <>
      <input type="hidden" name="source" value={source} />
      <input type="hidden" name="utm_source" value={utm.s} />
      <input type="hidden" name="utm_medium" value={utm.m} />
      <input type="hidden" name="utm_campaign" value={utm.c} />
      <input type="hidden" name="landing" value={utm.l} />
    </>
  );
}

function Err({ state }: { state: ActionState }) {
  if (!state || state.ok) return null;
  return (
    <p className="text-[13.5px] font-semibold rounded-xl px-3 py-2" style={{ background: "#fde8e2", color: "#992d15" }} role="alert">
      {state.field ? `${state.field}: ` : ""}
      {state.message}
    </p>
  );
}

type LeadKind = "contact" | "agency_audit" | "white_label" | "admission" | "diploma_inquiry";

/** Unified public lead form — every CTA uses this; one leads row per submit. */
export function LeadForm({
  type,
  interest,
  source = "website",
  title,
  submitLabel,
  compact = false,
}: {
  type: LeadKind;
  interest?: string;
  source?: string;
  title?: string;
  submitLabel?: string;
  compact?: boolean;
}) {
  const [state, action, pending] = useActionState(submitLead, null);
  const [ref, setRef] = useState<string | null>(null);
  useEffect(() => {
    if (state?.ok && state.ref) setRef(state.ref);
  }, [state]);

  if (ref) {
    return (
      <div className="card-float p-6 flex flex-col gap-3" role="status">
        <span className="chip chip-green">RECEIVED ✓</span>
        <h3 className="display text-[22px]">Thank you — your request is in our pipeline.</h3>
        <p className="text-[15px]" style={{ color: "var(--fg-muted)" }}>
          Your reference number is <strong className="font-mono">{ref}</strong>. Our team follows up within one working day
          (Mon–Sat, 9 AM–7 PM PKT). Fastest reply is on WhatsApp:
        </p>
        <a className="pill-btn btn-saffron w-fit" target="_blank" rel="noreferrer"
          href={waLink(`Hi Webdo Solutions — I just submitted request ${ref}. Name: `)}>
          Continue on WhatsApp →
        </a>
      </div>
    );
  }

  return (
    <form action={action} className="card-float p-6 flex flex-col gap-3.5" aria-label={title || "Contact form"}>
      {title && <h3 className="display text-[22px]">{title}</h3>}
      <UtmFields source={source} />
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="interest" value={interest || ""} />
      <div className={compact ? "flex flex-col gap-3.5" : "grid grid-cols-1 sm:grid-cols-2 gap-3.5"}>
        <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">
          Full name
          <input name="name" required maxLength={120} className="field" placeholder="e.g. Ali Raza" />
        </label>
        <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">
          Phone / WhatsApp
          <input name="phone" required className="field" placeholder="+92 3XX XXXXXXX" />
        </label>
        <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">
          Email {type === "agency_audit" ? "(required)" : "(optional)"}
          <input name="email" type="email" className="field" placeholder="you@example.com" />
        </label>
        {type !== "white_label" && (
          <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">
            {type === "agency_audit" ? "Website to audit" : "Interested in"}
            <input name="interestDisplay" className="field" disabled value={interest || "General enquiry"} />
          </label>
        )}
        {type === "white_label" && (
          <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">
            Your agency &amp; end-client industry
            <input name="agency" className="field" placeholder="e.g. BrightMedia — law firms, UK" maxLength={160} />
          </label>
        )}
      </div>
      <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">
        Message (optional)
        <textarea name="message" rows={3} maxLength={2000} className="field" placeholder="Tell us what you need…" />
      </label>
      <Err state={state} />
      <button className="pill-btn btn-primary w-fit" disabled={pending}>
        {pending ? "Sending…" : submitLabel || "Send request"}
      </button>
    </form>
  );
}

/** Orientation booking form (M2) — capacity enforced server-side. */
export function OrientationForm({
  sessions,
}: {
  sessions: { id: number; label: string; full: boolean; seatsLeft: number }[];
}) {
  const [state, action, pending] = useActionState(bookOrientation, null);
  const [ref, setRef] = useState<string | null>(null);
  useEffect(() => {
    if (state?.ok && state.ref) setRef(state.ref);
  }, [state]);

  if (ref) {
    return (
      <div className="card-float p-6 flex flex-col gap-3" role="status">
        <span className="chip chip-green">SEAT RESERVED ✓</span>
        <h3 className="display text-[24px]">You&apos;re on the list — {ref}</h3>
        <p className="text-[15px]" style={{ color: "var(--fg-muted)" }}>
          Your private joining link and the WhatsApp group invite are waiting on your confirmation page.
        </p>
        <a className="pill-btn btn-saffron w-fit" href={`/orientation/confirmed/${ref}`}>Open my confirmation →</a>
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="card-float p-6">
        <h3 className="display text-[22px]">No sessions scheduled right now</h3>
        <p className="text-[15px] mt-2" style={{ color: "var(--fg-muted)" }}>
          New orientation dates are announced in our WhatsApp channel. Message us and we&apos;ll save you a seat for the next batch.
        </p>
        <a className="pill-btn btn-saffron w-fit mt-4" target="_blank" rel="noreferrer" href={waLink("Hi! Please reserve me a seat for the next free orientation class.")}>
          Reserve via WhatsApp →
        </a>
      </div>
    );
  }

  return (
    <form action={action} className="card-float p-6 flex flex-col gap-3.5">
      <input type="hidden" name="source" value="website" />
      <h3 className="display text-[22px]">Reserve your free seat</h3>
      <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">
        Choose a session
        <select name="session_id" required className="field" defaultValue={sessions.find((s) => !s.full)?.id}>
          {sessions.map((s) => (
            <option key={s.id} value={s.id} disabled={s.full}>
              {s.label}
              {s.full ? " — FULL" : ` — ${s.seatsLeft} seat${s.seatsLeft === 1 ? "" : "s"} left`}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">
          Full name
          <input name="name" required maxLength={120} className="field" placeholder="e.g. Fatima Khan" />
        </label>
        <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">
          Phone / WhatsApp
          <input name="phone" required className="field" placeholder="+92 3XX XXXXXXX" />
        </label>
      </div>
      <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">
        Email
        <input name="email" type="email" required className="field" placeholder="you@example.com" />
      </label>
      <p className="text-[12.5px]" style={{ color: "var(--fg-muted)" }}>
        Your joining link is shared automatically after booking, and again in the batch WhatsApp group 24h &amp; 1h before class.
      </p>
      <Err state={state} />
      <button className="pill-btn btn-saffron w-fit" disabled={pending}>
        {pending ? "Reserving…" : "Reserve my free seat →"}
      </button>
    </form>
  );
}

export function VerifyForm() {
  const [pending, setPending] = useState(false);
  return (
    <form
      className="flex flex-col sm:flex-row gap-2 w-full"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setPending(true);
        window.location.href = `/verify-certificate?id=${encodeURIComponent(String(fd.get("cert_id") || "").trim().toUpperCase())}`;
      }}
    >
      <input name="cert_id" required placeholder="Certificate ID, e.g. WDS-2026-8419" className="field font-mono" aria-label="Certificate ID" />
      <button className="pill-btn btn-primary shrink-0" disabled={pending}>
        {pending ? "Verifying…" : "Verify ID"}
      </button>
    </form>
  );
}

/** Proposal e-approval (M4) — typed signature + timestamp. */
export function ApproveForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(approveProposal, null);
  if (state?.ok) {
    return (
      <div className="rounded-[16px] px-5 py-4" style={{ background: "var(--color-green-tint)" }} role="status">
        <span className="mono-label !text-[#075540]">{state.message}</span>
      </div>
    );
  }
  return (
    <form action={action} className="card-float p-6 flex flex-col gap-3.5">
      <input type="hidden" name="token" value={token} />
      <span className="mono-label">E-APPROVAL · TYPED SIGNATURE IS LEGALLY RECORDED WITH A TIMESTAMP</span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">
          Full name (signature)
          <input name="signature_name" required maxLength={120} className="field" placeholder="e.g. Melissa Grant" />
        </label>
        <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">
          Title / role
          <input name="signature_title" maxLength={120} className="field" placeholder="e.g. Managing Partner" />
        </label>
      </div>
      <label className="flex flex-col gap-1.5 text-[13.5px] font-semibold">
        Comment (optional — questions or requested changes)
        <textarea name="comment" rows={2} maxLength={1000} className="field" />
      </label>
      <Err state={state} />
      <div className="flex flex-wrap gap-3">
        <button name="decision" value="approved" className="pill-btn btn-saffron" disabled={pending}>
          {pending ? "Recording…" : "✓ Approve proposal"}
        </button>
        <button name="decision" value="declined" className="pill-btn btn-ghost" disabled={pending}>Request changes</button>
      </div>
    </form>
  );
}
