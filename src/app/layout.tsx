import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ORBIT | Platform Eksplorasi Jurusan & Skrining Kesehatan Mental",
  description:
    "Ruang kerja Kanban interaktif untuk eksplorasi program studi dan pemantauan kesejahteraan mental mahasiswa baru berbasis Gemini AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
        {children}
      </body>
    </html>
  );
}
