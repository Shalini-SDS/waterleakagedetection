/**** @type {import('tailwindcss').Config} */
export default {
	content: ["./index.html", "./src/**/*.{ts,tsx}"],
	theme: {
		extend: {
			colors: {
				bg: "#0b1220",
				panel: "#121a2a",
				neon: {
					blue: "#00d1ff",
					mint: "#2af5ff"
				},
				accent: "#00e0ff"
			},
			boxShadow: {
				neon: "0 0 0 1px rgba(0,209,255,0.2), 0 0 24px rgba(0,209,255,0.25)",
			}
		}
	}
};


