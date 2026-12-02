# Petal Post — Botanical edition

A static illustrated bouquet maker and digital gift reveal. Serve `dist/` over HTTP. No build or backend required. Botanical artwork and fonts are local. The default 3D view uses Three.js with textured petal geometry, stems, paper and ribbon. The illustrated option uses Canvas 2D and also provides a fallback when WebGL is unavailable.

Features: eight flower varieties, per-stem colour and size, up to 16 stems, four reference-inspired arrangements, layered wrapping, satin ribbon colours, baby’s breath density, browser draft persistence, encoded gift links, recipient envelope reveal, native sharing with clipboard fallback, and PNG keepsake export. Drag or use arrow keys to rotate the 3D bouquet; scroll to zoom. The Illustrated option retains the gentler sway. Gift links remember the selected view.

Gift contents are encoded, not encrypted. The full fragment must be preserved when sharing. The site is public, as requested by the owner. Anyone with the full gift URL can open it. No payments, flower delivery, or automated message sending.

The current renderer, `dist/illustrator.js`, composes individually recolourable botanical flower sprites with paper, ribbon, and foliage. `dist/spatial.js` builds textured three-dimensional corollas, curved petals, stems, wrapping and ribbons, with `dist/viewer.js` coordinating both views. The attached reference video inspired the choose-stems → customise → gather flow. No assets were extracted from that creator's work.

Botanical artwork was generated with the built-in image-generation tool. Artwork directions are recorded in ARTWORK.md. Three.js is MIT licensed (see dist/vendor/LICENSE). Instrument font licenses are included in dist/fonts.

