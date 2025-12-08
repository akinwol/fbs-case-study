import "./globals.css";
import { Inter } from "next/font/google";
import ConditionalNav from "@/components/conditional-nav";
import { Toaster } from "sonner";

export const metadata = {
  metadataBase: new URL("https://postgres-drizzle.vercel.app"),
  title: "FGR Admin Dashboard",
  description:
    "Admin dashboard for managing OFTTC jobs, tax calculations, and email notifications",
};

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        <Toaster position="top-right" richColors />
        <ConditionalNav />
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
          {children}
        </div>
      </body>
    </html>
  );
}
