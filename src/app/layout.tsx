import type { Metadata } from "next";
import { Geist, Geist_Mono, Poppins, Nunito, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { ReactQueryProvider } from "@/lib/react-query/provider";
import { LoadingProvider } from "@/contexts/LoadingContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import GlobalLoading from "@/components/ui/GlobalLoading";

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Duelicious",
  description:
    "Discover and share epic food challenges from around the world.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined' && !window.process) {
                window.process = {
                  env: {
                    NODE_ENV: '${process.env.NODE_ENV || 'development'}'
                  }
                };
              }
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${poppins.variable} ${nunito.variable} ${barlowCondensed.variable} antialiased`}
      >
        <ReactQueryProvider>
          <LanguageProvider>
            <LoadingProvider>
        
              {children}
              <GlobalLoading />
            </LoadingProvider>
          </LanguageProvider>
          <Toaster
            position="top-right"
            reverseOrder={false}
            gutter={12}
            containerClassName="!top-4 !right-4"
            containerStyle={{
              zIndex: 9999,
            }}
            toastOptions={{
              duration: 4000,
              style: {
                background: 'rgba(255, 255, 255, 0.95)',
                color: '#1f2937',
                borderRadius: '12px',
                padding: '16px 20px',
                fontSize: '14px',
                fontWeight: '500',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1), 0 4px 10px rgba(0, 0, 0, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                backdropFilter: 'blur(10px)',
                maxWidth: '400px',
                minWidth: '300px',
              },
              success: {
                duration: 3000,
                style: {
                  background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                  color: '#fff',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                },
                iconTheme: {
                  primary: '#fff',
                  secondary: '#10B981',
                },
              },
              error: {
                duration: 5000,
                style: {
                  background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
                  color: '#fff',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                },
                iconTheme: {
                  primary: '#fff',
                  secondary: '#EF4444',
                },
              },
              loading: {
                duration: Infinity,
                style: {
                  background: 'linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)',
                  color: '#fff',
                  border: '1px solid rgba(59, 130, 246, 0.3)',
                },
              },
            }}
          />
        </ReactQueryProvider>
      </body>
    </html>
  );
}


