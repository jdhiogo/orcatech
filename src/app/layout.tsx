
import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/toaster";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { BudgetProvider } from "@/context/budget-context";
import { FirebaseClientProvider } from "@/firebase";

export const metadata: Metadata = {
  title: 'OrçaTech - Gestão de Obras',
  description: 'Gestão profissional de orçamentos, materiais e mão de obra.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'OrçaTech',
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: '#1d4ed8',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body className="font-body antialiased bg-background overflow-x-hidden">
        <FirebaseClientProvider>
          <BudgetProvider>
            <SidebarProvider>
              <div className="flex min-h-screen w-full">
                <AppSidebar />
                <main className="flex-1 overflow-x-hidden p-4 md:p-8 lg:p-10 pb-20 md:pb-10">
                  {children}
                </main>
              </div>
              <Toaster />
            </SidebarProvider>
          </BudgetProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
