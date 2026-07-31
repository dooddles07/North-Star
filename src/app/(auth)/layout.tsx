/** Auth is a full-bleed split screen - no header, footer or cart chrome. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="flex-1">
      {children}
    </main>
  );
}
