import './globals.css';


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen flex flex-col">
        
        <main className="flex-1">{children}</main>
        
        
      </body>
    </html>
  );
}
