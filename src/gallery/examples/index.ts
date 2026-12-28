/**
 * The example registry: one file per unit under components/ and compositions/, registered here by the unit's file name.
 * A later unit is one file plus one line (an import and a map entry). A unit with no entry shows "No live preview yet"
 * on its card and still has a detail page.
 */
import type { ExampleMap } from "../types"
import * as c_accordion from "./components/accordion"
import * as c_ai from "./components/ai"
import * as c_alert from "./components/alert"
import * as c_alertDialog from "./components/alert-dialog"
import * as c_avatar from "./components/avatar"
import * as c_badge from "./components/badge"
import * as c_breadcrumbs from "./components/breadcrumbs"
import * as c_button from "./components/button"
import * as c_calendar from "./components/calendar"
import * as c_card from "./components/card"
import * as c_charts from "./components/charts"
import * as c_chatTranscript from "./components/chat-transcript"
import * as c_checkbox from "./components/checkbox"
import * as c_collapsible from "./components/collapsible"
import * as c_combobox from "./components/combobox"
import * as c_commandPalette from "./components/command-palette"
import * as c_contextMenu from "./components/context-menu"
import * as c_countdown from "./components/countdown"
import * as c_dataTable from "./components/data-table"
import * as c_datePicker from "./components/date-picker"
import * as c_dialog from "./components/dialog"
import * as c_drawer from "./components/drawer"
import * as c_dropdownMenu from "./components/dropdown-menu"
import * as c_fieldset from "./components/fieldset"
import * as c_fileUpload from "./components/file-upload"
import * as c_input from "./components/input"
import * as c_kbd from "./components/kbd"
import * as c_kpiCard from "./components/kpi-card"
import * as c_menuItems from "./components/menu-items"
import * as c_meter from "./components/meter"
import * as c_navItem from "./components/nav-item"
import * as c_numberField from "./components/number-field"
import * as c_otpInput from "./components/otp-input"
import * as c_phoneInput from "./components/phone-input"
import * as c_popover from "./components/popover"
import * as c_progress from "./components/progress"
import * as c_radioGroup from "./components/radio-group"
import * as c_rating from "./components/rating"
import * as c_richTextEditor from "./components/rich-text-editor"
import * as c_richTextView from "./components/rich-text-view"
import * as c_scrollRow from "./components/scroll-row"
import * as c_searchAutocomplete from "./components/search-autocomplete"
import * as c_select from "./components/select"
import * as c_separator from "./components/separator"
import * as c_sheet from "./components/sheet"
import * as c_skeleton from "./components/skeleton"
import * as c_slider from "./components/slider"
import * as c_sparkline from "./components/sparkline"
import * as c_spinner from "./components/spinner"
import * as c_switch from "./components/switch"
import * as c_tabs from "./components/tabs"
import * as c_themeToggle from "./components/theme-toggle"
import * as c_timePicker from "./components/time-picker"
import * as c_timeline from "./components/timeline"
import * as c_toaster from "./components/toaster"
import * as c_toggleGroup from "./components/toggle-group"
import * as c_tooltip from "./components/tooltip"
import * as c_virtualGrid from "./components/virtual-grid"
import * as k_accountSwitcher from "./compositions/account-switcher"
import * as k_activityFeed from "./compositions/activity-feed"
import * as k_appShell from "./compositions/app-shell"
import * as k_authLayout from "./compositions/auth-layout"
import * as k_bottomTabs from "./compositions/bottom-tabs"
import * as k_confirmDialog from "./compositions/confirm-dialog"
import * as k_confirmProvider from "./compositions/confirm-provider"
import * as k_conversationList from "./compositions/conversation-list"
import * as k_coverHeader from "./compositions/cover-header"
import * as k_decisionActions from "./compositions/decision-actions"
import * as k_dualSidebar from "./compositions/dual-sidebar"
import * as k_emptyState from "./compositions/empty-state"
import * as k_errorState from "./compositions/error-state"
import * as k_filterToolbar from "./compositions/filter-toolbar"
import * as k_form from "./compositions/form"
import * as k_formField from "./compositions/form-field"
import * as k_gallery from "./compositions/gallery"
import * as k_heroCard from "./compositions/hero-card"
import * as k_impersonationBanner from "./compositions/impersonation-banner"
import * as k_kpiRow from "./compositions/kpi-row"
import * as k_listPagination from "./compositions/list-pagination"
import * as k_listRow from "./compositions/list-row"
import * as k_loadProblem from "./compositions/load-problem"
import * as k_messageThread from "./compositions/message-thread"
import * as k_notificationMenu from "./compositions/notification-menu"
import * as k_pageHeader from "./compositions/page-header"
import * as k_panel from "./compositions/panel"
import * as k_passwordField from "./compositions/password-field"
import * as k_promoCard from "./compositions/promo-card"
import * as k_promptDock from "./compositions/prompt-dock"
import * as k_promptGlow from "./compositions/prompt-glow"
import * as k_recordDetails from "./compositions/record-details"
import * as k_recordDialog from "./compositions/record-dialog"
import * as k_ruleInput from "./compositions/rule-input"
import * as k_secretLinkPanel from "./compositions/secret-link-panel"
import * as k_settingsLayout from "./compositions/settings-layout"
import * as k_statusBadge from "./compositions/status-badge"
import * as k_wizardSteps from "./compositions/wizard-steps"
// Shared with every app since 28 Dec 2026 (docs/ui/COMPONENTS-AND-THEMES.md).
import * as c_board from "./components/board"
import * as c_codeScanner from "./components/code-scanner"
import * as c_copyButton from "./components/copy-button"
import * as c_eventCalendar from "./components/event-calendar"
import * as c_logView from "./components/log-view"
import * as c_progressRing from "./components/progress-ring"
import * as c_qrCode from "./components/qr-code"
import * as k_allocationSummary from "./compositions/allocation-summary"
import * as k_barList from "./compositions/bar-list"
import * as k_copyField from "./compositions/copy-field"
import * as k_csvExportButton from "./compositions/csv-export-button"
import * as k_directoryList from "./compositions/directory-list"
import * as k_documentList from "./compositions/document-list"
import * as k_formSheet from "./compositions/form-sheet"
import * as k_ledgerTable from "./compositions/ledger-table"
import * as k_loadingBlock from "./compositions/loading-block"
import * as k_matrixTable from "./compositions/matrix-table"
import * as k_printSheet from "./compositions/print-sheet"
import * as k_reasonDialog from "./compositions/reason-dialog"
import * as k_reportTable from "./compositions/report-table"
import * as k_tableSkeleton from "./compositions/table-skeleton"
import * as c_dropdown from "./components/dropdown"

export const componentExamples: ExampleMap = {
  accordion: c_accordion,
  ai: c_ai,
  alert: c_alert,
  "alert-dialog": c_alertDialog,
  avatar: c_avatar,
  badge: c_badge,
  breadcrumbs: c_breadcrumbs,
  button: c_button,
  calendar: c_calendar,
  card: c_card,
  charts: c_charts,
  "chat-transcript": c_chatTranscript,
  checkbox: c_checkbox,
  collapsible: c_collapsible,
  combobox: c_combobox,
  "command-palette": c_commandPalette,
  "context-menu": c_contextMenu,
  countdown: c_countdown,
  "data-table": c_dataTable,
  "date-picker": c_datePicker,
  dialog: c_dialog,
  drawer: c_drawer,
  dropdown: c_dropdown,
  "dropdown-menu": c_dropdownMenu,
  fieldset: c_fieldset,
  "file-upload": c_fileUpload,
  input: c_input,
  kbd: c_kbd,
  "kpi-card": c_kpiCard,
  "menu-items": c_menuItems,
  meter: c_meter,
  "nav-item": c_navItem,
  "number-field": c_numberField,
  "otp-input": c_otpInput,
  "phone-input": c_phoneInput,
  popover: c_popover,
  progress: c_progress,
  "radio-group": c_radioGroup,
  rating: c_rating,
  "rich-text-editor": c_richTextEditor,
  "rich-text-view": c_richTextView,
  "scroll-row": c_scrollRow,
  "search-autocomplete": c_searchAutocomplete,
  select: c_select,
  separator: c_separator,
  sheet: c_sheet,
  skeleton: c_skeleton,
  slider: c_slider,
  sparkline: c_sparkline,
  spinner: c_spinner,
  switch: c_switch,
  tabs: c_tabs,
  "theme-toggle": c_themeToggle,
  "time-picker": c_timePicker,
  timeline: c_timeline,
  toaster: c_toaster,
  "toggle-group": c_toggleGroup,
  tooltip: c_tooltip,
  "virtual-grid": c_virtualGrid,
  board: c_board,
  "code-scanner": c_codeScanner,
  "copy-button": c_copyButton,
  "event-calendar": c_eventCalendar,
  "log-view": c_logView,
  "progress-ring": c_progressRing,
  "qr-code": c_qrCode,
}

export const compositionExamples: ExampleMap = {
  "account-switcher": k_accountSwitcher,
  "activity-feed": k_activityFeed,
  "app-shell": k_appShell,
  "auth-layout": k_authLayout,
  "bottom-tabs": k_bottomTabs,
  "confirm-dialog": k_confirmDialog,
  "confirm-provider": k_confirmProvider,
  "conversation-list": k_conversationList,
  "cover-header": k_coverHeader,
  "decision-actions": k_decisionActions,
  "dual-sidebar": k_dualSidebar,
  "empty-state": k_emptyState,
  "error-state": k_errorState,
  "filter-toolbar": k_filterToolbar,
  form: k_form,
  "form-field": k_formField,
  gallery: k_gallery,
  "hero-card": k_heroCard,
  "impersonation-banner": k_impersonationBanner,
  "kpi-row": k_kpiRow,
  "list-pagination": k_listPagination,
  "list-row": k_listRow,
  "load-problem": k_loadProblem,
  "message-thread": k_messageThread,
  "notification-menu": k_notificationMenu,
  "page-header": k_pageHeader,
  panel: k_panel,
  "password-field": k_passwordField,
  "promo-card": k_promoCard,
  "prompt-dock": k_promptDock,
  "prompt-glow": k_promptGlow,
  "record-details": k_recordDetails,
  "record-dialog": k_recordDialog,
  "rule-input": k_ruleInput,
  "secret-link-panel": k_secretLinkPanel,
  "settings-layout": k_settingsLayout,
  "status-badge": k_statusBadge,
  "wizard-steps": k_wizardSteps,
  "allocation-summary": k_allocationSummary,
  "bar-list": k_barList,
  "copy-field": k_copyField,
  "csv-export-button": k_csvExportButton,
  "directory-list": k_directoryList,
  "document-list": k_documentList,
  "form-sheet": k_formSheet,
  "ledger-table": k_ledgerTable,
  "loading-block": k_loadingBlock,
  "matrix-table": k_matrixTable,
  "print-sheet": k_printSheet,
  "reason-dialog": k_reasonDialog,
  "report-table": k_reportTable,
  "table-skeleton": k_tableSkeleton,
}
