import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { NavBar } from "@/components/layout/NavBar";

export const metadata: Metadata = {
  title: "Toad Buster | Fight the Invasion",
  description:
    "Track your cane toad busting efforts, connect with other busters, and help protect Australia's ecosystem.",
  icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🐸</text></svg>" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <NavBar />
            <main className="flex-1 container mx-auto px-4 py-6 max-w-5xl">
              {children}
            </main>
            <footer className="border-t border-gray-800 py-4 text-center text-gray-600 text-sm">
              🐸 Toad Buster — Helping protect our ecosystems, one toad at a time.
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
