// Dragging for components that ask their caller to keep a change (Timeline). Not in the barrels or CONTRACT.md.
import {
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DndContextProps,
} from "@dnd-kit/core"

/**
 * The answer of a caller that was asked to keep a change: `false` (now or later) or a rejected promise refuses it,
 * anything else keeps it.
 */
export type ChangeAnswer = void | false | Promise<void | false>

/** True when the change was kept. A rejected promise is a refusal: the caller reports its own error. */
export async function wasKept(ask: () => ChangeAnswer): Promise<boolean> {
  try {
    return (await ask()) !== false
  } catch {
    return false
  }
}

const MOUSE = { activationConstraint: { distance: 8 } }
const TOUCH = { activationConstraint: { delay: 250, tolerance: 8 } }

/**
 * Mouse and touch only. A click (under 8 px) still reaches what was clicked, and a swipe still scrolls. The keyboard is
 * each component's own: it moves by column, index or day, which needs no measured positions.
 */
export function useDragSensors() {
  return useSensors(useSensor(MouseSensor, MOUSE), useSensor(TouchSensor, TOUCH))
}

const SILENT = () => undefined

/** The components speak for themselves in one live region, so dnd-kit's own (English, id-based) messages are off. */
export const QUIET_DND: DndContextProps["accessibility"] = {
  announcements: {
    onDragStart: SILENT,
    onDragOver: SILENT,
    onDragEnd: SILENT,
    onDragCancel: SILENT,
  },
  screenReaderInstructions: { draggable: "" },
}
