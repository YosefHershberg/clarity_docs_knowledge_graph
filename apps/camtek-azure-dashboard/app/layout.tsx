import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Camtek Azure", description: "Local, read-only view of the Falcon project" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
