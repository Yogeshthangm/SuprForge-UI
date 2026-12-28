// SuprForge UI V1 — foundations and controls slice (fork L1). See CONTRACT.md.
export { materialClass, type Material } from "./lib/material"
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  type CardProps,
  type CardTitleProps,
} from "./components/card"
export {
  Badge,
  type BadgeProps,
  type BadgeTone,
  type BadgeVariant,
  type BadgeSize,
} from "./components/badge"
export { Avatar, type AvatarProps } from "./components/avatar"
export { Separator, type SeparatorProps } from "./components/separator"
export { Skeleton, SkeletonList, type SkeletonListProps } from "./components/skeleton"
export { Progress, type ProgressProps } from "./components/progress"
export { Spinner, type SpinnerProps } from "./components/spinner"
export { Kbd } from "./components/kbd"
export {
  Button,
  IconButton,
  type ButtonPadding,
  type ButtonProps,
  type IconButtonProps,
} from "./components/button"
export {
  buttonClass,
  type ButtonClassOptions,
  type ButtonLayout,
  type ButtonTone,
  type ButtonVariant,
  type ButtonSize,
  type ButtonShape,
} from "./components/button-class"
export {
  Input,
  RequiredMark,
  Textarea,
  type InputProps,
  type TextareaProps,
} from "./components/input"
export { Checkbox, type CheckboxProps } from "./components/checkbox"
export { Switch, type SwitchProps } from "./components/switch"
export {
  RadioGroup,
  type RadioGroupProps,
  type RadioOption,
} from "./components/radio-group"
export { Slider, type SliderProps } from "./components/slider"
export {
  Select,
  type ListAction,
  type SelectProps,
  type SelectOption,
} from "./components/select"
export {
  Combobox,
  type ComboboxProps,
  type ComboboxOption,
} from "./components/combobox"

// SuprWorks base theme additions (unit C2, 2026-11-29)
export { Alert, type AlertProps, type AlertTone } from "./components/alert"
export {
  ToggleGroup,
  type ToggleGroupItem,
  type ToggleGroupMultipleProps,
  type ToggleGroupProps,
  type ToggleGroupSingleProps,
} from "./components/toggle-group"
export {
  cardClass,
  type CardVariant,
  type CardPadding,
  type CardClassOptions,
} from "./components/card"
export type { ControlSize, FieldTone, InputVariant } from "./components/input"

// FFR v1.0 field rules (unit WF1, 2026-11-29)
export {
  RULES,
  applyRule,
  normalizeRule,
  isRealDate,
  parseAmountToCents,
  ruleForField,
  AMOUNT_RE,
  INTEGER_RE,
  DATE_RE,
  TIME_RE,
  MOBILE_IN_RE,
  PINCODE_RE,
  OTP_RE,
  IFSC_RE,
  ACCOUNT_NUMBER_RE,
  UPI_RE,
  PERCENT_RE,
  isPercent,
  isHttpUrl,
  type RuleKey,
  type FieldRule,
  type InputMode,
} from "./lib/field-rules"
