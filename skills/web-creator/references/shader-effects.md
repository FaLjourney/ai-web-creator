# Shader effects (conditional companion)

Load this only when the direction note calls for a shader moment. Shaders
are seasoning with a GPU bill, not a default hero background.

## When a shader earns its place

- The subject itself is light, glass, metal, liquid, signal, or software —
  the effect is the material, or is derived from the material's colors and
  motion.
- It is the page's one memorable moment, and the rest of the page is quiet.
- A static fallback from the same palette still looks designed without it.

Reject shader heroes that would fit any subject (generic gradient mesh,
noise blobs, cursor trails on a bakery). That is the costume failure with
better rendering.

## Tool: `shaders` (shader-effects-inc/shaders)

- MIT-licensed WebGPU engine + 200+ components, published as the `shaders`
  npm package; bindings for React, Vue, Svelte, Solid, and plain JS
  (`shaders/svelte` for the starter). SSR-safe.
- Install per project (`npm install shaders`); never vendor the component
  catalog into this plugin. For component props and composition rules, use
  the upstream agent skill (`npx skills add shader-effects-inc/shaders`)
  or https://shaders.com/llms.txt instead of copying their docs.
- The desktop app, MCP canvas, and Pro library are separate products with
  their own terms and account. This plugin must work without them; use
  them only if the user already has them and asks.

## Hard requirements when a shader ships

1. **Fallback is designed, not transparent.** Without WebGPU the canvas
   stays transparent, so the element behind it must be a finished static
   composition (CSS gradient/poster from the same palette), verified by
   screenshot with WebGPU disabled.
2. **Reduced motion**: `prefers-reduced-motion` renders a static frame.
3. **Performance**: pause when offscreen or tab hidden; cap device pixel
   ratio; one shader canvas per page unless the brief proves otherwise.
4. **Contrast**: text over a shader is checked against its brightest
   frame, not its average.
5. **Check**: screenshot the page with the shader running and with it
   disabled, at phone and desktop widths, before claiming done.
