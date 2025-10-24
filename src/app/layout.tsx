import type { Metadata } from 'next';
import './globals.css';
import QuickExit from '@/components/QuickExit';
import EmailLinkAuthHandler from '@/components/EmailLinkAuthHandler';

export const metadata: Metadata = {
  title: 'SafeSpeak - Anonymous Reporting',
  description: 'Anonymous reporting platform with encrypted evidence storage',
  manifest: '/manifest.json',
  themeColor: '#4f46e5',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <QuickExit />
        <EmailLinkAuthHandler />
        {children}
      </body>
    </html>
  );
}
