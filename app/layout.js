import "./globals.css";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata = {
  title: "2027 · Planner",
  description: "A calm planner for 2027: days, health, goals, money, content and more.",
  appleWebApp: { capable: true, title: "2027", statusBarStyle: "default" },
  icons: { icon: `${base}/icon.svg`, apple: `${base}/icon.svg` },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#f3ecf4",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
