import type { Metadata } from "next";
import "../../../theme/theme.css";

export const metadata: Metadata = {
  title: "AI Accountant",
  description: "Financial operations workspace",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
