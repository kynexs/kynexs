"use client";

import { useState } from "react";
import Icon from "@/components/common/icon";
import Onboarding from "@/components/sections/onboarding";
import { Button } from "@/components/ui/button";
import { registrationDetails, siteConfig } from "@/lib/config";
import type { ReferralPartner } from "@/types/institute";
import type { RegistrationType } from "@/types/registration";

export default function ReferralRegister({
  partners,
}: {
  partners: ReferralPartner[];
}) {
  const [mode, setMode] = useState<RegistrationType | null>(null);

  return (
    <>
      <div className="space-y-6">
        <div>
          <p className="mb-2 font-heading text-[11px] font-semibold tracking-[0.3em] text-lime uppercase">
            {siteConfig.name}
          </p>
          <h1 className="font-display text-4xl leading-none font-extrabold uppercase sm:text-5xl">
            Partner registration
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
            Register through your gaming zone or institute. Pick Individual or
            Squad, then select your partner on the first step so your signup is
            attributed correctly.
          </p>
        </div>

        {partners.length === 0 ? (
          <p className="rounded-lg border border-white/10 bg-surface-200/60 px-4 py-3 text-sm text-text-muted">
            No gaming zones or institutes are available yet. Ask the organiser
            to add a partner first.
          </p>
        ) : (
          <>
            <dl className="divide-y divide-white/10 border border-white/10 bg-surface-200/60">
              <div className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <dt className="font-heading text-[11px] font-semibold tracking-[0.2em] text-text-muted uppercase">
                  Event
                </dt>
                <dd className="font-heading text-sm font-semibold text-white sm:text-right">
                  {siteConfig.matchDayLabel}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <dt className="font-heading text-[11px] font-semibold tracking-[0.2em] text-text-muted uppercase">
                  Squad fee
                </dt>
                <dd className="font-heading text-sm font-semibold text-lime sm:text-right">
                  Rs {registrationDetails.squadFee.toLocaleString("en-PK")}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <dt className="font-heading text-[11px] font-semibold tracking-[0.2em] text-text-muted uppercase">
                  Individual fee
                </dt>
                <dd className="font-heading text-sm font-semibold text-lime sm:text-right">
                  Rs{" "}
                  {registrationDetails.individualFee.toLocaleString("en-PK")}
                </dd>
              </div>
            </dl>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                className="h-auto min-h-14 flex-1 py-4 font-heading font-semibold tracking-wide uppercase sm:py-3.5"
                onClick={() => setMode("INDIVIDUAL")}
              >
                Individual registration
                <Icon name="arrowRight" className="size-5" />
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-auto min-h-14 flex-1 border-white/20 bg-transparent py-4 font-heading font-semibold tracking-wide text-white uppercase hover:border-lime hover:bg-lime/10 hover:text-lime sm:py-3.5"
                onClick={() => setMode("SQUAD")}
              >
                Squad registration
                <Icon name="arrowRight" className="size-5" />
              </Button>
            </div>
          </>
        )}
      </div>

      {mode && (
        <Onboarding
          key={mode}
          open={!!mode}
          mode={mode}
          partners={partners}
          onClose={() => setMode(null)}
        />
      )}
    </>
  );
}
