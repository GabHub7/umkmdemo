import { PageTransition } from "@/components/page-transition";

export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell min-h-dvh bg-paper-soft sm:max-w-[720px] lg:max-w-[1180px] 2xl:max-w-[1360px]">
      <PageTransition>{children}</PageTransition>
    </div>
  );
}
