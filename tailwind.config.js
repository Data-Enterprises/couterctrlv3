/** @type {import('tailwindcss').Config} */

const plugin = require("tailwindcss/plugin");
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  safelist: ["bg-blend-darken"],
  theme: {
    roundedOut: {
      sm: "0125rem",
    },
    extend: {
      screens: {
        print: { raw: "print" },
        screen: { raw: "screen" },
        // Public-portal breakpoints, mirroring the design handoff's media
        // queries exactly. Named rather than written as arbitrary variants so
        // the intent survives: `portal_stack` is where the two-column layout
        // collapses, not just "900px".
        portal_wide: { max: "1320px" }, // art narrows, copy widens
        portal_mid: { max: "1080px" }, // art falls behind the copy
        portal_stack: { max: "900px" }, // single column
        portal_narrow: { max: "460px" }, // phone
        // Perspectives strip only. The full label is too wide to sit beside
        // three pills under 1200px, and between 901 and 1000 there is no room
        // for a label at all — the pills go it alone rather than wrapping to a
        // second line and growing the band.
        portal_persp_label: { max: "1200px" },
        portal_persp_squeeze: { raw: "(min-width: 901px) and (max-width: 1000px)" },
        // Height matters as much as width here: the stage is a full-viewport
        // layout with fixed vertical offsets, so a short laptop window clips
        // before a narrow one does.
        // A Performance drill's signal list is 39.5% of a panel that is 52% of
        // the content area, so its rows get about a fifth of the window while
        // their number columns need a fixed 246px. Under 1200px there is no
        // room for three of them beside a readable name -- measured, and it
        // matches where the names were being squeezed to nothing.
        perf_narrow: { max: "1199px" },
        portal_short: { raw: "(max-height: 820px)" },
        portal_shorter: { raw: "(max-height: 700px)" },
      },
      // Public-portal typefaces (see src/fonts.css). The authenticated app
      // deliberately stays on the default system stack — these are opt-in per
      // element via font-display / font-body / font-mono, never a global
      // default, so nothing behind sign-in restyles itself.
      fontFamily: {
        display: ['"Plus Jakarta Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        body: ['"Inter"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        accent: {
          1: "rgb(var(--color-accent1) / <alpha-value>)",
          2: "rgb(var(--color-accent2) / <alpha-value>)",
          3: "rgb(var(--color-accent3) / <alpha-value>)",
          "panel-blue": "rgb(var(--color-accent-panel-blue) / <alpha-value>)",
          "panel-orange":
            "rgb(var(--color-accent-panel-orange) / <alpha-value>)",
          "panel-purple":
            "rgb(var(--color-accent-panel-purple) / <alpha-value>)",
        },
        "custom-white": "rgb(var(--color-custom-white) / <alpha-value>)",
        bkg: "rgb(var(--color-bkg) / <alpha-value>)",
        row_selected: "rgb(var(--color-row-selected) / <alpha-value>)",
        row_selected_border:
          "rgb(var(--color-row-selected-border) / <alpha-value>)",
        filter_active: "rgb(var(--color-filter-active) / <alpha-value>)",
        filter_active_border:
          "rgb(var(--color-filter-active-border) / <alpha-value>)",
        suggested_bg: "rgb(var(--color-suggested-bg) / <alpha-value>)",
        suggested_text: "rgb(var(--color-suggested-text) / <alpha-value>)",
        brand_green: "rgb(var(--color-brand-green) / <alpha-value>)",
        brand_green_dark:
          "rgb(var(--color-brand-green-dark) / <alpha-value>)",
        brand_green_darker:
          "rgb(var(--color-brand-green-darker) / <alpha-value>)",
        brand_green_tint:
          "rgb(var(--color-brand-green-tint) / <alpha-value>)",
        brand_navy: "rgb(var(--color-brand-navy) / <alpha-value>)",
        portal_navy: "rgb(var(--color-portal-navy) / <alpha-value>)",
        portal_navy_hover:
          "rgb(var(--color-portal-navy-hover) / <alpha-value>)",
        brand_navy_hover:
          "rgb(var(--color-brand-navy-hover) / <alpha-value>)",
        brand_slate: "rgb(var(--color-brand-slate) / <alpha-value>)",
        brand_slate_2: "rgb(var(--color-brand-slate-2) / <alpha-value>)",
        compare_b: "rgb(var(--color-compare-b) / <alpha-value>)",
        brand_placeholder:
          "rgb(var(--color-brand-placeholder) / <alpha-value>)",
        brand_line: "rgb(var(--color-brand-line) / <alpha-value>)",
        brand_line_2: "rgb(var(--color-brand-line-2) / <alpha-value>)",
        brand_paper: "rgb(var(--color-brand-paper) / <alpha-value>)",
        line_hair: "rgb(var(--color-line-hair) / <alpha-value>)",
        line_field: "rgb(var(--color-line-field) / <alpha-value>)",
        line_strong: "rgb(var(--color-line-strong) / <alpha-value>)",
        line_faint: "rgb(var(--color-line-faint) / <alpha-value>)",
        fill_soft: "rgb(var(--color-fill-soft) / <alpha-value>)",
        fill_muted: "rgb(var(--color-fill-muted) / <alpha-value>)",
        fill_track: "rgb(var(--color-fill-track) / <alpha-value>)",
        fill_track_strong:
          "rgb(var(--color-fill-track-strong) / <alpha-value>)",
        ungraded: "rgb(var(--color-ungraded) / <alpha-value>)",
        brand_danger: "rgb(var(--color-brand-danger) / <alpha-value>)",
        brand_danger_bg: "rgb(var(--color-brand-danger-bg) / <alpha-value>)",
        brand_danger_line:
          "rgb(var(--color-brand-danger-line) / <alpha-value>)",
        row_stripe: "rgb(var(--color-row-stripe) / <alpha-value>)",
        store_open: "rgb(var(--color-store-open) / <alpha-value>)",
        store_open_tint: "rgb(var(--color-store-open-tint) / <alpha-value>)",
        store_compare: "rgb(var(--color-store-compare) / <alpha-value>)",
        store_compare_tint: "rgb(var(--color-store-compare-tint) / <alpha-value>)",
        volume_text: "rgb(var(--color-volume-text) / <alpha-value>)",
        rate_text: "rgb(var(--color-rate-text) / <alpha-value>)",
        severity_critical_bg:
          "rgb(var(--color-severity-critical-bg) / <alpha-value>)",
        severity_critical_text:
          "rgb(var(--color-severity-critical-text) / <alpha-value>)",
        severity_watch_bg:
          "rgb(var(--color-severity-watch-bg) / <alpha-value>)",
        severity_watch_text:
          "rgb(var(--color-severity-watch-text) / <alpha-value>)",
        severity_healthy_bg:
          "rgb(var(--color-severity-healthy-bg) / <alpha-value>)",
        severity_healthy_text:
          "rgb(var(--color-severity-healthy-text) / <alpha-value>)",
        signal_good: "rgb(var(--color-signal-good) / <alpha-value>)",
        signal_warn: "rgb(var(--color-signal-warn) / <alpha-value>)",
        signal_bad: "rgb(var(--color-signal-bad) / <alpha-value>)",
        delta_positive_bg:
          "rgb(var(--color-delta-positive-bg) / <alpha-value>)",
        delta_positive_text:
          "rgb(var(--color-delta-positive-text) / <alpha-value>)",
        delta_negative_bg:
          "rgb(var(--color-delta-negative-bg) / <alpha-value>)",
        delta_negative_text:
          "rgb(var(--color-delta-negative-text) / <alpha-value>)",
        content: "rgb(var(--color-content) / <alpha-value>)",
        sidebar: "rgb(var(--color-sidebar) / <alpha-value>)",
        warning: "rgb(var(--color-warning) / <alpha-value>)",
        scroll_hover: "rgb(var(--color-scroll-hover) / <alpha-value>)",
        panel_bg: "rgba(var(--color-panel-bg) / <alpha-value>)",
        panel_text: "rgb(var(--color-panel-text) / <alpha-value>)",
        panel_active: "rgb(var(--color-panel-active) / <alpha-value>)",
        card_bg: "rgb(var(--color-card-bg) / <alpha-value>)",
        card_text: "rgb(var(--color-card-text) / <alpha-value>)",
        primary: {
          a0: "rgb(var(--color-primary-a0) / <alpha-value>)",
          a10: "rgb(var(--color-primary-a10) / <alpha-value>)",
          a20: "rgb(var(--color-primary-a20) / <alpha-value>)",
          a30: "rgb(var(--color-primary-a30) / <alpha-value>)",
          a40: "rgb(var(--color-primary-a40) / <alpha-value>)",
          a50: "rgb(var(--color-primary-a50) / <alpha-value>)",
        },
        secondary: {
          a0: "rgb(var(--color-secondary-a0) / <alpha-value>)",
          a10: "rgb(var(--color-secondary-a10) / <alpha-value>)",
          a20: "rgb(var(--color-secondary-a20) / <alpha-value>)",
          a30: "rgb(var(--color-secondary-a30) / <alpha-value>)",
          a40: "rgb(var(--color-secondary-a40) / <alpha-value>)",
          a50: "rgb(var(--color-secondary-a50) / <alpha-value>)",
        },
        surface: {
          a0: "rgb(var(--color-surface-a0) / <alpha-value>)",
          a10: "rgb(var(--color-surface-a10) / <alpha-value>)",
          a20: "rgb(var(--color-surface-a20) / <alpha-value>)",
          a30: "rgb(var(--color-surface-a30) / <alpha-value>)",
          a40: "rgb(var(--color-surface-a40) / <alpha-value>)",
          a50: "rgb(var(--color-surface-a50) / <alpha-value>)",
        },
        button: {
          green: "rgb(var(--color-button-green) / <alpha-value>)",
          greenhover: "rgb(var(--color-button-green-hover) / <alpha-value>)",
          blue: "rgb(var(--color-button-blue) / <alpha-value>)",
          bluehover: "rgb(var(--color-button-blue-hover) / <alpha-value>)",
          red: "rgb(var(--color-button-red) / <alpha-value>)",
          orange: "rgb(var(--color-button-orange) / <alpha-value>)",
          liteblue: "rgb(var(--color-button-liteblue) / <alpha-value>)",
          lime: "rgb(var(--color-button-lime) / <alpha-value>)",
          purple: "rgb(var(--color-button-purple) / <alpha-value>)",
        },
        themeText: "rgb(var(--color-themeText) / <alpha-value>)",
        mixed_surface: {},
      },

      boxShadow: {
        /* Tailwind's own shadows are neutral black, which greys a card
           rather than lifting it. These carry the navy the rest of the
           chrome is built from, so a card reads as sitting on the page
           instead of smudged onto it. */
        card: "0 4px 6px -1px rgb(var(--color-brand-navy) / 0.18), 0 2px 4px -2px rgb(var(--color-brand-navy) / 0.14)",
        "card-sm": "0 1px 3px rgb(var(--color-brand-navy) / 0.14), 0 1px 2px rgb(var(--color-brand-navy) / 0.10)",
        /* A panel laid OVER something, not sitting on the page: it has to
           read as a layer or the grid shows through it as texture. */
        rail: "-12px 0 32px rgb(var(--color-brand-navy) / 0.20), -2px 0 6px rgb(var(--color-brand-navy) / 0.12)",
        /* A toast floats over everything, so it carries a deeper navy shadow. */
        toast: "0 2px 6px rgb(var(--color-brand-navy) / 0.24), 0 14px 36px rgb(var(--color-brand-navy) / 0.38)",
      },
      keyframes: {
        nbDrop: {
          "0%": { opacity: "0", transform: "translateY(-14px)" },
          "100%": { opacity: "1", transform: "none" },
        },
        nbRise: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "none" },
        },
        nbLeave: {
          "0%": { opacity: "1", transform: "none" },
          "100%": { opacity: "0", transform: "translateY(12px)" },
        },
        appear: {
          "0%": {
            opacity: "0",
            display: "none",
          },
          "100%": {
            opacity: "1",
            display: "block",
          },
        },
        dissapear: {
          "0%": {
            opacity: "1",
            display: "block",
          },
          "100%": {
            opacity: "0",
            display: "none",
          },
        },
        slidein: {
          "0%": { transform: "translateX(-100%)", opacity: 0 },
          "90%": { transform: "translateX(5%)" },
          "100%": { transform: "translateX(0)", opacity: 1 },
        },
        slideout: {
          "0%": { transform: "translateX(0)", opacity: 1 },
          "10%": { transform: "translateX(5%)" },
          "100%": { transform: "translateX(-200%)", opacity: 0 },
        },
        windowIn: {
          "0%": {
            opacity: "0",
          },
          "100%": {
            opacity: "1",
          },
        },
        windowOut: {
          "0%": {
            opacity: "1",
          },
          "100%": {
            opacity: "0",
          },
        },
        menuIn: {
          "0%": {
            display: "hidden",
            opacity: "0",
          },
          "100%": {
            display: "block",
            opacity: "1",
          },
        },
        enterLeft: {
          "0%": { transform: "translateX(-30%)", opacity: 0 },
          "100%": { transform: "translateX(0)", opacity: 1 },
        },
        enterRight: {
          "0%": { transform: "translateX(30%)", opacity: 0 },
          "100%": { transform: "translateX(0)", opacity: 1 },
        },
        exitLeft: {
          "0%": { transform: "translateX(0)", opacity: 1 },
          "100%": { transform: "translateX(-30%)", opacity: 0 },
        },
        exitRight: {
          "0%": { transform: "translateX(0)", opacity: 1 },
          "100%": { transform: "translateX(30%)", opacity: 0 },
        },
        enter: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        exit: {
          "0%": { opacity: 1 },
          "80%": { opacity: 0 },
        },
        fillLeft: {
          "0%": { width: "0%", opacity: 0 },
          "100%": { width: "100%", opacity: 1 },
        },
        slideleft: {
          "0%": { transform: "translateX(100%)", opacity: 0 },
          "90%": [{ transform: "translateX(5%)" }],
          "100%": { transform: "translateX(0)", opacity: 1 },
        },
        slideright: {
          "0%": { transform: "translateX(-100%)", opacity: 0 },
          "90%": [{ transform: "translateX(5%)" }],
          "100%": { transform: "translateX(0)", opacity: 1 },
        },
        slidedown: {
          "0%": { transform: "translateY(-8px)", opacity: 0 },
          "100%": { transform: "translateY(0)", opacity: 1 },
        },
        // The exact reverse of slidedown, for a panel retracting into the
        // control it dropped out of. Deliberately not nbLeave: that one exits
        // DOWNWARD, which reads as falling away -- right for something being
        // dismissed, wrong for something folding back where it came from.
        slideup: {
          "0%": { transform: "translateY(0)", opacity: 1 },
          "100%": { transform: "translateY(-8px)", opacity: 0 },
        },
        // A chart's bars growing from the axis, and its lines drawn left to right.
        growX: {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        growY: {
          "0%": { transform: "scaleY(0)" },
          "100%": { transform: "scaleY(1)" },
        },
        wipe: {
          "0%": { clipPath: "inset(-8px 100% -8px -8px)" },
          "100%": { clipPath: "inset(-8px -8px -8px -8px)" },
        },
        // A dev toast slides in from the right on a desktop, up on a phone;
        // its bar runs down as its timer.
        toastIn: {
          "0%": { transform: "translateX(24px)", opacity: "0" },
          "100%": { transform: "none", opacity: "1" },
        },
        toastUp: {
          "0%": { transform: "translateY(16px)", opacity: "0" },
          "100%": { transform: "none", opacity: "1" },
        },
        toastBar: {
          "0%": { transform: "scaleX(1)" },
          "100%": { transform: "scaleX(0)" },
        },
      },

      animation: {
        "nb-drop": "nbDrop 0.34s cubic-bezier(0.2,0.7,0.2,1) both",
        "nb-rise": "nbRise 0.38s cubic-bezier(0.2,0.7,0.2,1) both",
        "nb-leave": "nbLeave 0.26s ease forwards",
        "spin-slower": "spin 35s ease infinite",
        "spin-slow": "spin 25s ease-in-out infinite reverse",
        appear: "appear .3s ease-in-out forwards",
        dissapear: "dissapear .3s ease-in-out forwards",
        dissapearDelay: "dissapear .3s ease-in-out 0.3s forwards",
        slidein: "slidein 0.5s ease-in-out forwards",
        "toast-in": "toastIn 0.25s cubic-bezier(0.2,0.7,0.2,1) both",
        "toast-up": "toastUp 0.25s cubic-bezier(0.2,0.7,0.2,1) both",
        // The duration is the toast's own, set where it is drawn.
        "toast-bar": "toastBar 4s linear forwards",
        slideout: "slideout 0.5s ease-in-out forwards",
        windowIn: "windowIn 0.3s ease-in-out forwards",
        menuIn: "menuIn .5s ease-in-out forwards",
        "enter-left": "enter 0.3s ease-in-out forwards",
        "enter-right": "enter 0.3s ease-in-out forwards",
        "exit-left": "exit 0.1s ease-in-out forwards",
        "exit-right": "exit 0.1s ease-in-out forwards",
        fillLeft: "fillLeft 0.5s ease-in-out forwards",
        slideleft: "slideleft 0.5s ease-in-out forwards",
        slideright: "slideright 0.5s ease-in-out forwards",
        slidedown: "slidedown 0.15s ease-out forwards",
        // Matches slidedown's duration, with the easing mirrored too: out of
        // the ease on the way in, into it on the way out.
        slideup: "slideup 0.15s ease-in forwards",
        "grow-x": "growX 0.6s cubic-bezier(0.2,0.7,0.2,1) both",
        "grow-y": "growY 0.6s cubic-bezier(0.2,0.7,0.2,1) both",
        wipe: "wipe 0.9s cubic-bezier(0.4,0,0.2,1) both",
        // A column's figure, once its column has grown.
        "fade-late": "windowIn 0.3s ease-out 0.4s both",
      },
      textShadow: {
        custom: "1px 1px 4px var(--tw-shadow-color)",
        sm: "0 1px 2px var(--tw-shadow-color)",
        DEFAULT: "0 2px 4px var(--tw-shadow-color)",
        lg: "0 8px 16px var(--tw-shadow-color)",
      },
    },
  },

  plugins: [
    require("@tailwindcss/forms"),
    require("tailwind-rounded-out"),
    plugin(function ({ matchUtilities, theme }) {
      matchUtilities(
        {
          "text-shadow": (value) => ({
            textShadow: value,
          }),
        },
        { values: theme("textShadow") },
      );
    }),
  ],
  safelist: [
    "animate-enter-left",
    "animate-enter-right",
    "animate-exit-left",
    "animate-exit-right",
  ],
};
