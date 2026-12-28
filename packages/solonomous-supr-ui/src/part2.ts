// SuprForge UI V1, slice L3 (see CONTRACT.md): navigation, data and visualisation, AI and automation.
export {
  Tabs,
  type TabItem,
  type TabsProps,
  type TabBadgeDot,
} from "./components/tabs"
export {
  Accordion,
  type AccordionItem,
  type AccordionProps,
} from "./components/accordion"
export { Breadcrumbs, type BreadcrumbItem } from "./components/breadcrumbs"
export { NavItem, type NavItemProps } from "./components/nav-item"
export {
  ThemeToggle,
  setTheme,
  type ThemeToggleProps,
} from "./components/theme-toggle"
export {
  appearanceBootScript,
  setAppearance,
  readAppearance,
  subscribeAppearance,
  themeBootScript,
  prefersReducedMotion,
  smoothScrollBehavior,
  type Appearance,
  type AppearanceOptions,
  type ThemeName,
  settleTransitions,
  isSoftwareRenderer,
  SOFTWARE_RENDERER,
  DENSITIES,
  type AppearanceState,
  type ReduceTransparencyPreference,
  type Density,
} from "./lib/appearance"
export {
  AreaChart,
  BarChart,
  niceScale,
  type BarChartProps,
  type BarChartSeries,
  type ChartProps,
  type ChartSeries,
} from "./components/charts"
export { Sparkline, toneColor, type ChartTone } from "./components/sparkline"
export { KpiCard, type KpiCardProps } from "./components/kpi-card"
export {
  DataTable,
  type ColumnDef,
  type DataTableProps,
} from "./components/data-table"
export {
  EditableChoiceCell,
  EditableTextCell,
  type EditableCellParsed,
  type EditableChoiceCellProps,
  type EditableTextCellProps,
} from "./components/editable-cell"
export type { DataTableSort } from "./components/data-table/types"
// The static table (2026-12-09): row headers, row groups, footer rows, DataTableCore's chrome
export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
  type TableCellProps,
  type TableHeadProps,
  type TableProps,
} from "./components/table"
export {
  VirtualGrid,
  type VirtualGridColumn,
  type VirtualGridProps,
} from "./components/virtual-grid"
export {
  PromptComposer,
  ChatMessage,
  ToolResultCard,
  AgentRunCard,
  ApprovalBar,
  FloatingToolbar,
  ToolbarButton,
  ToolbarSeparator,
  PromptContextChip,
  PromptFileChip,
  PromptStopButton,
  type AgentStep,
  type PromptContextChipProps,
  type PromptFileChipProps,
  type ChatMessageProps,
  type ChatRole,
  type ContextChip,
  type PromptComposerProps,
} from "./components/ai"
export {
  ChatTranscript,
  type ChatTranscriptMessageInfo,
  type ChatTranscriptProps,
  type ChatTranscriptStaticProps,
  type ChatTranscriptWindowedProps,
} from "./components/chat-transcript"
export { MetricCard, type MetricCardProps } from "./components/kpi-card"

// Playzport port (2026-12-05): pickers, inputs, upload and rating
export {
  Calendar,
  type CalendarProps,
  type CalendarSingleProps,
  type CalendarRangeProps,
  type CalendarRange,
} from "./components/calendar"
export {
  DatePicker,
  DateRangePicker,
  DEFAULT_RANGE_PRESETS,
  type DatePickerProps,
  type DateRangePickerProps,
  type DateRangePreset,
} from "./components/date-picker"
export {
  TimePicker,
  timeOptions,
  formatTime12,
  type TimePickerProps,
  type TimeOptionsInput,
} from "./components/time-picker"
export {
  NumberField,
  type NumberFieldProps,
  type NumberFieldFormat,
} from "./components/number-field"
export { PhoneInput, type PhoneInputProps } from "./components/phone-input"
export { OtpInput, type OtpInputProps } from "./components/otp-input"
export {
  FileUpload,
  formatBytes,
  type FileUploadProps,
  type UploadItem,
  type UploadRejection,
  type UploadRejectionReason,
} from "./components/file-upload"
export { Rating, type RatingProps } from "./components/rating"
export { Collapsible, type CollapsibleProps } from "./components/collapsible"
export { Fieldset, type FieldsetProps } from "./components/fieldset"
export { Meter, type MeterProps } from "./components/meter"
export { Drawer, type DrawerProps } from "./components/drawer"
export {
  ScrollRow,
  ScrollArea,
  type ScrollRowProps,
  type ScrollAreaProps,
} from "./components/scroll-row"
export { LogView, type LogViewProps } from "./components/log-view"
export { CopyButton, type CopyButtonProps } from "./components/copy-button"
export { Countdown, type CountdownProps } from "./components/countdown"
export {
  SearchAutocomplete,
  type SearchAutocompleteProps,
  type SearchSuggestion,
  type SearchSuggestionGroup,
} from "./components/search-autocomplete"
// The rich daily work report (2026-12-14, plan 2026-12-14-rich-report-and-fun-attendance, RR-13): the reader of a
// formatted document. It imports no editor code.
export {
  RichTextView,
  type RichTextNode,
  type RichTextValue,
  type RichTextViewProps,
} from "./components/rich-text-view"
// The rich daily work report (2026-12-14, plan 2026-12-14-rich-report-and-fun-attendance, RR-13 to RR-16): the
// editor of a formatted document (Tiptap 3, "use client").
export {
  RichTextEditor,
  type RichTextEditorProps,
} from "./components/rich-text-editor"
