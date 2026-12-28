/**
 * CONTRACT STUB (piece P-S). Piece P-1 fills `resolveDropdownEngine`; every type and constant here is the contract
 * and is final. (DS-24's `CREATE_PLACEMENT` was retired by the owner on 2026-12-11, below.)
 * Plan: apps/solonomous-suprworks/blueprints/2026-12-09/overnight/suprworks-dropdowns-lists-categories-settings/
 * dropdowns-plan.md. Implements DS-4, DS-23 and DS-99. Tests: __tests__/dropdown-engine.test.ts (DD-3).
 *
 * What this file is: the pure rule that says which kit primitive renders a `Dropdown` (DS-2: the kit `Select` or the
 * kit `Combobox`, neither rebuilt). No React, no DOM, no import from an application.
 *
 * `resolveDropdownEngine(input)` (DS-23), first match wins:
 *   1. `input.engine` is given                      -> that engine (the explicit override of DS-4)
 *   2. `input.multiple` is true                     -> "combobox"
 *   3. `input.search` is `true` or `"server"`       -> "combobox"
 *   4. `input.search` is `false`                    -> "select"
 *   5. `input.search` is `"auto"` or left out:
 *        `input.source` is true                     -> "combobox" (OD-13: choices that come from data)
 *        `input.paged` is true                      -> "combobox"
 *        `input.size > DROPDOWN_AUTO_SEARCH_FROM`   -> "combobox" (11 or more options)
 *        otherwise                                  -> "select"   (10 or fewer)
 * Inputs: the field's configuration and, for "auto", the number of options at the first load. Output: the engine.
 * It never throws and reads nothing but its argument. Error codes: none.
 *
 * `Dropdown` calls it once, when the first load has ended, and keeps the answer in a ref for the life of the mounted
 * field: the engine never changes while the popup is open, after the options change, or after a create (DS-4).
 */

/** The kit primitive a `Dropdown` renders with: the plain list (`Select`) or the searchable one (`Combobox`). */
export type DropdownEngine = "select" | "combobox"

/**
 * The `search` prop (DS-3). `"auto"` (the default): a data source (`list` or `entity`, OD-13) or a paged source
 * searches; fixed `options` search above 10 options. `true`: a search box that
 * filters the loaded options in the browser. `false`: no search box. `"server"`: a search box whose text goes to the
 * source, and the kit does not filter.
 */
export type DropdownSearch = "auto" | boolean | "server"

/** With `search="auto"` fixed options of MORE than this many get the search box (DS-23, DS-99: above 10; OD-13). */
export const DROPDOWN_AUTO_SEARCH_FROM = 10

// DS-24's switch `CREATE_PLACEMENT` (`"popup-footer" | "beside-trigger"`, set to `"beside-trigger"` by ruling M-5) and
// its type `DropdownCreatePlacement` are retired (Dropdown 2.0.0; owner 2026-12-11, "I am seeing the add new client
// outside of the dropdown i want you to add inside the dropdown"; the master's ruling amends this header and the one
// of dropdown.tsx): the actions are action rows at the end of the open list on both engines, run only by a press
// (Enter, Space on the plain list, or a click), never by typeahead (dropdown.tsx). Nothing imported either.

/** What `resolveDropdownEngine` reads. */
export interface DropdownEngineInput {
  /** The explicit `engine` prop; wins over everything else. */
  engine?: DropdownEngine
  /** The `multiple` prop. */
  multiple?: boolean
  /** The `search` prop; left out means `"auto"`. */
  search?: DropdownSearch
  /** True when the resolved source says it pages (`DropdownSourceState.paged`); fixed `options` never page. */
  paged?: boolean
  /**
   * True when the choices come from data: a `list` or `entity` resolved by the `DropdownResolver` (OD-13, owner
   * 2026-12-11). `search="auto"` then gives the search box at any size; fixed `options` leave it out.
   */
  source?: boolean
  /** The number of options at the first load. Read only for `"auto"`. */
  size: number
}

export function resolveDropdownEngine(
  input: DropdownEngineInput
): DropdownEngine {
  if (input.engine) return input.engine
  if (input.multiple) return "combobox"
  if (input.search === true || input.search === "server") return "combobox"
  if (input.search === false) return "select"
  if (input.source) return "combobox"
  if (input.paged) return "combobox"
  return input.size > DROPDOWN_AUTO_SEARCH_FROM ? "combobox" : "select"
}
