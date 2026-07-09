import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Гарден-стрит — хроника одной улицы",
  description: "Юмористический веб-симулятор улицы: алкаши Валера и Валентина, база «Вилла Тварина» с хитрожопым Анатолием, ведьма красотка Оля и ферма Швыревых. Скандалы пишет ИИ.",
  keywords: ["Гарден-стрит", "Валера", "Валентина", "Вилла Тварина", "симулятор", "юмор", "ИИ-сценарии"],
  authors: [{ name: "Гарден-стрит" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "Гарден-стрит",
    description: "Хроника одной улицы. Скандалы пишет ИИ.",
    siteName: "Гарден-стрит",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Гарден-стрит",
    description: "Хроника одной улицы. Скандалы пишет ИИ.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
