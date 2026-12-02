import { connection } from "next/server";
import { listReferralPartners } from "@/actions/institute/admin";
import Container from "@/components/layout/container";
import ReferralRegister from "@/components/sections/referral-register";

export const metadata = {
  title: "Partner registration",
  robots: { index: false, follow: false },
};

export default async function ReferralPage() {
  await connection();
  const partners = await listReferralPartners();

  return (
    <section className="relative isolate overflow-hidden py-16 lg:py-24">
      <Container>
        <ReferralRegister partners={partners} />
      </Container>
    </section>
  );
}
