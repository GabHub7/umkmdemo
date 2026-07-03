import { PageTransition } from "@/components/page-transition";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh sm:flex sm:items-center sm:justify-center sm:bg-brand sm:bg-[radial-gradient(60%_80%_at_15%_10%,rgba(255,255,255,0.10),transparent_45%),radial-gradient(55%_70%_at_90%_90%,rgba(255,255,255,0.08),transparent_45%)] sm:p-6">
      <div className="shell-narrow px-6 pb-10">
        <PageTransition>{children}</PageTransition>
      </div>
    </div>
  );
}
