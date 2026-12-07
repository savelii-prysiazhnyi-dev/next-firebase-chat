import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Next Firebase Chat — Real-Time Messaging",
  description: "Real-time text, image, and emoji messaging powered by Next.js and Firebase.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="selection:bg-obsidian selection:text-white">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "#0d0f10",
              color: "#ffffff",
              borderRadius: "9999px",
              fontSize: "13px",
              padding: "10px 16px",
            },
          }}
        />
      </body>
    </html>
  );
}
