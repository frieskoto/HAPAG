# Donor Home Map Layout Design

## Intent

Prioritize the donor's key actions, summary, and nearby organizations on Home, while keeping donation management in My Donations.

## Approaches

- **Summary and map split (chosen):** show the greeting/action and metrics in a left column, with a large map beside them on desktop. This makes the map visible without displacing key actions.
- **Map below the summary:** simpler and easier to read on smaller screens, but leaves the map out of the side-by-side overview the user requested.
- **Map beside all home panels:** including the SmartMatch spotlight makes the left column taller and the map less balanced; the user asked to remove that home panel.

## Design

On the donor Home tab, remove Recent Donation Activities and the SmartMatch spotlight. Keep the SmartMatch navigation feature and its dedicated screen; keep donation listing cards in My Donations.

At `xl` widths and wider, use a two-column overview: the left panel has the greeting and Post Surplus Food Donation action above the four metrics; the right panel contains a large map aligned with the summary, at least 420px tall. Below `xl`, stack the summary above the map and preserve existing navigation behavior.

## Success Criteria

- Home no longer renders Recent Donation Activities or the SmartMatch spotlight.
- My Donations continues to display and manage donation cards.
- At `xl` widths and wider, the main map is clearly visible beside the greeting, CTA, and metrics.
- At narrow widths, the layout stacks without horizontal overflow.
- The dedicated SmartMatch screen and navigation remain unchanged.
