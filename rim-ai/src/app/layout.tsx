import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { ClerkProvider } from '@clerk/nextjs';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/components/shared/theme-provider';
import { Providers } from '@/components/shared/providers';
import '@/styles/globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'RIM AI — Enterprise Knowledge Assistant',
  description: 'Connect all your company knowledge sources and search them instantly with AI.',
  keywords: ['AI', 'knowledge management', 'enterprise search', 'RAG', 'document search'],
  authors: [{ name: 'RIM AI' }],
  openGraph: {
    title: 'RIM AI — Enterprise Knowledge Assistant',
    description: 'Your Company Knowledge. Instantly Searchable with AI.',
    type: 'website',
    locale: 'en_US',
  },
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        elements: {
          formButtonPrimary: 'bg-rim-500 hover:bg-rim-600 text-white',
          card: 'bg-card border border-border rounded-2xl shadow-xl',
          headerTitle: 'text-foreground',
          headerSubtitle: 'text-muted-foreground',
          socialButtonsBlockButton: 'border border-input bg-background hover:bg-accent',
          formFieldInput: 'border border-input bg-background rounded-xl',
        },
      }}
    >
      <html lang="en" suppressHydrationWarning>
        <body className={inter.className}>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
            <Providers>
              {children}
              <Toaster richColors position="top-right" />
            </Providers>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
