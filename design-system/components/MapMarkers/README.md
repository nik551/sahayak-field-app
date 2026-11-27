# MapMarkers

Report pins, clusters and floating counters drawn over the map. In production these are Deck.gl layers; this card defines how they look.

- Every pin pairs **colour with a glyph**: `!` open (critical or medium by colour and lightness), `→` assigned, `✓` resolved. The map must still read in greyscale.
- A **new** report gets one ring that fades after 4 seconds. Do not loop the animation.
- **Selected** gets the saffron halo. Only one pin is ever selected.
- Clusters are neutral (`bg-surface`, mono count). They never take a severity colour, because a cluster mixes severities.
- Floating counters sit over the map instead of a dashboard grid. One headline number in `data-l`, a delta, then at most four rows.
- Base map: `map-ground` land, `line-strong` roads, mono uppercase place labels in `ink-faint`. No terrain, no coloured parks.
