import './globals.css';
import AuthProvider from '@/components/layout/AuthProvider';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import ConditionalNavbar from '@/components/layout/ConditionalNavbar';
import { ToastProvider, ToastContainer } from '@/components/ui/Toast';
import { AlertProvider } from '@/components/ui/Alert';

export const metadata = {
  title: 'Babua LMS',
  description: 'Free, practical tech education',
  icons: {
    icon: [
      { url: '/main-logo.png', sizes: '32x32', type: 'image/png' },
      { url: '/main-logo.png', sizes: '192x192', type: 'image/png' },
      { url: '/main-logo.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/main-logo.png',
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/main-logo.png" sizes="any" />
        <link rel="icon" href="/main-logo.png" type="image/png" />
        <link rel="shortcut icon" href="/main-logo.png" />
        <link rel="apple-touch-icon" href="/main-logo.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background text-foreground antialiased" suppressHydrationWarning>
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
