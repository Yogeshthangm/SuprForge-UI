/** The look check: a page or module carries no look of its own (AGENTS.md). `pnpm check:look` */
import { defineConfig, globalIgnores } from "eslint/config"
import nextTs from "eslint-config-next/typescript"
import { builtinRules } from "eslint/use-at-your-own-risk"

const APPS = "src"
const WHERE =
  'Take the look from the skin (AGENTS.md, "Rules"): '

/** esquery ends a pattern at a slash, so `\x2F` stands for one. A written colour: hex (not `#0000`, nothing), rgb(), hsl(), oklch() … */
const COLOUR = String.raw`(^|[\s_,(\[:'"])#(?!0{4}\b|0{8}\b)([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[\d.]`
const PALETTE = String.raw`(^|[\s:!])-?(bg|text|border(-[xytrblse])?|ring|ring-offset|fill|stroke|from|via|to|shadow|inset-shadow|drop-shadow|outline|divide|decoration|accent|caret|placeholder)-(white|black|(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone|taupe|mauve|mist|olive)-\d{2,3})(?![\w-])`
/** The flat accent under text is the old button: the skin's fill is `bg-fill text-on-fill`. */
const FLAT_FILL = String.raw`(^|[\s:!])bg-accent(?![\w-]).*\stext-(on-accent|accent-fg)(?![\w-])|(^|[\s:!])text-(on-accent|accent-fg)(?![\w-]).*\sbg-accent(?![\w-])`
/** What a skin decides on a control or surface of the kit: fill, text colour, border, shadow and corner. */
const OVERRIDE = String.raw`(^|[\s:!])-?((bg|shadow|rounded|border|inset-shadow|backdrop)(-|\s|$)|text-(fg|accent|on|inverse|danger|success|warning|info|surface|muted)(-|\s|$)|text-\[color|text-\(color|\[(background|color|border|box-shadow|backdrop-filter|--(sf|wa)-(?!button-p)))`
/** The kit's components that carry the skin. `variant="unstyled"` has no look and is a layout helper, so it is left out. */
const KIT =
  "/^(Button|IconButton|CopyButton|Tabs|TabNav|TabsList|TabsTrigger|TabsTab|ToggleGroup|ToggleGroupItem|Badge|StatusBadge|Alert|Switch|Checkbox|RadioGroup|Dropdown|DropdownField|Input|Textarea|PasswordField|DatePicker|TimePicker|NumberField|Card|Panel|Table|DataTable|DataTableCore|Dialog|DialogContent|Drawer|Sheet|Popover|PopoverContent|WizardSteps|FilterToolbar)$/"
const KIT_STYLE = `JSXOpeningElement[name.name=${KIT}]:not(:has(> JSXAttribute[name.name="variant"][value.value="unstyled"])) > JSXAttribute[name.name=/^(className|style)$/]`

/** One selector for a string and one for a template's text. */
const text = (pattern, message, inside = "", flags = "") =>
  [
    `${inside} Literal[value=/${pattern}/${flags}]`,
    `${inside} TemplateElement[value.raw=/${pattern}/${flags}]`,
  ].map((selector) => ({ selector: selector.trim(), message: WHERE + message }))

const COLOURS = [
  ...text(
    COLOUR,
    "a colour is typed into the page. Use a token (bg-surface, text-fg-muted, var(--sf-…)); a missing one is added to the theme definition."
  ),
  ...text(
    PALETTE,
    "this is a colour of Tailwind's palette. Use a token (bg-surface, text-fg-muted, border-border)."
  ),
]
const FILLS = text(
  FLAT_FILL,
  "a flat accent fill does not follow the skin. Use the kit's Button or Badge, or bg-fill text-on-fill."
)
const OVERRIDES = [
  ...text(
    OVERRIDE,
    "a kit component gets a fill, text colour, border, shadow or corner of its own. Use its variant, tone or size; a new look is a new skin.",
    KIT_STYLE
  ),
  {
    selector: `${KIT_STYLE} Property[key.name=/^(background|color$|border|boxShadow|backdropFilter)/]`,
    message:
      WHERE +
      "a kit component gets a style of its own. Use its variant, tone or size; a new look is a new skin.",
  },
]

const refuse = (selector, message) => ({ selector, message: "Build it so that it fits SuprForge (AGENTS.md): " + message })
const FITS = [
  refuse(
    'JSXOpeningElement[name.name=/^(button|input|select|option|textarea|table|dialog)$/]',
    "no raw control. Use the kit's Button, Input, Select, Textarea, Table or DataTable, Dialog."
  ),
  refuse(
    String.raw`ImportDeclaration[source.value=/^(@radix-ui|radix-ui|@base-ui|@mui|@chakra-ui|@mantine|@headlessui|@emotion|@heroui|antd|styled-components|react-bootstrap|hono)(\x2F|$)|solonomous-supr-ui\x2Fsrc|components\x2Fui(\x2F|$)/]`,
    "only the shared kit, by its package name: @solonomous/solonomous-supr-ui/components/…"
  ),
  ...text(String.raw`(^|[\s:])dark:`, "light and dark are the skin's work. Use a token, which knows both."),
]
/** A part in src/components moves into the shared kit as it is, so it knows nothing about this app. */
const NEW_PARTS = `${APPS}/components/**/*.{ts,tsx}`
const MOVES = [
  refuse(
    String.raw`ImportDeclaration[source.value=/^(@\x2F|next(\x2F|$)|\.\.\x2F\.\.)/]`,
    "a part in src/components takes data, links and texts as props: no import from this app or from next."
  ),
  refuse("ExportDefaultDeclaration", "a part is a named export, as in the kit."),
]

const NOT_PAGES = [
  "**/*.test.{ts,tsx}",
  // server code draws no page (it flattens pictures, and keeps verbatim source copies)
  `${APPS}/server/**`,
  // the kit gallery shows the components, with sample pictures
  `${APPS}/gallery/examples/**`,
]
const plugins = {
  look: {
    rules: { "from-the-skin": builtinRules.get("no-restricted-syntax") },
  },
}
const block = (files, ignores, rules) => ({
  files,
  ignores,
  plugins,
  rules: { "look/from-the-skin": ["error", ...rules] },
})

export const lookBlocks = [
  block([`${APPS}/**/*.{ts,tsx}`], NOT_PAGES, [
    ...COLOURS,
    ...FILLS,
    ...OVERRIDES,
    ...FITS,
  ]),
  block([NEW_PARTS], ["**/*.test.{ts,tsx}"], [
    ...COLOURS,
    ...FILLS,
    ...OVERRIDES,
    ...FITS,
    ...MOVES,
  ]),
]

const { languageOptions } = nextTs.find(
  (config) => config.languageOptions?.parser
)

export default defineConfig([
  globalIgnores(["**/.next/**", "**/.next-*/**", "**/*.{js,cjs,mjs}"]),
  {
    files: [`${APPS}/**/*.{ts,tsx}`],
    languageOptions: {
      ...languageOptions,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: "off",
    },
  },
  ...lookBlocks,
])
