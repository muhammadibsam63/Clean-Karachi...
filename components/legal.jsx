"use client";
import { PageHero, Section } from "./public";
const Doc = ({ eyebrow, title, text, sections }) => (<>
  <PageHero eyebrow={eyebrow} title={title} text={text} />
  <Section>
    <div className="mx-auto max-w-3xl space-y-8">
      {sections.map(([h, body]) => (
        <div key={h}><h2 className="font-display text-xl font-bold text-goldbright">{h}</h2>
          {body.map((p, i) => <p key={i} className="mt-2.5 leading-relaxed text-sub">{p}</p>)}</div>
      ))}
      <p className="text-sm text-mute">Last updated: December 2026. Questions: muhammadibsam63@gmail.com</p>
    </div>
  </Section>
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
