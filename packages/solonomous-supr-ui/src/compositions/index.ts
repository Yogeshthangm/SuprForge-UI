// Product compositions of @solonomous/solonomous-supr-ui (R06 WP-12): application frame, page header, empty and error states,
// confirm dialog, and the form (TanStack Form + Zod). Built only from the library's components and tokens.
export { AppShell, type AppShellNavItem, type AppShellProps } from "./app-shell"
export {
  ConfirmDialog,
  ConfirmDetails,
  type ConfirmDetail,
  type ConfirmDialogProps,
} from "./confirm-dialog"
export { EmptyState, type EmptyStateProps } from "./empty-state"
export { ErrorState, type ErrorStateProps } from "./error-state"
export {
  FormField,
  RuleField,
  toFieldMessages,
  useFieldContext,
  useFormContext,
  type FormFieldProps,
} from "./form-field"
export {
  Form,
  applyServerErrors,
  blurThenChange,
  blurThenChangeLogic,
  useFormDirty,
  useSuprForm,
  useUnsavedChanges,
  useWatch,
  withForm,
  type FormConfirm,
  type FormConfirmField,
  type FormLike,
  type FormProps,
  type SuprFormOptions,
  type SuprValidators,
} from "./form"
export { PageHeader, type PageHeaderProps } from "./page-header"

// SuprWorks workflow compositions (unit WF1) and AI compositions (unit A1), 2026-11-29
export {
  ConfirmProvider,
  useConfirm,
  useMaybeConfirm,
  type ConfirmFn,
  type ConfirmOptions,
  type ConfirmTone,
} from "./confirm-provider"
export {
  FilterToolbar,
  type FilterToolbarProps,
  type FilterToolbarSearch,
  type FilterToolbarFilter,
  type FilterToolbarOption,
} from "./filter-toolbar"
export {
  ListPagination,
  type ListPaginationProps,
  type ListPaginationLabels,
} from "./list-pagination"
export { LoadProblem, type LoadProblemProps } from "./load-problem"
export {
  RecordDetails,
  type RecordDetailsProps,
  type RecordDetailsItem,
} from "./record-details"
export {
  RuleInput,
  RuleTextarea,
  type RuleInputProps,
  type RuleTextareaProps,
} from "./rule-input"
export { StatusBadge, statusTone, type StatusBadgeProps } from "./status-badge"
export { PromptDock, type PromptDockProps } from "./prompt-dock"
export {
  PromptGlow,
  PROMPT_RUN_STATES,
  isGlowActive,
  type PromptGlowProps,
  type PromptRunState,
} from "./prompt-glow"
export {
  DualSidebar,
  SIDEBAR_PANEL_WIDTH,
  SidebarPanel,
  SidebarPanelLink,
  SidebarPanelResizer,
  SidebarPanelTitle,
  SidebarRail,
  SidebarRailItem,
  SidebarUpgradeCard,
  clampSidebarPanelWidth,
  useHydratedWidth,
  type DualSidebarProps,
  type SidebarPanelLinkProps,
  type SidebarPanelProps,
  type SidebarPanelResizerProps,
  type SidebarRailItemProps,
  type SidebarRailProps,
  type SidebarUpgradeCardProps,
} from "./dual-sidebar"
export {
  PasswordField,
  PasswordInput,
  type PasswordInputProps,
} from "./password-field"
export { SecretLinkPanel, type SecretLinkPanelProps } from "./secret-link-panel"
export { WizardSteps, type WizardStepsProps } from "./wizard-steps"

// Playzport port (2026-12-05)
export {
  SettingsLayout,
  SettingsSection,
  SettingRow,
  type SettingsLayoutProps,
  type SettingsSectionProps,
  type SettingRowProps,
  type SettingsCategory,
} from "./settings-layout"
export { Panel, type PanelProps } from "./panel"
export {
  ItemList,
  ListRow,
  type ItemListProps,
  type ListRowProps,
} from "./list-row"
export { DecisionActions, type DecisionActionsProps } from "./decision-actions"
export {
  ActivityFeed,
  relativeTime,
  type ActivityFeedProps,
  type ActivityItem,
} from "./activity-feed"
export { RecordDialog, type RecordDialogProps } from "./record-dialog"
export { HeroCard, type HeroCardProps } from "./hero-card"
export { CoverHeader, type CoverHeaderProps } from "./cover-header"
export { PromoCard, PromoBanner, type PromoCardProps } from "./promo-card"
export { KpiRow, type KpiRowProps } from "./kpi-row"
export { BottomTabs, type BottomTabsProps, type BottomTabItem } from "./bottom-tabs"
export {
  NotificationMenu,
  NotificationList,
  type NotificationMenuProps,
  type NotificationListProps,
  type NotificationItem,
} from "./notification-menu"
export {
  AccountSwitcher,
  type AccountSwitcherProps,
  type Account,
  type AccountAction,
} from "./account-switcher"
export { ImpersonationBanner, type ImpersonationBannerProps } from "./impersonation-banner"
export { AuthLayout, type AuthLayoutProps } from "./auth-layout"
export {
  ConversationList,
  type ConversationListProps,
  type ConversationItem,
} from "./conversation-list"
export { MessageThread, type MessageThreadProps, type ThreadMessage } from "./message-thread"
export { Gallery, type GalleryProps, type GalleryImage } from "./gallery"
