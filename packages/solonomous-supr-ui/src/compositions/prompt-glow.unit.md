## What

A decorative animated glow around a prompt surface, shown while an agent runs or waits for approval.

## Capabilities

- Seven run states: `idle`, `submitting`, `running`, `awaiting-approval`, `cancelling`, `succeeded` and `failed`, also as `PROMPT_RUN_STATES`.
- `children` and `className`.

## Use it when / do not use it when

- Use it around the prompt composer's surface, for example through the composer's `wrapSurface` slot.
- Do not use it as the only sign of activity: it says nothing to assistive technology.

## Limitations

- Not used by any product app. Only the SuprWorks dashboard reference app uses it, with the state fixed to `idle`, so the glow is never active there (commit 6162aeb).
- The caller owns the run state; nothing is started or tracked here.
- The surface inside must be `relative`, so that it covers the glow, and should use the surface radius, which the layers follow.
- The outer layer extends 6 px beyond the wrapper, plus its blur, so a clipping parent cuts it.

## Changelog

- 1.0.0 (2026-12-02)
