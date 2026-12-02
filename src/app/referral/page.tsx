import { connection } from "next/server";
import { Suspense } from "react";
import { listReferralPartners } from "@/actions/institute/admin";
import Container from "@/components/layout/container";
import ReferralRegister from "@/components/sections/referral-register";

export const metadata = {
  title: "Partner registration",
  robots: { index: false, follow: false },
};

export default function ReferralPage() {
  return (
    <section className="relative isolate overflow-hidden py-16 lg:py-24">
      <Container>
        <Suspense
          fallback={
            <div className="space-y-4">
              <div className="h-10 w-48 animate-pulse rounded bg-white/10" />
              <div className="h-24 w-full max-w-xl animate-pulse rounded bg-white/10" />
              <div className="h-14 w-full max-w-md animate-pulse rounded bg-white/10" />
            </div>
          }
        >
          <ReferralContent />
        </Suspense>
      </Container>
    </section>
  );
}

async function ReferralContent() {
  await connection();
  const partners = await listReferralPartners();
  return <ReferralRegister partners={partners} />;
}
