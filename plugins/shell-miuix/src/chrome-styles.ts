export const MIUIX_CONTROLS_CSS = `
.miuix-controls {
  margin: 0 -16px;
  display: flex;
  flex-direction: column;
  gap: 0;
}
.miuix-controls > :not(style) + :not(style) {
  position: relative;
}
.miuix-controls > :not(style) + :not(style)::before {
  content: "";
  position: absolute;
  top: 0;
  left: 56px;
  right: 16px;
  height: 1px;
  background-color: color-mix(in srgb, var(--m-color-divider-line, var(--border)) 75%, transparent);
  pointer-events: none;
}
`

export const MIUIX_SETTINGS_CSS = `
.miuix-background-overlay {
  position: absolute;
  inset: 0;
  background-color: color-mix(in oklch, var(--m-color-surface) calc(var(--miuix-overlay-opacity, 0.72) * 100%), transparent);
  backdrop-filter: blur(var(--miuix-background-blur, 18px)) saturate(1.1);
  -webkit-backdrop-filter: blur(var(--miuix-background-blur, 18px)) saturate(1.1);
}
.miuix-surface {
  background-color: color-mix(in srgb, var(--m-color-surface-container) calc(var(--m-card-opacity, 1) * 100%), transparent);
  border-radius: var(--m-radius-md);
  border: 1px solid color-mix(in srgb, var(--m-color-outline-variant) 55%, transparent);
}
.miuix-shell-root[data-card-style="glass"][data-blur="true"][data-card-blur="true"] .miuix-surface,
[data-miuix-settings-root][data-card-style="glass"][data-blur="true"][data-card-blur="true"] .miuix-surface {
  backdrop-filter: blur(18px) saturate(1.35);
  -webkit-backdrop-filter: blur(18px) saturate(1.35);
}
.miuix-page {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
  padding: 0;
  max-width: 760px;
  margin-inline: auto;
}
.miuix-page-header {
  padding: 2px 4px 0;
}
.miuix-page-title {
  font-size: 26px;
  line-height: 32px;
  font-weight: 700;
  letter-spacing: -0.01em;
}
@media (max-width: 767px) {
  .miuix-page-title,
  .miuix-page-header:not(:has(.miuix-page-description)) {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
}
.miuix-page-description {
  margin-top: 2px;
  color: var(--m-color-on-surface-variant);
  font-size: var(--m-text-body-small-size);
  line-height: var(--m-text-body-small-line-height);
}
.miuix-shell-notice {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-color: color-mix(in srgb, var(--m-color-primary) 26%, var(--m-color-outline-variant));
  background-color: color-mix(
    in srgb,
    var(--m-color-primary) 7%,
    color-mix(in srgb, var(--m-color-surface-container) calc(var(--m-card-opacity, 1) * 100%), transparent)
  );
}
.miuix-shell-notice-body {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  flex: 1 1 220px;
  min-width: 0;
}
.miuix-shell-notice-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background-color: var(--m-color-tertiary-container);
  color: var(--m-color-on-tertiary-container);
}
.miuix-shell-notice-copy {
  min-width: 0;
}
.miuix-section-title {
  margin: 10px 6px 2px;
  font-size: 13px;
  line-height: 18px;
  font-weight: 500;
  color: var(--m-color-on-surface-variant);
}
.miuix-field-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
}
.miuix-field-row > :first-child {
  min-width: 0;
}
.miuix-field-row > button,
.miuix-field-row > [role="switch"] {
  flex-shrink: 0;
}
.miuix-surface > :is(.miuix-field-row, .miuix-slider-block, .miuix-input-row) + :is(.miuix-field-row, .miuix-slider-block, .miuix-input-row) {
  position: relative;
}
.miuix-surface > :is(.miuix-field-row, .miuix-slider-block, .miuix-input-row) + :is(.miuix-field-row, .miuix-slider-block, .miuix-input-row)::before {
  content: "";
  position: absolute;
  top: 0;
  inset-inline: 16px;
  height: 1px;
  background-color: var(--m-color-divider-line);
}
.miuix-field-row:has(.miuix-segmented) {
  flex-wrap: wrap;
  row-gap: 8px;
}
.miuix-field-row:has(.miuix-segmented) > .miuix-segmented {
  flex: 1 0 100%;
}
.miuix-field-label {
  font-size: var(--m-text-body-medium-size);
  line-height: var(--m-text-body-medium-line-height);
  font-weight: 500;
}
.miuix-field-hint {
  min-width: 0;
  margin-top: 2px;
  font-size: var(--m-text-body-small-size);
  line-height: 1.4;
  color: var(--m-color-on-surface-variant);
}
.miuix-segmented {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 4px;
  border-radius: 18px;
  background-color: var(--m-color-surface-container-highest);
}
.miuix-segmented button {
  flex: 1 1 0;
  min-width: max-content;
  min-height: 32px;
  padding: 5px 10px;
  white-space: nowrap;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: color-mix(in srgb, var(--m-color-on-surface) 62%, var(--m-color-surface-container-highest));
  font-family: inherit;
  font-size: 13px;
  line-height: 1.25;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 200ms var(--m-ease-decelerate), color 200ms var(--m-ease-decelerate);
}
.miuix-segmented button[data-selected="true"] {
  background-color: var(--m-color-surface-container);
  color: var(--m-color-on-surface);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}
.miuix-swatches {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 6px 16px 14px;
}
.miuix-swatch {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 9999px;
  border: 0;
  color: #ffffff;
  cursor: pointer;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08);
  transition: transform 140ms var(--m-ease-accelerate), box-shadow 160ms var(--m-ease-decelerate);
}
.miuix-swatch:hover {
  transform: scale(1.07);
}
.miuix-swatch[data-selected="true"] {
  box-shadow: 0 0 0 2px var(--m-color-surface-container), 0 0 0 4px var(--m-color-primary);
}
.miuix-preview {
  position: relative;
  overflow: hidden;
  min-height: 148px;
  border-radius: var(--m-radius-md);
  background-color: var(--m-color-surface-container-high);
  background-size: cover;
  background-position: center;
}
.miuix-preview[data-empty="true"] {
  min-height: 88px;
  background-image: radial-gradient(
    120% 140% at 15% 15%,
    color-mix(in oklch, var(--m-color-primary) 16%, transparent) 0%,
    transparent 62%
  ),
  radial-gradient(
    90% 120% at 88% 85%,
    color-mix(in oklch, var(--m-color-primary) 10%, transparent) 0%,
    transparent 65%
  );
}
.miuix-preview[data-empty="true"] .miuix-preview-content {
  align-items: center;
  justify-content: center;
  min-height: 88px;
  padding: 0 18px;
}
.miuix-preview-overlay {
  position: absolute;
  inset: 0;
  background-color: color-mix(in oklch, var(--m-color-surface) calc(var(--miuix-overlay-opacity, 0.72) * 100%), transparent);
}
.miuix-preview-content {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px;
}
.miuix-preview-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  align-self: flex-start;
  padding: 6px 12px;
  border-radius: 9999px;
  background-color: var(--m-color-tertiary-container);
  color: var(--m-color-on-tertiary-container);
  font-size: 12px;
  font-weight: 600;
}
.miuix-preview-card {
  padding: 14px;
  border-radius: var(--m-radius-md);
  background-color: var(--m-color-surface-container);
  box-shadow: var(--m-shadow-card);
}
.miuix-material-demo {
  position: relative;
  overflow: hidden;
  margin: 12px 12px 4px;
  padding: 14px;
  border-radius: var(--m-radius-md);
  border: 1px solid color-mix(in srgb, var(--m-color-outline-variant) 55%, transparent);
  background-color: var(--m-color-surface-container-high);
}
.miuix-material-demo-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-size: cover;
  background-position: center;
}
.miuix-material-demo[data-has-wallpaper="false"] .miuix-material-demo-backdrop {
  background-image:
    repeating-linear-gradient(
      135deg,
      color-mix(in srgb, var(--m-color-primary) 34%, transparent) 0 10px,
      transparent 10px 20px
    ),
    radial-gradient(circle at 18% 24%, #ff6900 0%, transparent 42%),
    radial-gradient(circle at 82% 28%, var(--m-color-primary) 0%, transparent 45%),
    radial-gradient(circle at 52% 72%, #00a88f 0%, transparent 46%);
}
.miuix-material-demo-shape {
  position: absolute;
  border-radius: 9999px;
  pointer-events: none;
}
.miuix-material-demo-shape[data-shape="bar"] {
  top: 16px;
  right: 26px;
  width: 96px;
  height: 22px;
  border-radius: 6px;
  background: var(--m-color-primary);
  transform: rotate(-14deg);
}
.miuix-material-demo-shape[data-shape="ring"] {
  bottom: 14px;
  left: 28px;
  width: 56px;
  height: 56px;
  border: 7px solid #ff6900;
}
.miuix-material-demo-shape[data-shape="stripe"] {
  top: 44%;
  left: 36%;
  width: 112px;
  height: 16px;
  border-radius: 9999px;
  background: linear-gradient(90deg, #ff6900, var(--m-color-primary));
  transform: translateY(-50%) rotate(12deg);
}
.miuix-material-demo-card {
  position: relative;
  z-index: 1;
  padding: 12px 14px;
  border-radius: var(--m-radius-md);
  border: 1px solid color-mix(in srgb, var(--m-color-outline-variant) 60%, transparent);
  transition: background-color 180ms var(--m-ease-decelerate), backdrop-filter 180ms var(--m-ease-decelerate);
}
.miuix-material-demo-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 8px;
}
.miuix-material-demo-title {
  flex: 1 1 auto;
  min-width: 0;
  word-break: keep-all;
  overflow-wrap: break-word;
  font-size: var(--m-text-label-large-size);
  line-height: 1.35;
  font-weight: 600;
  color: var(--m-color-on-surface);
}
.miuix-material-demo-subtitle {
  margin-top: 4px;
  font-size: var(--m-text-body-small-size);
  line-height: 1.4;
  color: var(--m-color-on-surface-variant);
}
.miuix-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  padding: 0 16px 14px;
}
.miuix-file-input {
  display: none;
}

.miuix-slider {
  position: relative;
  display: flex;
  align-items: center;
  height: 28px;
  margin-top: 10px;
  user-select: none;
  touch-action: pan-y;
}
.miuix-slider-track {
  position: relative;
  width: 100%;
  height: 28px;
  border-radius: 9999px;
  overflow: hidden;
  background-color: var(--m-color-surface-container-highest);
  border: 1px solid color-mix(in srgb, var(--m-color-outline-variant) 65%, transparent);
  transition: box-shadow 160ms var(--m-ease-decelerate);
}
.miuix-slider-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: calc(26px + (100% - 26px) * var(--miuix-slider-ratio, 0.5));
  border-radius: 9999px;
  background-color: var(--m-color-primary);
  transition: background-color 180ms var(--m-ease-decelerate);
}
.miuix-slider-dot {
  position: absolute;
  top: 50%;
  right: 7px;
  width: 12px;
  height: 12px;
  border-radius: 9999px;
  background-color: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.22);
  transform: translateY(-50%);
  transition: transform 140ms var(--m-ease-accelerate), opacity 160ms var(--m-ease-decelerate);
}
.miuix-slider-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}
.miuix-slider:not([data-disabled="true"]):active .miuix-slider-dot {
  transform: translateY(-50%) scale(1.16);
}
.miuix-slider:has(.miuix-slider-input:focus-visible) .miuix-slider-track {
  outline: 2px solid var(--m-color-primary);
  outline-offset: 3px;
}
.miuix-slider[data-disabled="true"] .miuix-slider-fill {
  background-color: color-mix(in srgb, var(--m-color-on-surface) 18%, transparent);
}
.miuix-slider[data-disabled="true"] .miuix-slider-dot {
  opacity: 0.6;
  box-shadow: none;
}
.miuix-slider[data-disabled="true"] .miuix-slider-input {
  cursor: not-allowed;
}
.miuix-slider[data-variant="line"] {
  height: 22px;
}
.miuix-slider[data-variant="line"] .miuix-slider-track {
  height: 4px;
  border: 0;
  overflow: visible;
  background-color: var(--m-color-surface-container-highest);
}
.miuix-slider[data-variant="line"] .miuix-slider-fill {
  width: calc(var(--miuix-slider-ratio, 0.5) * 100%);
  border-radius: 9999px;
}
.miuix-slider[data-variant="line"] .miuix-slider-dot {
  right: 0;
  width: 12px;
  height: 12px;
  background-color: #ffffff;
  box-shadow: inset 0 0 0 2px var(--m-color-primary), 0 1px 4px rgba(15, 23, 42, 0.22);
  transform: translate(50%, -50%);
}
.miuix-slider[data-variant="line"]:not([data-disabled="true"]):hover .miuix-slider-dot {
  transform: translate(50%, -50%) scale(1.16);
}
.miuix-slider[data-variant="line"]:not([data-disabled="true"]):active .miuix-slider-dot {
  transform: translate(50%, -50%) scale(1.24);
}
.miuix-slider[data-variant="line"][data-disabled="true"] .miuix-slider-fill {
  background-color: color-mix(in srgb, var(--m-color-primary) 55%, var(--m-color-surface-container-highest));
}
.miuix-slider[data-variant="line"][data-disabled="true"] .miuix-slider-dot {
  display: none;
}
.miuix-slider-block {
  padding: 12px 16px 16px;
}
.miuix-slider-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.miuix-slider-value {
  flex-shrink: 0;
  white-space: nowrap;
  color: var(--m-color-on-surface-variant);
  font-variant-numeric: tabular-nums;
  font-size: 13px;
  line-height: 1.3;
}
.miuix-input-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px 14px;
}
.miuix-text-input {
  flex: 1 1 0;
  min-width: 0;
  min-height: 40px;
  padding: 6px 12px;
  border: 1px solid var(--m-color-outline-variant);
  border-radius: 12px;
  background-color: var(--m-color-surface-container-high);
  color: var(--m-color-on-surface);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.3;
  outline: none;
}
.miuix-text-input:focus {
  border-color: var(--m-color-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--m-color-primary) 22%, transparent);
}
.miuix-text-input[aria-invalid="true"] {
  border-color: var(--m-color-error);
}
.miuix-text-input[aria-invalid="true"]:focus {
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--m-color-error) 22%, transparent);
}
.miuix-preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 16px 18px 10px;
}
.miuix-chip {
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  flex-shrink: 0;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-height: 26px;
  padding: 3px 10px;
  border-radius: 9999px;
  background-color: var(--m-color-surface-container-highest);
  color: color-mix(in srgb, var(--m-color-on-surface) 64%, var(--m-color-surface-container-highest));
  font-size: 12px;
  line-height: 1.3;
  font-weight: 500;
}
@media (prefers-reduced-motion: reduce) {
  .miuix-slider-dot {
    animation: none !important;
    transition: none !important;
  }
}
`

export const MIUIX_CHROME_CSS = `
html[data-orahako-shell="miuix"] {
  --miuix-topbar-compact: 52px;
  --miuix-topbar-large: 96px;
  --miuix-sidebar-width: 268px;
  --miuix-mobile-nav-height: 64px;
  --miuix-safe-top: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));
  --miuix-safe-bottom: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
  --miuix-overlay-opacity: 0.72;
  --miuix-background-blur: 18px;
  background-color: var(--m-color-surface);
  color: var(--m-color-on-surface);
}
html[data-orahako-shell="miuix"] body {
  background-color: var(--m-color-surface);
  color: var(--m-color-on-surface);
  font-family: var(--m-font-family);
  -webkit-font-smoothing: antialiased;
}

.miuix-shell-root {
  min-height: 100lvh;
  position: relative;
  isolation: isolate;
  color: var(--m-color-on-surface);
}

.miuix-background {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  background-color: var(--m-color-surface);
  pointer-events: none;
}
.miuix-background[data-image="false"][data-glow="true"] {
  background-image:
    radial-gradient(
      1100px 580px at 10% -12%,
      color-mix(in oklch, var(--m-color-primary) 16%, transparent),
      transparent 62%
    ),
    radial-gradient(
      880px 500px at 95% 2%,
      color-mix(in oklch, var(--m-color-primary) 11%, transparent),
      transparent 58%
    );
}
html.dark .miuix-background[data-image="false"][data-glow="true"] {
  background-image:
    radial-gradient(
      1100px 580px at 10% -12%,
      color-mix(in oklch, var(--m-color-primary) 22%, transparent),
      transparent 62%
    ),
    radial-gradient(
      880px 500px at 95% 2%,
      color-mix(in oklch, var(--m-color-primary) 15%, transparent),
      transparent 58%
    );
}
.miuix-background[data-image="true"] {
  height: 100lvh;
}
@media (pointer: coarse) {
  .miuix-background {
    height: 100lvh;
  }
}
.miuix-background-image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scale(1.04);
}

.miuix-topbar {
  position: fixed;
  inset-inline: 0;
  top: 0;
  z-index: 40;
  padding-top: var(--miuix-safe-top);
  background-color: color-mix(in oklch, var(--m-color-surface) 82%, transparent);
  backdrop-filter: blur(16px) saturate(1.4);
  -webkit-backdrop-filter: blur(16px) saturate(1.4);
  border-bottom: 1px solid transparent;
  transition: background-color 220ms var(--m-ease-decelerate), border-color 220ms var(--m-ease-decelerate);
}
.miuix-topbar[data-scrolled="true"] {
  background-color: color-mix(in oklch, var(--m-color-surface) 92%, transparent);
  border-bottom-color: color-mix(in oklch, var(--m-color-divider-line) 75%, transparent);
}
.miuix-topbar[data-variant="large"],
.miuix-topbar[data-variant="compact"] {
  min-height: calc(var(--miuix-topbar-compact) + var(--miuix-safe-top));
}
.miuix-topbar-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: var(--miuix-topbar-compact);
  padding-inline: 8px;
  padding-block: 4px;
}
.miuix-topbar-heading {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 auto;
  min-width: 0;
  padding-left: 8px;
}
.miuix-topbar-title {
  flex: 0 1 auto;
  min-width: 0;
  text-align: left;
  font-size: var(--m-text-label-large-size);
  line-height: var(--m-text-label-large-line-height);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.miuix-topbar-large {
  height: 44px;
  padding: 0 20px;
  pointer-events: none;
  overflow: hidden;
  transform-origin: left top;
  box-sizing: border-box;
}
.miuix-topbar-large-title {
  font-size: 28px;
  line-height: 1.25;
  font-weight: 700;
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.miuix-icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 9999px;
  background: transparent;
  color: var(--m-color-on-surface);
  cursor: pointer;
  transition: background-color 160ms var(--m-ease-decelerate), transform 120ms var(--m-ease-accelerate);
}
.miuix-icon-button:hover {
  background-color: color-mix(in oklch, var(--m-color-on-surface) 7%, transparent);
}
.miuix-icon-button:active {
  transform: scale(0.92);
}
.miuix-icon-button[data-spinning="true"] svg {
  animation: miuix-spin 900ms linear infinite;
}
.miuix-topbar-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
}
.miuix-topbar-tabs {
  display: none;
  align-items: center;
  gap: 2px;
  flex: 0 1 auto;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}
.miuix-topbar[data-subtabs="true"] .miuix-topbar-heading {
  flex: 0 1 auto;
}
.miuix-topbar[data-subtabs="true"] .miuix-topbar-title {
  flex: 0 1 auto;
}
.miuix-topbar[data-subtabs="true"] .miuix-topbar-tabs::before {
  content: "";
  flex: none;
  width: 1px;
  height: 18px;
  margin-inline: 6px 10px;
  background-color: color-mix(in oklch, var(--m-color-on-surface) 18%, transparent);
}
.miuix-topbar-tabs::-webkit-scrollbar {
  display: none;
}
.miuix-topbar-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  height: 32px;
  padding: 0 12px;
  border-radius: 16px;
  color: var(--m-color-on-surface-variant);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
  transition: background-color 180ms var(--m-ease-decelerate), color 180ms var(--m-ease-decelerate);
}
.miuix-topbar-tab svg {
  width: 16px;
  height: 16px;
  flex: none;
}
.miuix-topbar-tab[data-active="true"] {
  background-color: color-mix(in oklch, var(--m-color-primary) 14%, transparent);
  color: var(--m-color-primary);
}
.miuix-topbar-tab:active {
  transform: scale(0.97);
}
.miuix-topbar-tab-badge {
  display: inline-flex;
}
.miuix-topbar-below {
  padding: 0 12px 8px;
}
.miuix-topbar-activity {
  display: flex;
  align-items: center;
  flex: 0 0 auto;
  min-width: 0;
  max-width: 60%;
  padding-left: 2px;
  overflow: hidden;
  pointer-events: none;
  color: var(--m-color-on-surface-variant);
}
.miuix-topbar-activity > * {
  flex: 0 1 auto;
  min-width: 0;
  max-width: 100%;
}
@keyframes miuix-spin {
  to { transform: rotate(360deg); }
}

.miuix-main {
  min-height: 100lvh;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding-top: var(--miuix-topbar-height, calc(var(--miuix-topbar-compact) + var(--miuix-safe-top)));
  padding-bottom: var(--mobile-bottom-nav-height, var(--miuix-safe-bottom));
}
html[data-miuix-large-title="true"] .miuix-main {
  padding-top: var(--miuix-topbar-height, calc(var(--miuix-topbar-large) + var(--miuix-safe-top)));
}
.miuix-page-outlet {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  padding: 16px 16px 24px;
}
html[data-miuix-large-title="true"] .miuix-page-outlet { padding-top: 8px; }
.miuix-banners {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 16px 16px 0;
}
.miuix-banners:empty { display: none; }
.miuix-page-outlet[data-transition="folme"] {
  animation: miuix-page-enter var(--m-duration-slow, 340ms) var(--m-ease-enter, cubic-bezier(0.22, 0.61, 0.36, 1));
}
.miuix-page-outlet[data-transition="fade"] {
  animation: miuix-page-fade var(--m-duration-base, 220ms) var(--m-ease-decelerate);
}
@keyframes miuix-page-enter {
  from { opacity: 0; transform: translate3d(0, 10px, 0) scale(0.996); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
@keyframes miuix-page-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}

.miuix-sidebar {
  display: none;
}
@media (min-width: 768px) {
  .miuix-sidebar {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    z-index: 30;
    display: flex;
    width: var(--miuix-sidebar-width);
    padding: 12px 10px 16px;
    background-color: color-mix(in oklch, var(--m-color-surface-container-low) 80%, transparent);
    backdrop-filter: blur(16px) saturate(1.45);
    -webkit-backdrop-filter: blur(16px) saturate(1.45);
    border-right: 1px solid color-mix(in oklch, var(--m-color-divider-line) 70%, transparent);
    transition: width 240ms var(--m-ease-decelerate), border-radius 240ms var(--m-ease-decelerate), box-shadow 240ms var(--m-ease-decelerate);
  }
  .miuix-shell-root[data-sidebar-style="floating"] .miuix-sidebar {
    top: 12px;
    bottom: 12px;
    left: 12px;
    border-radius: calc(var(--m-radius-base, 16px) + 6px);
    border: 1px solid color-mix(in oklch, var(--m-color-outline-variant) 60%, transparent);
    background-color: color-mix(in oklch, var(--m-color-surface-container) 82%, transparent);
    box-shadow: var(--m-shadow-floating);
  }
  html.dark .miuix-shell-root[data-sidebar-style="floating"] .miuix-sidebar {
    border-color: rgba(255, 255, 255, 0.08);
    box-shadow: var(--m-shadow-floating), inset 0 1px 0 rgba(255, 255, 255, 0.05);
  }
  .miuix-shell-root[data-sidebar="rail"] .miuix-sidebar {
    width: 76px;
  }
  .miuix-main {
    padding-left: var(--miuix-sidebar-width);
    padding-bottom: 32px;
    transition: padding-left 240ms var(--m-ease-decelerate);
  }
  .miuix-shell-root[data-sidebar-style="floating"] .miuix-main {
    padding-left: calc(var(--miuix-sidebar-width) + 12px);
  }
  .miuix-page-outlet,
  html[data-miuix-large-title="true"] .miuix-page-outlet { padding: 32px; }
  .miuix-banners { margin: 24px 32px 0; }
  .miuix-shell-root[data-sidebar="rail"] .miuix-main {
    padding-left: 76px;
  }
  .miuix-shell-root[data-sidebar="rail"][data-sidebar-style="floating"] .miuix-main {
    padding-left: 88px;
  }
  .miuix-mobile-nav {
    display: none;
  }
}
.miuix-sidebar-inner {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  min-width: 0;
  min-height: 0;
}
.miuix-sidebar-app {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  padding: 8px 10px 14px;
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
}
.miuix-sidebar-app-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 10px;
  background: var(--m-primary-gradient, linear-gradient(140deg, var(--m-color-primary), color-mix(in oklch, var(--m-color-primary) 55%, #ffffff)));
  color: var(--m-color-on-primary, #ffffff);
  box-shadow: 0 6px 14px -6px color-mix(in srgb, var(--m-color-primary) 65%, transparent);
  flex: none;
}
.miuix-sidebar-content {
  display: flex;
  flex: 1 1 0%;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: none;
}
.miuix-sidebar-content::-webkit-scrollbar {
  display: none;
}
.miuix-sidebar-group {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 2px;
}
.miuix-sidebar-account {
  margin-top: auto;
}
.miuix-sidebar-separator {
  height: 1px;
  margin: 2px 12px 6px;
  background-color: color-mix(in oklch, var(--m-color-divider-line) 75%, transparent);
}
.miuix-sidebar-label {
  padding: 6px 12px 4px;
  font-size: 11px;
  line-height: 16px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--m-color-on-surface-variant);
}
.miuix-sidebar-item {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  padding: 8px 12px;
  border-radius: 14px;
  color: var(--m-color-on-surface);
  font-size: 14px;
  line-height: 1.3;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  transition: background-color 180ms var(--m-ease-decelerate), color 180ms var(--m-ease-decelerate),
    transform 120ms var(--m-ease-accelerate);
}
.miuix-sidebar-item:hover {
  background-color: color-mix(in oklch, var(--m-color-on-surface) 6%, transparent);
}
.miuix-sidebar-item:active {
  transform: scale(0.98);
}
.miuix-sidebar-item[data-active="true"] {
  background-color: var(--m-color-tertiary-container);
  color: var(--m-color-on-tertiary-container);
  font-weight: 600;
}
.miuix-sidebar-item svg {
  flex: none;
}
.miuix-sidebar-footer {
  flex: none;
  padding-top: 10px;
}
.miuix-sidebar-footer:empty {
  display: none;
}
.miuix-sidebar-resize {
  position: absolute;
  top: 0;
  right: -3px;
  bottom: 0;
  width: 6px;
  cursor: col-resize;
  touch-action: none;
}
.miuix-sidebar-resize::after {
  content: "";
  position: absolute;
  inset: 42% 2px;
  border-radius: 9999px;
  background-color: transparent;
  transition: background-color 160ms var(--m-ease-decelerate);
}
.miuix-sidebar-resize:hover::after {
  background-color: var(--m-color-outline);
}
.miuix-shell-root[data-sidebar="rail"] .miuix-sidebar-label,
.miuix-shell-root[data-sidebar="rail"] .miuix-sidebar-item span,
.miuix-shell-root[data-sidebar="rail"] .miuix-sidebar-app span {
  display: none;
}
.miuix-shell-root[data-sidebar="rail"] .miuix-sidebar-item {
  justify-content: center;
  padding: 0;
}
.miuix-shell-root[data-sidebar="rail"] .miuix-sidebar-app {
  justify-content: center;
}
.miuix-shell-root[data-sidebar="rail"] .miuix-sidebar-separator {
  margin-inline: 10px;
}

html[data-miuix-nav="1"] [data-shell-bottom-nav] {
  display: none;
}
.miuix-mobile-nav-scrim {
  position: fixed;
  inset-inline: 0;
  bottom: 0;
  height: calc(52px + var(--miuix-safe-bottom));
  z-index: 44;
  pointer-events: none;
  background: linear-gradient(
    to top,
    var(--m-color-surface) 22%,
    color-mix(in oklch, var(--m-color-surface) 72%, transparent) 64%,
    transparent 100%
  );
}
.miuix-shell-root[data-hide-chrome="true"] .miuix-mobile-nav-scrim {
  display: none;
}
.miuix-mobile-nav {
  position: fixed;
  inset-inline: 0;
  bottom: 0;
  z-index: 45;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px calc(8px + var(--miuix-safe-bottom));
  background-color: color-mix(in oklch, var(--m-color-surface-container-low) 84%, transparent);
  backdrop-filter: blur(16px) saturate(1.5);
  -webkit-backdrop-filter: blur(16px) saturate(1.5);
  border-top: 1px solid color-mix(in oklch, var(--m-color-divider-line) 75%, transparent);
  transition: background-color 200ms var(--m-ease-decelerate);
}
.miuix-mobile-nav[data-style="floating"] {
  inset-inline: 14px;
  bottom: calc(10px + var(--miuix-safe-bottom));
  max-width: 440px;
  margin-inline: auto;
  padding: 6px;
  background-color: color-mix(in oklch, var(--m-color-surface-container) 78%, transparent);
  backdrop-filter: blur(18px) saturate(1.7);
  -webkit-backdrop-filter: blur(18px) saturate(1.7);
  border: 1px solid color-mix(in oklch, var(--m-color-outline-variant) 75%, transparent);
  border-radius: 9999px;
  box-shadow: var(--m-shadow-floating);
}
html.dark .miuix-mobile-nav[data-style="floating"] {
  background-color: color-mix(in oklch, var(--m-color-surface-container) 76%, transparent);
  border-color: rgba(255, 255, 255, 0.1);
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}
.miuix-mobile-nav-inner {
  display: flex;
  width: 100%;
  align-items: stretch;
  justify-content: space-evenly;
  gap: 2px;
}
.miuix-mobile-tab {
  position: relative;
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  min-height: 46px;
  padding: 5px 4px;
  border: 0;
  border-radius: 9999px;
  background: transparent;
  color: color-mix(in srgb, var(--m-color-on-surface) 58%, var(--m-color-surface-container-low));
  font-size: 11px;
  line-height: 1.28;
  font-weight: 500;
  text-decoration: none;
  transition: background-color 260ms var(--m-ease-decelerate), color 260ms var(--m-ease-decelerate),
    transform 140ms var(--m-ease-accelerate);
}
.miuix-mobile-tab:active {
  transform: scale(0.94);
}
.miuix-mobile-tab[data-active="true"] {
  color: var(--m-color-on-tertiary-container);
  font-weight: 600;
}
.miuix-mobile-tab-indicator {
  position: absolute;
  inset: 1px 2px;
  border-radius: inherit;
  background-color: color-mix(in oklch, var(--m-color-primary) 13%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--m-color-primary) 16%, transparent);
  pointer-events: none;
}
html.dark .miuix-mobile-tab-indicator {
  background-color: color-mix(in oklch, var(--m-color-primary) 20%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--m-color-primary) 26%, transparent);
}
.miuix-mobile-tab-icon, .miuix-mobile-tab-label { position: relative; }
.miuix-mobile-tab-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 22px;
  width: 22px;
}
.miuix-mobile-tab-icon svg { width: 20px; height: 20px; }
.miuix-mobile-tab-label {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.miuix-mobile-nav[data-labels="icon-only"] .miuix-mobile-tab-label {
  display: none;
}
.miuix-mobile-nav[data-labels="icon-only"] .miuix-mobile-tab {
  height: 42px;
}
.miuix-mobile-nav[data-labels="selected"] .miuix-mobile-tab:not([data-active="true"]) .miuix-mobile-tab-label {
  display: none;
}
@media (min-width: 768px) {
  .miuix-mobile-nav,
  .miuix-mobile-nav-scrim {
    display: none !important;
  }
}
.miuix-mobile-tab-badge {
  position: absolute;
  top: 3px;
  right: 22%;
}

.miuix-shell-root[data-fullscreen="true"] .miuix-main {
  height: 100dvh;
  min-height: 0;
  overflow: hidden;
  padding-bottom: var(--miuix-safe-bottom);
}
.miuix-shell-root[data-fullscreen="true"] .miuix-page-outlet {
  height: 100%;
  min-height: 0;
  padding: 0;
}

${MIUIX_SETTINGS_CSS}
.miuix-background[data-style="overlay"] .miuix-background-overlay {
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}
.miuix-desktop-only {
  display: none !important;
}
.miuix-theme-stage-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 10px;
  padding: 12px 14px 8px;
}
.miuix-theme-stage-name {
  min-width: 0;
  font-size: 15px;
  line-height: 1.35;
  font-weight: 600;
  color: var(--m-color-on-surface);
}
.miuix-theme-stage {
  margin: 0 14px 12px;
  padding: 12px;
  border-radius: var(--preview-radius, var(--m-radius-md));
  background: var(--preview-bg, var(--m-color-surface));
  color: var(--preview-fg, var(--m-color-on-surface));
  border: 1px solid var(--preview-border, var(--m-color-outline-variant));
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: background-color 180ms var(--m-ease-decelerate), border-color 180ms var(--m-ease-decelerate);
}
.miuix-theme-stage-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.miuix-theme-stage-app {
  font-size: 14px;
  font-weight: 700;
  color: var(--preview-fg, var(--m-color-on-surface));
}
.miuix-theme-stage-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  line-height: 1.25;
  font-weight: 500;
  background: var(--preview-secondary, var(--m-color-surface-container-high));
  color: var(--preview-secondary-fg, var(--m-color-on-surface));
  white-space: nowrap;
}
.miuix-theme-stage-card {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 12px;
  border-radius: var(--preview-radius, var(--m-radius-md));
  background: var(--preview-card, var(--m-color-surface-container));
  color: var(--preview-card-fg, var(--m-color-on-surface));
  border: 1px solid var(--preview-border, var(--m-color-divider-line));
}
.miuix-theme-stage-card-title {
  font-size: 15px;
  line-height: 1.35;
  font-weight: 600;
}
.miuix-theme-stage-card-desc {
  font-size: 12px;
  line-height: 1.35;
  color: var(--preview-muted-fg, var(--m-color-on-surface-variant));
}
.miuix-theme-stage-btn {
  align-self: flex-start;
  margin-top: 8px;
  border: 0;
  padding: 6px 12px;
  border-radius: calc(var(--preview-radius, 14px) * 0.72);
  background: var(--preview-primary, var(--m-color-primary));
  color: var(--preview-primary-fg, var(--m-color-on-primary));
  font-size: 13px;
  line-height: 1.3;
  font-weight: 500;
  white-space: nowrap;
}
.miuix-theme-swatch-custom {
  background: conic-gradient(from 0deg, #ff5f6d, #ffc371, #36d1dc, #5b86e5, #a855f7, #ff5f6d);
}
.miuix-theme-swatch-custom svg,
.miuix-theme-swatch-default svg {
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));
}
.miuix-theme-swatch-default {
  background: linear-gradient(135deg, #18181b 50%, #71717a 50%);
}
.miuix-theme-confirm-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 2px 16px 14px;
}
.miuix-theme-confirm-btn {
  flex: 1 1 160px;
  min-height: 40px;
  border: 0;
  border-radius: var(--m-radius-md);
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  background-color: var(--miuix-confirm-bg, var(--m-color-primary));
  color: var(--miuix-confirm-fg, var(--m-color-on-primary));
  transition: opacity 160ms var(--m-ease-decelerate), transform 120ms var(--m-ease-accelerate);
}
.miuix-theme-confirm-btn:disabled {
  background-color: var(--m-color-surface-container-highest);
  color: color-mix(in srgb, var(--m-color-on-surface) 56%, var(--m-color-surface-container-highest));
  cursor: default;
}
.miuix-theme-confirm-btn:not(:disabled):active {
  transform: scale(0.98);
}
${MIUIX_CONTROLS_CSS}
@media (min-width: 768px) {
  .miuix-desktop-only {
    display: inline-flex !important;
  }
  .miuix-topbar-tabs {
    display: flex;
  }
  .miuix-topbar {
    left: var(--miuix-sidebar-width);
    right: 0;
    transition: left 240ms var(--m-ease-decelerate), background-color 220ms var(--m-ease-decelerate);
  }
  .miuix-shell-root[data-sidebar-style="floating"] .miuix-topbar {
    left: calc(var(--miuix-sidebar-width) + 12px);
  }
  .miuix-shell-root[data-sidebar="rail"] .miuix-topbar {
    left: 76px;
  }
  .miuix-shell-root[data-sidebar="rail"][data-sidebar-style="floating"] .miuix-topbar {
    left: 88px;
  }
  .miuix-topbar-large {
    display: none;
  }
}

@media (max-width: 767px) {
  .miuix-topbar-actions .miuix-icon-button[data-pull-gesture="true"] {
    display: none;
  }
}

html[data-orahako-shell="miuix"] .miuix-shell-root[data-hide-chrome="true"] .miuix-main {
  padding: var(--miuix-safe-top) 0 var(--miuix-safe-bottom);
}
.miuix-shell-root[data-blur="false"] .miuix-topbar,
.miuix-shell-root[data-blur="false"] .miuix-sidebar,
.miuix-shell-root[data-blur="false"] .miuix-mobile-nav,
.miuix-shell-root[data-blur="false"] .miuix-background-overlay {
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}
.miuix-shell-root[data-scrolling="true"] .miuix-topbar,
.miuix-shell-root[data-scrolling="true"] .miuix-sidebar,
.miuix-shell-root[data-scrolling="true"] .miuix-mobile-nav {
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}
.miuix-shell-root[data-press-feedback="none"] .miuix-icon-button:active,
.miuix-shell-root[data-press-feedback="none"] .miuix-mobile-tab:active {
  transform: none;
}

@media (prefers-reduced-motion: reduce) {
  .miuix-topbar,
  .miuix-topbar-title,
  .miuix-topbar-large,
  .miuix-main,
  .miuix-page-outlet,
  .miuix-sidebar,
  .miuix-mobile-tab,
  .miuix-slider-dot {
    animation: none !important;
    transition: none !important;
  }
}
`
