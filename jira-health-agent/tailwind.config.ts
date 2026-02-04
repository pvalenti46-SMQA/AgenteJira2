import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "#ffffff", // Pure White
                foreground: "#0f172a", // Slate 900 (Dark text)
                card: "#ffffff",
                "card-foreground": "#0f172a",
                primary: "#dc2626", // Bradesco Red Style or Corporate Red/Blue. Let's go with a strong standard Corporate Blue/Red mix. Using a neutral Blue-Slate for safety. Let's use #0f172a (Slate 900) as primary for text and #2563eb (Blue 600) for actions.
                // Actually, user is from Bradesco (Red). Let's keep it neutral Corporate Blue for actions.
                "primary-action": "#2563eb", // Royal Blue
                secondary: "#f1f5f9", // Slate 100
                "secondary-foreground": "#0f172a",
                muted: "#f8fafc",
                "muted-foreground": "#64748b", // Slate 500
                accent: "#f1f5f9",
                "accent-foreground": "#0f172a",
                destructive: "#ef4444",
                "destructive-foreground": "#ffffff",
                border: "#e2e8f0", // Slate 200
                input: "#e2e8f0",
                ring: "#2563eb",
            },
            fontFamily: {
                sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui'],
            },
            boxShadow: {
                'smooth': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
                'card': '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            }
        },
    },
    plugins: [],
};
export default config;
