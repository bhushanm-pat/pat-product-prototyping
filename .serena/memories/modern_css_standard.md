# Modern CSS Standard (2025 Baseline)

All CSS must use modern features. Using outdated patterns when modern alternatives exist is a code review rejection.

## Required vs Forbidden

| Outdated (Forbidden)                | Modern (Required)                       |
| ----------------------------------- | --------------------------------------- |
| Media queries for fluid typography  | `clamp(min, preferred, max)`            |
| Media queries for component layouts | Container queries `@container`          |
| JavaScript for parent-based styling | `:has()` pseudo-class                   |
| SCSS/Sass only for nesting          | Native CSS nesting `& selector`         |
| Padding hack for aspect ratio       | `aspect-ratio: width / height`          |
| `margin-left`/`margin-right`        | `margin-inline` / `margin-inline-start` |
| `padding-top`/`padding-bottom`      | `padding-block` / `padding-block-start` |
| `left`/`right`/`top`/`bottom`       | `inset-inline` / `inset-block`          |
| Hex/RGB for design system colors    | `oklch()` for perceptual uniformity     |
| Preprocessor color functions        | `color-mix()` and relative colors       |

## Fluid Typography & Spacing

Use `clamp()` to eliminate breakpoint-based media queries:

```css
/* Forbidden: Multiple media queries */
.heading {
  font-size: 1.5rem;
}
@media (min-width: 768px) {
  .heading {
    font-size: 2rem;
  }
}

/* Required: Single clamp() */
.heading {
  font-size: clamp(1.5rem, 1rem + 2vw, 2.5rem);
}
```

Best practices:

- Use `rem` for min/max values (respects user font preferences)
- Use `vw` or container units for the preferred value
- Tool: clampgenerator.com for calculating values

Also use `min()` and `max()` for constrained layouts:

```css
.container {
  width: min(100% - 2rem, 1200px);
  padding: max(1rem, 2vw);
}
```

## Container Queries

Use for component-level responsiveness instead of viewport-based media queries:

```css
/* Forbidden: Viewport-based component layout */
.card {
  display: block;
}
@media (min-width: 600px) {
  .card {
    display: grid;
    grid-template-columns: 200px 1fr;
  }
}

/* Required: Container-based */
.card-wrapper {
  container-type: inline-size;
}
.card {
  display: block;
  @container (min-width: 400px) {
    display: grid;
    grid-template-columns: 200px 1fr;
  }
}
```

Guidelines:

- `container-type: inline-size` for width queries (most common)
- `container-type: size` only when querying both dimensions
- Name containers with `container-name` for complex nested layouts
- Container query units: `cqw`, `cqh`, `cqi`, `cqb`

## The :has() Selector

Use for parent selection instead of JavaScript:

```css
/* Forbidden: JavaScript for parent styling */
// card.classList.add('has-image') in JS

/* Required: CSS :has() */
.card:has(img) {
  display: grid;
  grid-template-columns: 200px 1fr;
}

/* Form validation without JS */
.form-group:has(:invalid) {
  border-color: var(--color-error);
}
.form-group:has(:focus-visible) label {
  color: var(--color-primary);
}

/* Conditional layouts */
.sidebar:has(.widget:nth-child(4)) {
  grid-template-rows: repeat(2, 1fr);
}
```

## Native CSS Nesting

```css
.card {
  padding: 1rem;

  & .title {
    font-size: 1.25rem;
    &:hover {
      color: var(--color-primary);
    }
  }

  & .content {
    margin-block-start: 0.5rem;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}
```

Note: `&` is required for element selectors: `& p { }` not `p { }`

## Aspect Ratio

```css
/* Forbidden: Padding hack */
.video-container {
  position: relative;
  height: 0;
  padding-top: 56.25%;
}

/* Required */
.video-container {
  aspect-ratio: 16 / 9;
  & iframe {
    width: 100%;
    height: 100%;
  }
}
```

## Logical Properties

| Physical           | Logical                       |
| ------------------ | ----------------------------- |
| `left` / `right`   | `inline-start` / `inline-end` |
| `top` / `bottom`   | `block-start` / `block-end`   |
| `width` / `height` | `inline-size` / `block-size`  |
| `margin-left`      | `margin-inline-start`         |
| `padding-top`      | `padding-block-start`         |

```css
/* Forbidden */
.element {
  margin-left: 1rem;
  margin-right: 1rem;
  padding-top: 0.5rem;
  border-left: 2px solid;
  text-align: left;
}

/* Required */
.element {
  margin-inline: 1rem;
  padding-block-start: 0.5rem;
  border-inline-start: 2px solid;
  text-align: start;
}
```

## Modern Color System

Use `oklch()` for perceptually uniform colors:

```css
/* Forbidden: HSL */
:root {
  --blue-50: hsl(210, 100%, 95%);
}

/* Required: OKLCH */
:root {
  --blue-50: oklch(97% 0.02 250);
  --blue-500: oklch(55% 0.18 250);
  --blue-900: oklch(25% 0.08 250);
}
```

Dynamic color manipulation with `color-mix()`:

```css
.button {
  background: var(--color-primary);
  &:hover {
    background: color-mix(in oklch, var(--color-primary) 85%, black);
  }
  &:disabled {
    background: color-mix(in oklch, var(--color-primary) 50%, transparent);
  }
}
```

Relative color syntax:

```css
.overlay {
  background: oklch(from var(--bg-color) calc(l * 0.8) c h / 0.9);
}
```

## Popover API

Use native Popover API instead of custom JavaScript:

```html
<button popovertarget="menu">Open Menu</button>
<div id="menu" popover>
  <nav><!-- menu content --></nav>
</div>
```

```css
[popover] {
  &::backdrop {
    background: oklch(0% 0 0 / 0.5);
  }
}
```

## When Older Patterns Are Acceptable

| Scenario                                        | Use This                          |
| ----------------------------------------------- | --------------------------------- |
| Major layout restructuring (sidebar to stacked) | `@media` queries                  |
| Print stylesheets                               | `@media print`                    |
| User preference queries                         | `@media (prefers-reduced-motion)` |
| Scroll-driven animations (partial support)      | `@supports` guard                 |

```css
.layout {
  display: grid;
  grid-template-columns: 1fr;
  @media (min-width: 1024px) {
    grid-template-columns: 250px 1fr;
  }
}

@supports (animation-timeline: scroll()) {
  .scroll-indicator {
    animation: progress linear;
    animation-timeline: scroll();
  }
}
```

## Tailwind CSS Integration

```html
<!-- Container queries -->
<div class="@container">
  <div class="block @md:grid @md:grid-cols-2">...</div>
</div>

<!-- Logical properties -->
<div class="ms-4 me-2 ps-4 pe-2">...</div>

<!-- Fluid sizing -->
<h1 class="text-[clamp(1.5rem,1rem+2vw,2.5rem)]">...</h1>
```
