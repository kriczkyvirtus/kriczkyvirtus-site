// ═══════════════════════════════════════════════════════════════════
// EVENT TERMS - the in-person event terms every attendee accepts at check-in.
//
// The words live in ONE place: lib/event-terms.json at the repo root. It is
// read by the check-in form (/check-in, one checkbox per item), the Terms and
// Conditions (/terms, section 7), and the server, which checks the version and
// emails the attendee a word-for-word copy. Generic on purpose: they cover every
// in-person event Kriczky Virtus hosts, so no event needs its own version.
//
// Change the wording → edit the JSON and bump its "version".
// ═══════════════════════════════════════════════════════════════════

import terms from "../../../../lib/event-terms.json";

export const EVENT_TERMS_VERSION = terms.version;
export const EVENT_TERMS = terms.items;
