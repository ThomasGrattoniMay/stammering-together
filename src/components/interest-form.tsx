"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useForm, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import type { PartnershipEnquiry } from "@/data/types";
import { localeInfo, locales, type Locale } from "@/i18n/locales";
import { downloadText } from "@/lib/dates";
import { useMounted } from "@/lib/hooks";

const interests = ["listing", "events", "resources", "enquiries", "community", "pilot", "feedback", "international"] as const;

export const enquirySchema = z.object({
  organisation: z.string().trim().min(2, "organisation").max(160),
  country: z.string().trim().min(2, "country").max(80),
  website: z.string().trim().max(200).refine((v) => !v || /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(v), "website"),
  contactName: z.string().trim().min(2, "contactName").max(120),
  role: z.string().trim().min(2, "role").max(120),
  email: z.email("email"),
  language: z.string(),
  interests: z.array(z.string()).min(1, "interests"),
  message: z.string().trim().max(1500, "message"),
  consent: z.literal(true, "consent"),
});
type Values = z.input<typeof enquirySchema>;

const live = Boolean(siteConfig.contact.formEndpoint);
type Result = { state: "demo" | "sent" | "failed"; data: PartnershipEnquiry };

export function InterestForm() {
  const t = useTranslations("form");
  const locale = useLocale() as Locale;
  const uid = useId();
  /* Until the page is interactive, a click would send the fields in the address bar. */
  const ready = useMounted();
  const [result, setResult] = useState<Result | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<Values>({
    resolver: zodResolver(enquirySchema) as never,
    defaultValues: { organisation: "", country: "", website: "", contactName: "", role: "", email: "", language: locale, interests: [], message: "" },
  });
  useEffect(() => { if (result) panel.current?.focus(); }, [result]);

  const submit = handleSubmit(async (values) => {
    const data = values as PartnershipEnquiry;
    if (!live) return setResult({ state: "demo", data });
    try {
      const r = await fetch(siteConfig.contact.formEndpoint!, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
      setResult({ state: r.ok ? "sent" : "failed", data });
    } catch { setResult({ state: "failed", data }); }
  });

  const summary = (d: PartnershipEnquiry) => [
    `${t("organisation")}: ${d.organisation}`, `${t("country")}: ${d.country}`, d.website && `${t("website")}: ${d.website}`, `${t("contactName")}: ${d.contactName}`, `${t("role")}: ${d.role}`, `${t("email")}: ${d.email}`,
    `${t("language")}: ${localeInfo[d.language as Locale]?.native ?? d.language}`, `${t("interests")}: ${d.interests.map((i) => t(`interest.${i as (typeof interests)[number]}`)).join("; ")}`, d.message && `${t("message")}: ${d.message}`,
  ].filter(Boolean).join("\n");

  if (result) return (
    <div ref={panel} tabIndex={-1} role="status" className="border border-line bg-paper p-7 outline-none sm:p-9">
      <h3 className="h3">{t(`${result.state}Title`)}</h3>
      <p className="mt-3">{t(`${result.state}Text`)}</p>
      {result.state !== "sent" && <pre className="mt-5 max-h-64 overflow-auto bg-sage p-4 font-sans text-[14.5px] leading-relaxed whitespace-pre-wrap">{summary(result.data)}</pre>}
      <div className="mt-6 flex flex-wrap gap-3">
        {result.state !== "sent" && <button type="button" className="btn btn-ink" onClick={() => downloadText("expression-of-interest.txt", summary(result.data), "text/plain")}>{t("download")}</button>}
        {result.state !== "sent" && siteConfig.contact.email && <a className="btn btn-line" href={`mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(t("subject"))}&body=${encodeURIComponent(summary(result.data))}`}>{t("byEmail")}</a>}
        <button type="button" className="btn btn-line" onClick={() => { if (result.state === "sent") reset(); setResult(null); }}>{t("again")}</button>
      </div>
    </div>
  );

  const field = (name: "organisation" | "country" | "website" | "contactName" | "role" | "email", props: { type?: string; autoComplete?: string; optional?: boolean }) => (
    <Field key={name} id={`${uid}-${name}`} label={t(name)} optional={props.optional ? t("optional") : undefined} error={errors[name] && t(`error.${name}`)} registration={register(name)} type={props.type} autoComplete={props.autoComplete} />
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      {!live && <p className="border-s-2 border-straw-deep bg-paper px-4 py-3 text-[15px]">{t("demoNotice")}</p>}
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        {field("organisation", { autoComplete: "organization" })}{field("country", { autoComplete: "country-name" })}{field("contactName", { autoComplete: "name" })}{field("role", { autoComplete: "organization-title" })}
        {field("email", { type: "email", autoComplete: "email" })}{field("website", { type: "url", autoComplete: "url", optional: true })}
      </div>
      <fieldset aria-describedby={errors.interests ? `${uid}-interests-error` : undefined}>
        <legend className="font-semibold">{t("interests")}</legend>
        <div className="mt-2 grid gap-x-6 sm:grid-cols-2">{interests.map((i) => <label key={i} className="flex min-h-11 cursor-pointer items-center gap-3 text-[16px]"><input type="checkbox" value={i} {...register("interests")} className="size-5 shrink-0 accent-teal" />{t(`interest.${i}`)}</label>)}</div>
        {errors.interests && <p id={`${uid}-interests-error`} role="alert" className="mt-1 text-[15px] font-medium text-clay-ink">{t("error.interests")}</p>}
      </fieldset>
      <div className="max-w-xs"><label htmlFor={`${uid}-lang`} className="mb-1.5 block font-semibold">{t("language")}</label><select id={`${uid}-lang`} {...register("language")} className="field h-12 w-full px-3">{locales.map((l) => <option key={l} value={l} lang={localeInfo[l].tag}>{localeInfo[l].native}</option>)}</select></div>
      <div><label htmlFor={`${uid}-message`} className="mb-1.5 block font-semibold">{t("message")} <span className="font-normal text-muted">({t("optional")})</span></label><textarea id={`${uid}-message`} rows={4} {...register("message")} className="field w-full px-3.5 py-3" /></div>
      <div>
        <label className="flex cursor-pointer items-start gap-3"><input type="checkbox" {...register("consent")} aria-invalid={Boolean(errors.consent)} aria-describedby={`${uid}-privacy`} className="mt-1 size-5 shrink-0 accent-teal" /><span>{t("consent")}</span></label>
        {errors.consent && <p role="alert" className="mt-1 text-[15px] font-medium text-clay-ink">{t("error.consent")}</p>}
        <p id={`${uid}-privacy`} className="mt-3 text-[14.5px] text-muted">{t(live ? "privacyLive" : "privacyDemo")}</p>
      </div>
      <button type="submit" disabled={!ready || isSubmitting} className="btn btn-ink w-full sm:w-auto">{t(live ? "submit" : "submitDemo")}</button>
    </form>
  );
}

function Field({ id, label, optional, error, registration, ...rest }: { id: string; label: string; optional?: string; error?: string; registration: UseFormRegisterReturn; type?: string; autoComplete?: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">{label} {optional && <span className="font-normal text-muted">({optional})</span>}</label>
      <input id={id} {...registration} {...rest} aria-invalid={Boolean(error)} aria-required={!optional} aria-describedby={error ? `${id}-error` : undefined} className="field h-12 w-full px-3.5" />
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-[15px] font-medium text-clay-ink">{error}</p>}
    </div>
  );
}

export function InterestSection({ headingLevel: H = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const t = useTranslations("form");
  return (
    <section id="interest" className="day tint">
      <div className="wrap grid gap-12 py-20 lg:grid-cols-[5fr_7fr] lg:gap-28 lg:py-36">
        <div className="lg:sticky lg:top-28 lg:self-start"><H className={H === "h1" ? "h1" : "h2"}>{t("title")}</H><p className="lead mt-6">{t("text")}</p>
          <ol className="mt-8 border-t border-line">{(["one", "two", "three"] as const).map((k, i) => <li key={k} className="flex gap-4 border-b border-line py-4"><span className="font-serif text-[1.2rem] text-teal">{i + 1}</span>{t(`after.${k}`)}</li>)}</ol>
          {siteConfig.contact.email && <p className="mt-6">{t("or")} <a className="link" href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a></p>}
        </div>
        <InterestForm />
      </div>
    </section>
  );
}
