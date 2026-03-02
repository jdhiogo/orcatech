
import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/toaster";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { BudgetProvider } from "@/context/budget-context";
import { FirebaseClientProvider } from "@/firebase";

export const metadata: Metadata = {
  title: 'OrçaTech - Sistema de Orçamento para Construção Civil',
  description: 'Gestão profissional de orçamentos, materiais e mão de obra.',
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
      </head>
      <body className="font-body antialiased bg-background">
        <FirebaseClientProvider>
          <BudgetProvider>
            <SidebarProvider>
              <div className="flex min-h-screen w-full">
                <AppSidebar />
                <main className="flex-1 overflow-auto p-6 md:p-8 lg:p-10">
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
