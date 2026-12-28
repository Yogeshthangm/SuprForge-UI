/*
 * Provenance: copied from packages/solonomous-suprworks-ui-v1/src/lib/field-rules.ts (FFR v1.0; the HRMS rule home,
 * itself derived from the source app field rules). packages/solonomous-supr-field-rules (@solonomous/solonomous-supr-field-rules) was compared and
 * is NOT the same rule set: it is the later FFR field-kind registry (different keys, a different API, and rules such as
 * PAN, GSTIN and IFSC), so the pack does not depend on it. Every rule's kind, typing filter, cap and submit
 * normalisation is carried over unchanged. Left out: the Zod schema helpers (ruleString, emailSchema, ...) because zod
 * is not a runtime dependency of the pack; the HRMS app keeps its own Zod layer over RULES and normalizeRule.
 */
/**
 * CONTRACT — FFR v1.0 field rules. ONE module: the input filter + cap (RuleInput), the client Zod schema
 * and any server schema all read these rules. A typed box without a rule key is a finding.
 *
 * | rule        | kind      | typing filter                  | cap  | submit normalisation            |
 * |-------------|-----------|--------------------------------|------|---------------------------------|
 * | name        | name      | none                           | 80   | trim + collapse spaces + NFC    |
 * | personName  | name      | none                           | 40   | trim + collapse spaces + NFC    |
 * | email       | email     | no whitespace                  | 254  | trim + lower-case + NFC         |
 * | phone       | phone     | digits, '+', space             | 20   | strip ALL whitespace            |
 * | amount      | amount    | digits + one '.' + 2 decimals  | 12   | strip whitespace + commas       |
 * | integer     | integer   | digits only                    | 4    | strip whitespace                |
 * | date        | date      | digits + '-'                   | 10   | trim; must be a real YYYY-MM-DD |
 * | text        | free text | none                           | 120  | trim + collapse spaces + NFC    |
 * | subject     | free text | none                           | 150  | trim + collapse spaces + NFC    |
 * | search      | free text | none                           | 80   | trim (live filter, no submit)   |
 * | prompt      | free text | none                           | 500  | trim                            |
 * | notes       | notes     | none                           | 5000 | untouched (ICPR)                |
 * | code        | code      | letters only                   | 10   | strip whitespace + upper-case   |
 * | mobileIN    | phone     | digits; +91 / 91 / 0 prefix    | 10   | same as the filter (10 digits)  |
 * |             |           | dropped; first digit 6-9       |      |                                 |
 * | pincode     | pincode   | digits, first digit 1-9        | 6    | strip whitespace                |
 * | otp         | otp       | digits only                    | 6    | strip whitespace                |
 * | codeAlnum   | code      | letters + digits               | 20   | strip whitespace + upper-case   |
 * | ifsc        | ifsc      | letters + digits               | 11   | strip whitespace + upper-case   |
 * | upi         | upi       | no whitespace                  | 50   | trim + lower-case + NFC         |
 * | accountNumber | account-number | digits only            | 18   | strip whitespace                |
 * | url         | url       | no whitespace                  | 2048 | trim; javascript:/data:/vbscript: -> "" |
 * | percent     | percent   | digits + one '.' + 2 decimals, | 6    | strip whitespace                |
 * |             |           | value kept within 0-100        |      |                                 |
 * | phoneNational | phone   | digits only (no country code)  | 15   | strip whitespace                |
 *
 * Provenance of the added patterns: IFSC_RE, ACCOUNT_NUMBER_RE and UPI_RE are the exact patterns of
 * packages/solonomous-supr-field-rules/src/kinds.ts (IFSC `^[A-Z]{4}0[A-Z0-9]{6}$`, account `^\d{9,18}$`, UPI
 * `^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$`); the pincode pattern `^[1-9]\d{5}$` follows the Indian PIN rule. The UPI cap
 * is 50 here (the source app row caps at 64). Validity checks for the added keys are the exported `*_RE` patterns,
 * `isHttpUrl` and `isPercent`.
 */
export type RuleKey =
  | "name"
  | "personName"
  | "email"
  | "phone"
  | "amount"
  | "integer"
  | "date"
  | "text"
  | "subject"
  | "search"
  | "prompt"
  | "notes"
  | "code"
  | "mobileIN"
  | "pincode"
  | "otp"
  | "codeAlnum"
  | "ifsc"
  | "upi"
  | "accountNumber"
  | "url"
  | "percent"
  | "phoneNational"

export type InputMode =
  "text" | "email" | "tel" | "decimal" | "numeric" | "search"

export interface FieldRule {
  kind:
    | "name"
    | "email"
    | "phone"
    | "amount"
    | "integer"
    | "date"
    | "free text"
    | "notes"
    | "code"
    | "pincode"
    | "otp"
    | "ifsc"
    | "upi"
    | "account-number"
    | "url"
    | "percent"
  cap: number
  inputMode: InputMode
  /** Applied on every change AND paste: refuses wrong characters. */
  filter: (raw: string) => string
  /** Applied once at submit. */
  normalize: (v: string) => string
}

const collapse = (v: string) => v.normalize("NFC").trim().replace(/\s+/g, " ")
const keep = (re: RegExp) => (raw: string) => raw.replace(re, "")
const amountFilter = (raw: string) => {
  const cleaned = raw.replace(/[^\d.]/g, "")
  const [whole = "", ...rest] = cleaned.split(".")
  return rest.length ? `${whole}.${rest.join("").slice(0, 2)}` : whole
}
const none = (raw: string) => raw
const nfcTrim = (v: string) => v.normalize("NFC").trim()
const stripWs = (v: string) => v.replace(/\s+/g, "")

/** Indian mobile typing filter: digits only; a +91 / 91 (12 digits) / 0 (11 digits) prefix is dropped; first digit 6-9. */
function mobileINFilter(raw: string): string {
  let d = raw.replace(/\D/g, "")
  if (d.startsWith("0091") && d.length === 14) d = d.slice(4)
  else if (raw.trim().startsWith("+") && d.startsWith("91")) d = d.slice(2)
  else if (d.length === 12 && d.startsWith("91")) d = d.slice(2)
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1)
  return d.replace(/^[0-5]+/, "")
}
/** Percent typing filter: amount shape, and a value above 100 loses the characters that push it over. */
function percentFilter(raw: string): string {
  let v = amountFilter(raw)
  while (v && Number(v) > 100) v = v.slice(0, -1)
  return v
}

export const RULES: Record<RuleKey, FieldRule> = {
  name: {
    kind: "name",
    cap: 80,
    inputMode: "text",
    filter: none,
    normalize: collapse,
  },
  personName: {
    kind: "name",
    cap: 40,
    inputMode: "text",
    filter: none,
    normalize: collapse,
  },
  email: {
    kind: "email",
    cap: 254,
    inputMode: "email",
    filter: keep(/\s/g),
    normalize: (v) => v.normalize("NFC").trim().toLowerCase(),
  },
  phone: {
    kind: "phone",
    cap: 20,
    inputMode: "tel",
    filter: keep(/[^\d+ ]/g),
    normalize: (v) => v.replace(/\s+/g, ""),
  },
  amount: {
    kind: "amount",
    cap: 12,
    inputMode: "decimal",
    filter: amountFilter,
    normalize: (v) => v.replace(/[\s,]/g, ""),
  },
  integer: {
    kind: "integer",
    cap: 4,
    inputMode: "numeric",
    filter: keep(/\D/g),
    normalize: (v) => v.replace(/\s+/g, ""),
  },
  date: {
    kind: "date",
    cap: 10,
    inputMode: "numeric",
    filter: keep(/[^\d-]/g),
    normalize: (v) => v.trim(),
  },
  text: {
    kind: "free text",
    cap: 120,
    inputMode: "text",
    filter: none,
    normalize: collapse,
  },
  subject: {
    kind: "free text",
    cap: 150,
    inputMode: "text",
    filter: none,
    normalize: collapse,
  },
  search: {
    kind: "free text",
    cap: 80,
    inputMode: "search",
    filter: none,
    normalize: (v) => v.trim(),
  },
  prompt: {
    kind: "free text",
    cap: 500,
    inputMode: "text",
    filter: none,
    normalize: (v) => v.trim(),
  },
  notes: {
    kind: "notes",
    cap: 5000,
    inputMode: "text",
    filter: none,
    normalize: (v) => v,
  },
  code: {
    kind: "code",
    cap: 10,
    inputMode: "text",
    filter: keep(/[^A-Za-z]/g),
    normalize: (v) => v.replace(/\s+/g, "").toUpperCase(),
  },
  mobileIN: {
    kind: "phone",
    cap: 10,
    inputMode: "tel",
    filter: mobileINFilter,
    normalize: (v) => mobileINFilter(v).slice(0, 10),
  },
  pincode: {
    kind: "pincode",
    cap: 6,
    inputMode: "numeric",
    filter: (raw) => raw.replace(/\D/g, "").replace(/^0+/, ""),
    normalize: stripWs,
  },
  otp: {
    kind: "otp",
    cap: 6,
    inputMode: "numeric",
    filter: keep(/\D/g),
    normalize: stripWs,
  },
  codeAlnum: {
    kind: "code",
    cap: 20,
    inputMode: "text",
    filter: (raw) => raw.replace(/[^A-Za-z0-9]/g, "").toUpperCase(),
    normalize: (v) => stripWs(v).toUpperCase(),
  },
  ifsc: {
    kind: "ifsc",
    cap: 11,
    inputMode: "text",
    filter: (raw) => raw.replace(/[^A-Za-z0-9]/g, "").toUpperCase(),
    normalize: (v) => stripWs(v).toUpperCase(),
  },
  upi: {
    kind: "upi",
    cap: 50,
    inputMode: "text",
    filter: keep(/\s/g),
    normalize: (v) => nfcTrim(v).toLowerCase(),
  },
  accountNumber: {
    kind: "account-number",
    cap: 18,
    inputMode: "numeric",
    filter: keep(/\D/g),
    normalize: stripWs,
  },
  url: {
    kind: "url",
    cap: 2048,
    inputMode: "text",
    filter: keep(/\s/g),
    normalize: (v) => {
      const t = nfcTrim(v)
      // Dangerous schemes are erased; browsers ignore whitespace and control characters inside a scheme, so the
      // probe strips them. Every other value is kept as typed (isHttpUrl rejects non-http(s) with its own message).
      const probe = t.replace(/[\u0000-\u001f\u007f\s]/g, "").toLowerCase()
      return /^(javascript|data|vbscript):/.test(probe) ? "" : t
    },
  },
  phoneNational: {
    kind: "phone",
    cap: 15,
    inputMode: "tel",
    filter: keep(/\D/g),
    normalize: stripWs,
  },
  percent: {
    kind: "percent",
    cap: 6,
    inputMode: "decimal",
    filter: percentFilter,
    normalize: stripWs,
  },
}

/** Typing filter + cap — what RuleInput applies on change and paste. */
export const applyRule = (key: RuleKey, raw: string) =>
  RULES[key].filter(raw).slice(0, RULES[key].cap)
export const normalizeRule = (key: RuleKey, v: string) =>
  RULES[key].normalize(v)

// ---------- Strict numerals and real dates (never Date.parse) ----------
export const AMOUNT_RE = /^\d+(\.\d{1,2})?$/
export const INTEGER_RE = /^\d+$/
export const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/
/** Most digits a NumberField accepts (15 keeps every value an exact double and never prints as 1e21). */
export const NUMBER_MAX_DIGITS = 15
export const MOBILE_IN_RE = /^[6-9]\d{9}$/
export const PINCODE_RE = /^[1-9]\d{5}$/
export const OTP_RE = /^\d{6}$/
export const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/
export const ACCOUNT_NUMBER_RE = /^\d{9,18}$/
export const UPI_RE = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/
export const PERCENT_RE = /^\d{1,3}(\.\d{1,2})?$/
export const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/

/** A normalised `percent` value: strict shape and 0-100. */
export const isPercent = (v: string) => PERCENT_RE.test(v) && Number(v) <= 100

/** A normalised `url` value: no whitespace, at most the cap, and it parses as an http(s) URL. */
export function isHttpUrl(v: string): boolean {
  if (v.length > RULES.url.cap || /\s/.test(v)) return false
  try {
    const u = new URL(v)
    return u.protocol === "http:" || u.protocol === "https:"
  } catch {
    return false
  }
}

export function isRealDate(v: string): boolean {
  const m = DATE_RE.exec(v)
  if (!m) return false
  const y = +m[1]!,
    mo = +m[2]!,
    d = +m[3]!
  if (mo < 1 || mo > 12 || d < 1) return false
  return d <= new Date(Date.UTC(y, mo, 0)).getUTCDate()
}

/** Column → rule for schema-driven inline edits and the agent's generated forms. */
export function ruleForField(key: string, colType?: string): RuleKey {
  if (
    colType === "money" ||
    colType === "rate" ||
    key === "arr" ||
    key === "amount" ||
    key === "rate"
  )
    return "amount"
  if (
    colType === "date" ||
    key === "due" ||
    key === "date" ||
    key === "joined" ||
    key === "issued" ||
    key === "created"
  )
    return "date"
  if (key === "contacts") return "integer"
  if (key === "email") return "email"
  if (key === "phone") return "phone"
  if (key === "name" || key === "with" || key === "payer" || key === "owner")
    return "name"
  return "text"
}

/**
 * Parse a user-typed money string (rule `amount`) into integer minor units. Strict: `^\d+(\.\d{1,2})?$` after
 * separators are stripped, so `1e5`, `-3` and `1.005` are rejected (returns null). No floating-point maths.
 */
export function parseAmountToCents(raw: string): number | null {
  const v = RULES.amount.normalize(raw)
  if (!AMOUNT_RE.test(v)) return null
  const [whole, frac = ""] = v.split(".") as [string, string?]
  const cents = Number(whole) * 100 + Number((frac + "00").slice(0, 2))
  return Number.isSafeInteger(cents) ? cents : null
}
