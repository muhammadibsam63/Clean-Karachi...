"use client";
import { PageHero } from "./public";
import { Reveal } from "./motion";

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const Doc = ({ eyebrow, title, text, sections }) => (<>
  <PageHero eyebrow={eyebrow} title={title} text={text} />
  <section className="relative overflow-hidden">
    <div className="relative mx-auto grid max-w-7xl items-start gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
      <Reveal className="lg:sticky lg:top-24 lg:col-span-4">
        <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.32em] text-[#D6AD55]"><span className="h-px w-10 bg-[#D6AD55]" />Contents</p>
        <nav aria-label={`${eyebrow} contents`} className="mt-6 border-t border-[rgba(214,173,85,.14)]">
          {sections.map(([h], i) => (
            <a key={h} href={`#${slug(h)}`} className="group flex min-h-[48px] items-center gap-4 border-b border-[rgba(214,173,85,.14)] py-3 text-sm font-semibold text-[#A1A1A1] transition hover:bg-[#0A0A0A] hover:text-[#F4D184] sm:px-3">
              <span className="font-display text-xs font-extrabold text-[#A98239]">{String(i + 1).padStart(2, "0")}</span>
              <span className="min-w-0 flex-1">{h}</span>
              <span className="h-px w-5 bg-[rgba(214,173,85,.3)] transition-all group-hover:w-9 group-hover:bg-[#D6AD55]" aria-hidden="true" />
            </a>
          ))}
        </nav>
        <p className="mt-6 text-sm leading-relaxed text-[#696969]">Last updated: December 2026.<br />Questions: <a href="mailto:muhammadibsam63@gmail.com" className="break-all text-[#D6AD55] hover:underline">muhammadibsam63@gmail.com</a></p>
      </Reveal>
      <Reveal className="min-w-0 lg:col-span-8" delay={0.08}>
        <div className="border-t border-[rgba(214,173,85,.14)]">
          {sections.map(([h, body], i) => (
            <article key={h} id={slug(h)} data-stagger className="group scroll-mt-28 border-b border-[rgba(214,173,85,.14)] py-9 first:pt-2 sm:py-11">
              <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-[#A98239]">Section {String(i + 1).padStart(2, "0")}</p>
              <h2 className="font-display mt-3 break-words text-2xl font-extrabold tracking-tight transition group-hover:text-[#F4D184] sm:text-3xl">{h}</h2>
              <span className="mt-4 block h-px w-12 bg-[#D6AD55] transition-all group-hover:w-20" aria-hidden="true" />
              {body.map((p, j) => <p key={j} className="mt-4 max-w-3xl leading-[1.85] text-[#A1A1A1]">{p}</p>)}
            </article>
          ))}
        </div>
        <p className="mt-8 text-sm text-[#696969]">Last updated: December 2026. Questions: muhammadibsam63@gmail.com</p>
      </Reveal>
    </div>
  </section>
</>);

export const PrivacyPage = () => <Doc eyebrow="Privacy Policy" title="Your data, handled with care" text="How CleanKarachi collects, uses and protects personal information."
  sections={[
    ["What we collect", ["Account details (name, email, phone, area), waste reports you submit (including photos and map pins), campaign registrations, volunteer profile information, and notification preferences.", "Environmental readings are fetched from Open-Meteo for Karachi as a city — not from your device."]],
    ["How we use it", ["To operate reporting, collection assignment, verification, campaigns, rewards and notifications; to show area-level (never precise private address) information on public maps; and to produce aggregate analytics."]],
    ["What we never do", ["We never sell personal data, never display your private address publicly, never expose passwords (stored only as secure hashes), and never present invented statistics or environmental values."]],
    ["AI processing", ["EcoAI questions may be sent to the configured AI provider (OpenRouter) to generate answers. Do not share sensitive personal information in chat. EcoAI guidance is labelled and never used to approve or verify reports automatically."]],
    ["Your rights", ["You can update your profile and notification preferences in your dashboard, and request account deletion by contacting us. Contact messages are stored in the admin inbox only."]],
    ["Security", ["Server-side role-based access control, hashed passwords, secure httpOnly session cookies, input validation, rate limiting and audit logging protect the platform."]],
  ]} />;

export const TermsPage = () => <Doc eyebrow="Terms & Conditions" title="Fair use of CleanKarachi" text="The rules that keep reporting honest and the community safe."
  sections={[
    ["Using the platform", ["CleanKarachi is free for citizens, volunteers and environmental organizations. You must provide accurate information and only report genuine environmental concerns with photos you have the right to share."]],
    ["Reports and verification", ["Submitting a report does not guarantee a specific outcome or timeline. Municipal authorities review, approve, assign and verify; their verification decides resolution. False or duplicate reports may be rejected or merged."]],
    ["Campaigns and volunteering", ["Register only for campaigns you intend to attend. Attendance is verified by organizers or authorities; reward points are awarded server-side for verified contributions only and cannot be transferred or exchanged for cash."]],
    ["Organizations", ["Organization accounts begin as Pending Verification. Verified status and campaign creation are granted by administrators after review and may be revoked for misuse."]],
    ["Prohibited conduct", ["No impersonation, harassment, illegal dumping promotion, attempts to manipulate statuses/rewards, or unauthorized access. Accounts may be deactivated for violations."]],
    ["Data accuracy", ["Air quality and weather values come from Open-Meteo and are shown with attribution; they are informational and may differ from official monitors. Statistics reflect database records at the time shown."]],
  ]} />;

export const AccessibilityPage = () => <Doc eyebrow="Accessibility" title="CleanKarachi for everyone" text="Our commitment to an accessible environmental platform."
  sections={[
    ["What we do", ["Semantic headings and landmarks, labelled form fields and buttons, keyboard-focusable controls, sufficient gold-on-graphite contrast, responsive layouts for phones and desktops, and reduced-motion support that disables animations when your device requests it."]],
    ["Maps", ["Map information is also available as a list view on the Live Garbage Map, so report details never depend on interacting with the map alone."]],
    ["Known limitations", ["Some third-party map tiles and uploaded photos may not have text descriptions. We are improving alt text and screen-reader announcements over time."]],
    ["Feedback", ["If any part of CleanKarachi is hard to use with assistive technology, contact muhammadibsam63@gmail.com or WhatsApp +92 322 8742404 and we will prioritize a fix."]],
  ]} />;
