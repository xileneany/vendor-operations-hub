import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./operations.css";

export const metadata: Metadata = {
  title: "Vendor Operations Hub | Fuse",
  description: "Fintech vendor intelligence and operations directory",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
