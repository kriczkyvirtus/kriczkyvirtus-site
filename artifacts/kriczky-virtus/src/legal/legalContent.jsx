import { EVENT_TERMS, TERMS_EFFECTIVE, PRIVACY_EFFECTIVE } from "./eventTerms.jsx";

// ═══════════════════════════════════════════════════════════════════
// TERMS AND CONDITIONS (/terms) and PRIVACY POLICY (/privacy)
//
// Written from what the site actually does (brief-privacy-and-terms.md) and
// matched to the Kriczky Virtus Membership Agreement (Dec 2026): same scope
// limits, same dispute process, same recordings and media terms.
// Each section: { id, title, body: [paragraph | { list: [...] }] }.
// Paragraphs may hold <A> links. The effective dates live in lib/event-terms.json:
// update them there with any change, so the check-in record names the right version.
// ═══════════════════════════════════════════════════════════════════

export { TERMS_EFFECTIVE, PRIVACY_EFFECTIVE };

const A = ({ href, children }) => <a href={href} className="lg-link">{children}</a>;
const MAIL = <A href="mailto:ekriczky@kriczkyvirtus.com">ekriczky@kriczkyvirtus.com</A>;

/* ─────────────────────────── TERMS ─────────────────────────── */

export const TERMS = [
  {
    id: "about",
    title: "Who we are and what these terms cover",
    body: [
      "Kriczky Virtus, LLC (“Kriczky Virtus,” “we,” “us”) is a business advisory firm based in Pennsylvania. These Terms and Conditions apply when you use kriczkyvirtus.com, our free tools, scorecards and reports, our forms and booking pages, our emails and texts, and when you register for or attend any of our events.",
      <>By using the site or attending an event, you agree to these terms and to our <A href="/privacy">Privacy Policy</A>. If you do not agree, please do not use the site or attend.</>,
    ],
  },
  {
    id: "education",
    title: "Educational content, not advice",
    body: [
      "Everything we publish or present, on this site, in a tool or report, in an email, at an event or in our community, is general business education. It is not individualized tax, legal, accounting, financial or investment advice, and it does not account for your specific situation.",
      "Coordinate tax matters with your CPA and legal matters with your attorney before acting. Using the site, completing a tool or attending an event does not make you our client or create an advisory, fiduciary or other professional relationship.",
    ],
  },
  {
    id: "firms",
    title: "Two separate firms",
    body: [
      "Kriczky Virtus, LLC is not an investment adviser and does not give investment advice. Investment advisory and financial planning services are offered only by Kriczky Wealth Management LLC, a separate investment adviser registered in Pennsylvania and Virginia, under its own written agreement and disclosures. Edward Kriczky owns both firms.",
      <>Working with one firm is never a condition of working with the other. See our <A href="/disclosures">Disclosures</A> for more.</>,
    ],
  },
  {
    id: "tools",
    title: "Free tools, scorecards and reports",
    body: [
      "Our tools are self-scored and based on what you tell us. We do not check your answers. A score, a quadrant, a valuation estimate or a recommended action is an illustration based on your inputs. It is not an appraisal, a formal valuation, an audit or a recommendation to take any particular action, and it should not be relied on for any transaction.",
      "Some reports are delivered through a private link. Anyone who has the link can open the report, so please do not share it with anyone you would not want to see your results.",
    ],
  },
  {
    id: "results",
    title: "No guarantee of results",
    body: [
      "Business results depend on many factors outside our control. Examples, case studies, client stories and numbers are illustrations, not promises. We do not promise any level of revenue, profit, cash flow, business valuation estimate or tax savings, and every decision about your business and your money is yours.",
    ],
  },
  {
    id: "registration",
    title: "Event registration, deposits and tickets",
    body: [
      "Ticket prices, deposits, and any refund or guarantee terms for an event are shown on its event page or checkout when you register. Those terms apply to that registration. Payments are processed by our payment providers.",
      "Seats are limited and are confirmed only once any required deposit or ticket is paid. We may change an event's date, time, venue, speakers or agenda. If we cancel an event, we will refund what you paid for it or, if you prefer, move your seat to a later date.",
      "Owners' Roundtables: non-member tickets are for owners of businesses with $1 million or more in annual revenue. Each ticket admits one owner to one roundtable. If you buy a ticket and your business does not meet that requirement, we may cancel the ticket and refund it in full. Seats for members are included in their membership. We may stop selling non-member tickets and limit roundtables to members at any time, but we will honor any ticket already paid for or refund it in full.",
      "Owners' Roundtable refund guarantee: if you attend a roundtable on a non-member ticket and do not feel you received at least $200 worth of value, tell a member of our team in person before you leave the event and we will refund the full ticket price to your original payment method. This guarantee applies only if you attend, and requests made after you leave the event are not covered by it.",
      "If you cannot attend a roundtable you have a ticket for: email growth@kriczkyvirtus.com at least 48 hours before it starts and we will move your ticket to the next roundtable. If you tell us later than that, or do not attend, the ticket is not moved or refunded.",
    ],
  },
  {
    id: "events",
    title: "In-person events",
    intro: "These terms apply to every in-person event Kriczky Virtus hosts, including workshops, Owners' Roundtables and happy hours. Every attendee accepts them again at check-in.",
    events: true,
  },
  {
    id: "memberships",
    title: "Paid memberships",
    body: [
      "Paid memberships, including the Virtus Collective and 1-on-1 work, are governed by the Kriczky Virtus Membership Agreement you sign when you join. If that agreement differs from these terms, the agreement controls for your membership.",
      "Our free online community is hosted on Skool, and Skool's own terms also apply when you use it.",
    ],
  },
  {
    id: "messages",
    title: "Calls, texts and emails",
    body: [
      "When you give us your phone number or email on a form, you agree that Kriczky Virtus may contact you by phone, text or email, including with automated dialing systems and AI, even if your number is on a state or national Do Not Call list. Consent is not a condition of any purchase. Message and data rates may apply, and message frequency varies.",
      <>You can stop texts at any time by replying STOP, unsubscribe from emails with the link in any email, or ask us to stop calling by emailing {MAIL}.</>,
    ],
  },
  {
    id: "ip",
    title: "Our materials",
    body: [
      "The site and everything on it, including our tools, scorecards, reports, frameworks, workbooks, Sprint Ledgers, courses, videos, text, graphics and logos, belong to Kriczky Virtus or its licensors. You may use them for your own business. You may not copy, resell, republish, or use them to build a competing product or service without our written permission.",
    ],
  },
  {
    id: "use",
    title: "Using the site",
    body: [
      "Please give accurate information and do not use the site to break the law, to send spam, to submit someone else's information without their permission, to try to break or overload the site, or to scrape or copy it with automated tools. We may refuse service or remove access for anyone who misuses the site or our events.",
    ],
  },
  {
    id: "third-parties",
    title: "Other websites and services",
    body: [
      "We link to and use other companies' services, such as payment, scheduling, video and community platforms. Their own terms and privacy policies apply when you use them, and we are not responsible for their content or practices. Any outside provider we introduce you to is independent, and you choose whether to hire them.",
    ],
  },
  {
    id: "liability",
    title: "Disclaimers and limit of liability",
    body: [
      "The site, tools, content and events are provided “as is” and “as available,” without warranties of any kind, to the extent the law allows. We do not promise the site will always be available or free of errors.",
      "To the extent the law allows, Kriczky Virtus is not liable for lost profits or for indirect, incidental or consequential damages arising from your use of the site, our content or our events. Our total liability for any claim under these terms is limited to the greater of $100 or the amount you paid us for the event or service the claim is about. These limits do not apply to fraud or willful misconduct.",
      "You agree to indemnify Kriczky Virtus against third-party claims arising from your use of the site, your conduct at our events, or decisions you make, except to the extent caused by our gross negligence or willful misconduct.",
    ],
  },
  {
    id: "disputes",
    title: "Governing law and disputes",
    body: [
      "Pennsylvania law governs these terms. If a dispute comes up, we will first try to resolve it in good faith. If that fails, either party may ask for non-binding mediation in Chester County, Pennsylvania, with the mediator's fee split equally. If the dispute is not resolved within 60 days after mediation is requested, it will be settled by binding arbitration before a single arbitrator in Chester County, Pennsylvania, under the American Arbitration Association's Commercial Arbitration Rules. Each party pays its own attorney's fees unless the arbitrator decides otherwise.",
      "Claims must be brought individually, not as part of a class or group action. Either party may still bring a claim in small claims (magisterial district) court, or ask a court to stop a breach of the confidentiality, materials or recordings terms.",
    ],
  },
  {
    id: "changes",
    title: "Changes and contact",
    body: [
      "We may update these terms. The effective date at the top shows the latest version, and the version in effect when you register for or attend an event applies to that event. If any part of these terms is unenforceable, the rest stays in effect.",
      <>Questions? Email {MAIL}. Kriczky Virtus, LLC, West Chester, Pennsylvania.</>,
    ],
  },
];

export { EVENT_TERMS };

/* ─────────────────────────── PRIVACY ─────────────────────────── */

export const PRIVACY = [
  {
    id: "scope",
    title: "Who this policy covers",
    body: [
      "This Privacy Policy explains how Kriczky Virtus, LLC collects, uses and shares personal information through kriczkyvirtus.com, our tools, forms, emails, texts and events.",
      "Kriczky Wealth Management LLC is a separate investment adviser with its own privacy notice, which covers information you give it as an investment advisory client or prospective client.",
    ],
  },
  {
    id: "collect",
    title: "What we collect",
    intro: "Information you give us:",
    body: [
      { list: [
        "Contact details, such as your name, email, phone number, company name and role.",
        "Business and personal financial information you enter in our tools and questionnaires, such as revenue band, margins, cash reserves, owner pay, ownership and assets outside the business. This is self-reported, and we treat it as sensitive.",
        "Event information, such as registrations, deposits, attendance, and your check-in, including the terms you accepted and your typed signature.",
        "Photos, video and audio recorded at our in-person events, as described in our Terms and Conditions.",
        "Booking details and answers to booking questions, and anything you send us by email, text or message.",
      ] },
      "Some of our tools save your contact details as soon as you submit the first step, even if you do not finish the rest. You may then receive emails about the tool you started, and you can unsubscribe at any time.",
      "Payments are handled by Stripe or Skool. We receive your name, email, billing details and payment status, but we never receive or store your full card or bank account numbers.",
      "Information collected automatically: when you visit the site, our hosting provider and analytics tools record standard technical data, such as your IP address, browser and device type, pages visited and referring site. We may also use cookies and advertising pixels, such as those from Meta and Google, to measure visits and ads.",
    ],
  },
  {
    id: "use",
    title: "How we use it",
    body: [
      { list: [
        "To deliver your results, reports, bookings, event seats and the services you ask for.",
        "To contact you by email, phone or text about our tools, events and services, as you agreed when you gave us your details.",
        "To run our events, including check-in, name tags, seating and follow-up.",
        "To create marketing and educational content from event photos and recordings, as described in our Terms and Conditions.",
        "To improve our tools, content and events, including using anonymized, combined data.",
        "To keep records, prevent misuse, and meet legal obligations.",
      ] },
    ],
  },
  {
    id: "share",
    title: "How we share it",
    body: [
      "We do not sell your personal information. We share it only as follows:",
      { list: [
        "With service providers who help us run the business and only use it for that purpose, including our website host (Vercel), email marketing (ActiveCampaign), email delivery (Resend), spreadsheets and file storage (Google), scheduling (iClosed), automation (Zapier), payments (Stripe), our community platform (Skool), and the photography and video companies that film our events.",
        "With Kriczky Wealth Management LLC only when you ask us to, or agree to it, for example when you ask to talk about wealth management.",
        "With your own advisors, such as your CPA or attorney, when you ask us to coordinate with them.",
        "When the law requires it, to protect our rights or someone's safety, or as part of a sale or reorganization of our business.",
      ] },
      "We do not share your mobile number or text messaging consent with any third party for their own marketing.",
    ],
  },
  {
    id: "messages",
    title: "Emails, calls and texts",
    body: [
      <>You can unsubscribe from emails with the link in any email, stop texts by replying STOP, or ask us to stop calling or messaging you by emailing {MAIL}. We may still send messages about something you have bought or registered for.</>,
    ],
  },
  {
    id: "cookies",
    title: "Cookies and advertising",
    body: [
      "Cookies and pixels help us understand how the site is used and whether our ads work. You can block or delete cookies in your browser settings, and limit ad tracking in your device settings or through the ad platforms' own settings. Some parts of the site may not work as well without cookies.",
    ],
  },
  {
    id: "keep",
    title: "How long we keep it and how we protect it",
    body: [
      "We keep personal information for as long as we need it for the purposes above, including our ongoing relationship with you, and as long as the law requires. Signed check-ins and agreements are kept as business records.",
      "We use reasonable safeguards and trusted providers to protect your information, but no system is completely secure.",
    ],
  },
  {
    id: "choices",
    title: "Your choices",
    body: [
      <>You can ask us to show you, correct or delete the personal information we hold about you by emailing {MAIL}. We will respond within a reasonable time, and may need to confirm your identity first. Some records, such as signed agreements, payment records and event check-ins, may need to be kept for legal or business reasons. Depending on where you live, you may have other privacy rights under your state's law, and we will honor them as that law requires.</>,
    ],
  },
  {
    id: "children",
    title: "Children",
    body: [
      "Our site and events are for business owners and their teams, and are not meant for anyone under 18. We do not knowingly collect information from children.",
    ],
  },
  {
    id: "changes",
    title: "Changes and contact",
    body: [
      <>We may update this policy. The effective date at the top shows the latest version. Questions or requests? Email {MAIL}. Kriczky Virtus, LLC, West Chester, Pennsylvania.</>,
    ],
  },
];
