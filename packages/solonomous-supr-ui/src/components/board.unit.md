## What

Columns of cards. A card is moved between columns, and up and down inside one, by mouse, touch or keyboard.

## Capabilities

- Moves by mouse, touch and keyboard, between and inside columns; refusable moves; closed columns; columns with only a part of their cards.

## Use it when / do not use it when

- Use it when a person changes an item's state or order by moving it.
- Do not use it for a list that only shows states (use `ui-component:data-table`), or for dates (use `ui-component:timeline` or `ui-component:event-calendar`).

## Limitations

- Cards are not virtualized: page long columns with `total` and `renderColumnFooter`. `toIndex` counts the cards shown.
- Columns are not reordered by dragging, and one card is moved at a time.
- A screen reader that sends a full pointer click instead of a key does not pick a card up. Give the card another way to change its state, such as a menu.
- Left and right are not mirrored for right-to-left pages.

## Changelog

- 1.0.1 (2026-12-28)
