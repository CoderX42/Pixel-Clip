---
name: BitSketch
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f3'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1b1b1b'
  on-surface-variant: '#4c4546'
  inverse-surface: '#303030'
  inverse-on-surface: '#f1f1f1'
  outline: '#7e7576'
  outline-variant: '#cfc4c5'
  surface-tint: '#5e5e5e'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#1b1b1b'
  on-primary-container: '#848484'
  inverse-primary: '#c6c6c6'
  secondary: '#5d5f5f'
  on-secondary: '#ffffff'
  secondary-container: '#dfe0e0'
  on-secondary-container: '#616363'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#1b1b1b'
  on-tertiary-container: '#848484'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2e2e2'
  primary-fixed-dim: '#c6c6c6'
  on-primary-fixed: '#1b1b1b'
  on-primary-fixed-variant: '#474747'
  secondary-fixed: '#e2e2e2'
  secondary-fixed-dim: '#c6c6c7'
  on-secondary-fixed: '#1a1c1c'
  on-secondary-fixed-variant: '#454747'
  tertiary-fixed: '#e2e2e2'
  tertiary-fixed-dim: '#c6c6c6'
  on-tertiary-fixed: '#1b1b1b'
  on-tertiary-fixed-variant: '#474747'
  background: '#f9f9f9'
  on-background: '#1b1b1b'
  surface-variant: '#e2e2e2'
typography:
  headline-xl:
    fontFamily: JetBrains Mono
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: JetBrains Mono
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-md:
    fontFamily: JetBrains Mono
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  body-lg:
    fontFamily: Noto Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Noto Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Noto Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 16px
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 14px
spacing:
  unit: 8px
  margin-page: 40px
  gutter: 24px
  padding-container: 16px
---

## Brand & Style
The brand personality is an intersection of raw analog creativity and digital precision. It targets creators, architects, and thinkers who value focus and the "human touch" in a digital environment. The UI evokes a sense of a digital sketchbook—intentional, tactile, and uncompromisingly minimalist.

The design style is a hybrid of **Minimalism** and **Digital Brutalism**. It utilizes hand-drawn "pencil" textures and pixelated strokes to create a high-contrast, distraction-free interface. There are no shadows, blurs, or gradients; depth is communicated solely through line weight, stippling, and stark reversals of black and white.

## Colors
The palette is strictly binary to maximize contrast and maintain the "sketch" aesthetic. 

- **Day Mode:** Background is `#FFFFFF` (Pure White), strokes and text are `#000000` (Pure Black).
- **Night Mode:** Background is `#000000` (Pure Black), strokes and text are `#FFFFFF` (Pure White).

Use a 1px dithering pattern (alternating black and white pixels) to simulate gray tones if necessary for secondary information, rather than using actual hex-code grays. This preserves the high-contrast, pixelated identity.

## Typography
Typography balances technical precision with organic readability. 

**JetBrains Mono** is used for headlines and UI labels to provide a retro-digital, "coded" feel that aligns with the pixelated edges of the UI. It offers excellent clarity for technical data and short strings.

**Noto Sans** is selected for body copy and Chinese text. Its neutral, clean structure ensures high legibility against the aggressive line-work of the UI, preventing the interface from feeling overwhelming during deep reading. 

All text should be rendered with crisp aliasing (no sub-pixel smoothing) where possible to reinforce the pixel aesthetic.

## Layout & Spacing
The layout follows a rigid 8px grid system to ground the "loose" hand-drawn elements. 

- **Desktop Grid:** A 12-column fixed-width layout centered on the screen.
- **Margins:** Generous 40px outer margins to provide "breathing room" (white space) similar to a physical paper margin.
- **Rhythm:** Spacing between elements should always be multiples of 8px. 

Layout containers are defined by 1px or 2px "sketchy" borders. Elements should feel like they are floating on a canvas, pinned by these structured pixel-lines.

## Elevation & Depth
Depth is expressed through **Tonal Inversion** and **Line Weight**, not shadows.

1.  **Level 0 (Canvas):** The base background color.
2.  **Level 1 (Floating Panels):** Defined by a 1px "hand-drawn" pixel border. 
3.  **Active/Hover State:** Inversion of colors (e.g., black background with white text) or a secondary "shadow" line offset by 2px to the bottom-right, drawn as a 1px dotted pixel line.
4.  **Modals:** A thick 3px black border (or white in dark mode) to signify the highest priority, often accompanied by a dithered "fill" pattern behind it to dim the background.

## Shapes
The shape language is strictly **Sharp (0px)**. 

Every container and button is a rectangle. "Organic" feel is achieved not through rounded corners, but through the "imperfection" of the stroke itself. Borders should not be perfectly straight CSS lines; they should use SVG textures or icon-fonts that simulate a hand-drawn pencil line with visible pixel stepping.

## Components
- **Buttons:** Text-only or text surrounded by a 1px "pixel-sketch" border. On hover, the button background fills with the foreground color, and the text inverts.
- **Input Fields:** A simple bottom-border (1px pixel stroke). When focused, the border becomes 2px thick.
- **Cards/Containers:** Rectangular boxes with "rough" pixel edges. Use a dithered 1x1 pixel pattern for header backgrounds.
- **Icons:** 24x24px custom icons drawn in a 1pt pencil style. No solid fills unless used to indicate an "Active" or "Selected" toggle state.
- **Lists:** Items separated by a 1px dotted pixel horizontal line. Selection is indicated by a "check" mark drawn as a simple "X" sketch or a full color inversion of the row.
- **Checkboxes:** Small squares with a manual "X" sketch inside when active.