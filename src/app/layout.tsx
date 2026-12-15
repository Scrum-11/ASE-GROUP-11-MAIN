import type { Metadata } from "next";
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import { Suspense } from "react";
import Footer from "@/components/footer";
import Sidebar from "@/components/sidebar";
import RefreshRedirect from "@/components/RefreshRedirect";
<html lang="en" data-bs-theme="dark"></html>

export const metadata: Metadata = {
  title: "Engage Track 2.0",
  description: "Engage Track 2.0 Website",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <RefreshRedirect/>
        <div className="d-flex">
          <Suspense fallback={null}>
            <Sidebar />
          </Suspense>
          <div className="flex-grow-1">{children}</div>
        </div>
        <Footer />
      </body>
    </html>
  );
} 