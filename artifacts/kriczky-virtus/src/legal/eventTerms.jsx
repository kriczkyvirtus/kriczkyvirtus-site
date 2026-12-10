// ═══════════════════════════════════════════════════════════════════
// LEGAL VERSIONS AND CHECK-IN CONSENT
//
// The words live in ONE place: lib/event-terms.json at the repo root. It is
// read by the check-in form (/check-in: one consent checkbox, linking /terms
// and /privacy), the Terms and Conditions (/terms prints the in-person event
// terms as section 7), and the server, which checks the version and emails the
// attendee a PDF confirmation. Generic on purpose: the event terms cover every
// in-person event Kriczky Virtus hosts, so no event needs its own version.
//
// Change the wording → edit the JSON and bump its "version".
// ═══════════════════════════════════════════════════════════════════

import legal from "../../../../lib/event-terms.json";

export const EVENT_TERMS_VERSION = legal.version;
export const EVENT_TERMS = legal.items;
export const TERMS_EFFECTIVE = legal.termsEffective;
export const PRIVACY_EFFECTIVE = legal.privacyEffective;
/* "... agree to the Kriczky Virtus {terms} and {privacy}, ..." - the page swaps in links */
export const CHECKIN_CONSENT = legal.consent;
