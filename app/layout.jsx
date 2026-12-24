import "./globals.css";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { config } from "@fortawesome/fontawesome-svg-core";
import { Navbar, Footer } from "@/components/chrome";
import { EcoAI } from "@/components/ecoai";
import { ToastProvider } from "@/components/ui";
import { Preloader, CustomCursor } from "@/components/motion";
config.autoAddCss = false;

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3210"),
  title: { default: "CleanKarachi — Clean & Cool | Cleaner Streets. Cooler Communities.", template: "%s | CleanKarachi" },
  description: "One connected platform empowering Karachi communities to report waste, improve recycling, support greener neighborhoods, and build a healthier, cooler city.",
  keywords: ["Karachi", "waste management", "recycling", "cleanup", "air quality", "urban cooling", "tree plantation"],
  openGraph: { title: "CleanKarachi — Clean & Cool", description: "Cleaner Streets. Cooler Communities.", type: "website", locale: "en_PK" },
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
};
export const viewport = { themeColor: "#050505", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <Preloader />
          <CustomCursor />
          <Navbar />
          <main className="min-h-screen pt-[72px]">{children}</main>
          <Footer />
          <EcoAI />
        </ToastProvider>
        <script dangerouslySetInnerHTML={{ __html: `if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))}` }} />
      </body>
    </html>
  );
}
