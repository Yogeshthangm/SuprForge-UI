// @solonomous/solonomous-supr-ui: the package barrel (one sub-barrel per slice); see CONTRACT.md.
export { cn } from "./lib/cn"
export * from "./foundations"
export * from "./overlays"
export * from "./part2"
export * from "./compositions"
export * from "./shared-parts"

// The one choice field (Amendment A, piece P-1; DS-2, DS-20 to DS-26, DS-46, DS-81, DS-118). Add New and Manage are
// rows inside its open list (owner 2026-12-11). The application types its list and entity names by augmenting
// "@solonomous/solonomous-supr-ui/components/dropdown" (DS-21).
export {
  DROPDOWN_AUTO_SEARCH_FROM,
  Dropdown,
  DropdownResolverProvider,
  resolveDropdownEngine,
  type DropdownContext,
  type DropdownCreateAction,
  type DropdownCreateContext,
  type DropdownEngine,
  type DropdownEngineInput,
  type DropdownEntityFilter,
  type DropdownEntityName,
  type DropdownEntitySources,
  type DropdownFieldProps,
  type DropdownListFilter,
  type DropdownListName,
  type DropdownListSources,
  type DropdownManageAction,
  type DropdownMultipleProps,
  type DropdownOption,
  type DropdownPresentation,
  type DropdownProps,
  type DropdownResolver,
  type DropdownResolverProviderProps,
  type DropdownSearch,
  type DropdownSingleProps,
  type DropdownSourceLive,
  type DropdownSourceRequest,
  type DropdownSourceState,
  type DropdownSources,
} from "./components/dropdown"
export { DropdownField } from "./compositions/form-field"
export type { ComboboxStatus } from "./components/combobox"

// Bars across dates (2026-12-24, extensions X7 and X18).
export {
  Timeline,
  type TimelineBar,
  type TimelineChange,
  type TimelineEdge,
  type TimelineLabels,
  type TimelineLink,
  type TimelineOffBand,
  type TimelineProps,
  type TimelineRow,
} from "./components/timeline"
