# Botanical art direction

Generated with the built-in image-generation tool, with transparent backgrounds. Project assets are in `dist/art/`. These are original illustrations generated for Petal Post, rather than assets extracted from the user's references.

## Flower atlas — botanical-flowers.png

Production botanical illustration sprite atlas for a premium digital bouquet-building website. Eight separate flower heads in a 4-column by 2-row grid: blush garden rose, pale pink stargazer lily, golden sunflower, coral tulip; ivory daisy, mauve cosmos, peach ranunculus, lavender sprig. Front facing or subtly three-quarter tilted. Transparent alpha, individual cutout edges, no text, labels, border, or grid. Exquisite botanical gouache and watercolor, luxury stationery, natural pigment gradients, fine pencil vein detail, matte petals, organic asymmetry, natural shading. No plastic, geometric, cartoon, or 3D appearance. No bouquet, wrapping, or ribbon in this sheet.

## Paper and bow — botanical-wrapping.png

Two isolated cutout assets side by side: empty ivory florist bouquet wrapper with layered translucent tissue, softly irregular pointed corners, overlapping fronts, creases at the narrow waist, and loose paper tails; separate dusty rose satin bow with broad soft loops and long notched curling tails. Front view, premium watercolor and gouache luxury stationery, handmade paper, thin natural fabric folds, graceful asymmetry, transparent background. No flowers, hands, text, labels, or ground shadow. No rigid cones or inflated plastic.

## Foliage — botanical-foliage.png

Two separate isolated botanical sprigs on transparent alpha: silver dollar eucalyptus with muted sage and dusty forest green round leaves, fine veins, curved branching stem; airy baby's breath with small off-white flowers and golden centers on olive forked stems. Hand-painted watercolor and gouache, fine pigment detail, organic edges, matte botanical stationery. No text, grid, labels, border, or ground shadow.

## Rendering

Canvas compositing crops individual assets from their atlases, keeps flowers editable and recolourable, preserves shading, and layers greenery, blooms, wrapping, and ribbon. Gift URLs retain their version-1 schema and continue to support earlier designs. The experience now provides a gentle tilt, rather than claiming a full 3D orbit. Reducing bloom scale automatically for larger bunches keeps all 16 stems legible.


## Rotatable 3D edition

`spatial.js` uses the same botanical artwork as textures on sculpted corollas and curved petal surfaces. Stems, calyxes, leaves, paper sheets, and ribbon strips have three-dimensional geometry. `viewer.js` coordinates the default 3D view and the retained illustrated view. View choice travels in gift links; earlier links remain valid and default to 3D. WebGL startup failure or context loss shows the illustrated version. No new image generation was needed for this edition.
