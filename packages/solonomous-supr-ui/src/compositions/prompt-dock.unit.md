## What

The region that floats a prompt composer over the page content, with a masked frosted fade behind it and no band, wall or border.

## Capabilities

- `children`, `onHeightChange`, and any `div` attribute, including an `aria-label` that replaces "Prompt".
- Hidden in print.

## Use it when / do not use it when

- Use it to hold `ui-component:ai`'s prompt composer at the foot of a page whose content scrolls behind it.
- Use `onHeightChange` to pad the content so its end is not covered.
- Do not use it for a composer inside a panel or card that does not float.

## Limitations

- Not used by any product app. Only the SuprWorks dashboard reference app uses it (commit 6162aeb).
- It does not position itself: it is `relative` with a fixed `z-20`, and the caller places it.
- Links, selects and text areas outside the prompt surface take no pointer events unless the caller restores them.
- It writes to the document element, so its effect is page-wide.
- Without `ResizeObserver` the height is measured once, on mount.
- It holds no composer, mode toggle, attach or send control; those are children.

## Changelog

- 1.0.0 (2026-12-02)
