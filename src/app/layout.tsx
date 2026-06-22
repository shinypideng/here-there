import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "🌍 HERE THERE — 全球实时听歌地图",
  description: "看看世界上的人都在听什么歌",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
