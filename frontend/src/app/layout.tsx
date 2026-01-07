import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/contexts/AuthContext';

const inter = Inter({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: 'FolkFusion AI - AI-Powered Folk Music Generation',
  description: 'Create unique folk music by combining voices and melodies using AI. Generate lyrics, melodies, and transform songs with voice cloning technology.',
  keywords: ['folk music', 'AI music', 'voice cloning', 'lyrics generation', 'melody generation'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-body`}>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#333',
                color: '#fff',
              },
              success: {
                iconTheme: {
                  primary: '#6c8857',
                  secondary: '#fff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#e06454',
                  secondary: '#fff',
                },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
