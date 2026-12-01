import type { Config } from "tailwindcss";

/**
 * Tema flat terang ala POS modern: permukaan putih, garis tipis, tombol utama tinta hitam,
 * aksen oranye hanya untuk aksi uang & status aktif.
 * Nama token lama (neu, grad-brand, text-grad) dipertahankan supaya semua halaman ikut berubah;
 * nilainya sekarang flat, tanpa bayangan timbul.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#e7e5e1",
          900: "#efeeea",
          800: "#ffffff", // permukaan kartu
          700: "#fafaf8",
          600: "#f4f3f0",
          500: "#e7e5e1",
        },
        fg: "#18181b",
        muted: "#6e6b66",
        line: "#ebe9e5",
        // Aksen oranye (dulu skala abu); brand-700 dipakai untuk teks aktif
        brand: {
          50: "#fff6ed",
          100: "#ffead4",
          200: "#fed1a8",
          300: "#fdb070",
          400: "#fb8a3c",
          500: "#f26b1d",
          600: "#e05212",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "ui-sans-serif", "system-ui", "Segoe UI", "Roboto", "Arial", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        "2xl": "0.875rem",
        "3xl": "1.125rem",
      },
      boxShadow: {
        // Flat: garis 1px menggantikan bayangan timbul neumorphism
        neu: "0 0 0 1px #ebe9e5",
        "neu-sm": "0 0 0 1px #e4e2dd",
        "neu-in": "inset 0 0 0 1px #e4e2dd",
        "neu-in-sm": "inset 0 0 0 1px #e4e2dd",
        glow: "0 1px 0 rgba(255,255,255,.08) inset",
        card: "0 0 0 1px #ebe9e5",
        naik: "0 24px 48px -16px rgba(24,24,27,.25), 0 0 0 1px rgba(24,24,27,.06)",
      },
      backgroundImage: {
        "grad-brand": "linear-gradient(#18181b, #18181b)",
        "grad-soft": "linear-gradient(#ffffff, #ffffff)",
        "grad-text": "linear-gradient(#18181b, #18181b)",
      },
    },
  },
  plugins: [],
};

export default config;
