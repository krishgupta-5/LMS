import './globals.css';
import AuthProvider from '@/components/layout/AuthProvider';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import ConditionalNavbar from '@/components/layout/ConditionalNavbar';
import { ToastProvider, ToastContainer } from '@/components/ui/Toast';
import { AlertProvider } from '@/components/ui/Alert';
import { Space_Grotesk } from 'next/font/google';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

export const metadata = {
  title: 'Babua LMS',
  description: 'Free, practical tech education',
  icons: {
    icon: [
      { url: '/main-logo.png', type: 'image/png' },
      { url: '/favicon.ico', sizes: '32x32' },
    ],
    apple: '/main-logo.png',
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={spaceGrotesk.variable}>
      <body
        className={`${spaceGrotesk.className} bg-background text-foreground antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <AlertProvider>
              <ToastProvider>
                <ConditionalNavbar />
                <main>{children}</main>
                <ToastContainer />
              </ToastProvider>
            </AlertProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
