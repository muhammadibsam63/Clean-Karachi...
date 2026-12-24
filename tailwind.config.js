/** @type {import('tailwindcss').Config} */
// CLEAN KARACHI — ONYX GOLD design system.
// Legacy color names (ink/ink2/card/paper/sub/mute/line) are preserved and
// remapped onto the ONYX GOLD palette so every stream inherits the redesign.
export default {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#050505",
        ink2: "#0A0A0A",
        surface: "#111111",
        elevated: "#191919",
        card: "#111111",
        card2: "#202020",
        gold: "#D6AD55",
        goldbright: "#F4D184",
        goldhover: "#E4BE6B",
        metallic: "#A98239",
        paper: "#F8F8F8",
        sub: "#A1A1A1",
        mute: "#696969",
        line: "rgba(214,173,85,0.14)",
        warn: "#E0A93E",
        danger: "#C0453A",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["'Space Grotesk'", "Manrope", "Inter", "sans-serif"],
        manrope: ["Manrope", "Inter", "sans-serif"],
        grotesk: ["'Space Grotesk'", "Manrope", "sans-serif"],
      },
      borderRadius: {
        none: "0",
        sm: "2px",
        DEFAULT: "3px",
        md: "4px",
        lg: "6px",
        xl: "8px",
        "2xl": "10px",
        "3xl": "12px",
        full: "9999px",
      },
      boxShadow: {
        gold: "0 12px 44px -12px rgba(214,173,85,0.35)",
        card: "0 24px 60px -24px rgba(0,0,0,0.85)",
        glow: "0 0 0 1px rgba(214,173,85,0.14), 0 0 60px -18px rgba(214,173,85,0.28)",
      },
      letterSpacing: { mega: "0.35em" },
      maxWidth: { site: "88rem" },
    },
  },
  plugins: [],
};
