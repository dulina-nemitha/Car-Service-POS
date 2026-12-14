"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, MessageSquare, Star } from "lucide-react";
import { cn, timeAgo } from "@/lib/format";
import { Avatar, Badge, Button, EASE, Empty, PageHeader, Segmented, StatStrip, Tile } from "@/components/dash/ui";
import type { DashboardData, ShopActions } from "./types";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={cn("h-3.5 w-3.5", n <= rating ? "fill-brand-soft text-brand-soft" : "text-fill-hi")}
        />
      ))}
    </span>
  );
}

export default function ReviewsView({ data, actions }: { data: DashboardData; actions: ShopActions }) {
  const [tab, setTab] = useState<"private" | "google">("private");
  const [busy, setBusy] = useState<string | null>(null);
  const privateReviews = data.reviews.filter((r) => !r.routedToGoogle);
  const googleReviews = data.reviews.filter((r) => r.routedToGoogle);
  const list = tab === "private" ? privateReviews : googleReviews;

  return (
    <>
      <PageHeader
        title="Reviews"
        subtitle="Happy customers (4–5 stars) are sent to Google. Unhappy ones come here first, so you can put it right privately."
      />

      <div className="mt-7">
        <StatStrip
          items={[
            { label: "Average rating", value: data.stats.avgRating ? `${data.stats.avgRating} ★` : "—" },
            { label: "Sent to Google", value: googleReviews.length },
            { label: "Private feedback", value: privateReviews.length },
            {
              label: "Still open",
              value: data.stats.unresolvedFeedbackCount,
              tone: data.stats.unresolvedFeedbackCount ? "warn" : undefined,
            },
          ]}
        />
      </div>

      <div className="mt-8 flex items-center justify-between gap-3">
        <Segmented
          id="reviews"
          value={tab}
          onChange={setTab}
          options={[
            { value: "private", label: `Private (${privateReviews.length})` },
            { value: "google", label: `Google (${googleReviews.length})` },
          ]}
        />
      </div>

      <Tile className="mt-4">
        {list.length === 0 ? (
          <Empty
            icon={MessageSquare}
            title={tab === "private" ? "No complaints" : "No Google reviews yet"}
            body={
              tab === "private"
                ? "Low ratings land here before they can go public."
                : "Customers who rate 4 or 5 stars are sent to your Google page."
            }
          />
        ) : (
          <AnimatePresence initial={false} mode="popLayout">
            {list.map((r, i) => (
              <motion.div
                key={r.id}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: EASE }}
                className={cn("dx-row items-start", i > 0 && "dx-rule")}
              >
                <Avatar name={r.customer.name} />
                <span className="dx-row-text">
                  <b className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    {r.customer.name}
                    <Stars rating={r.rating} />
                  </b>
                  <span>
                    {r.checkIn.vehicle.plateNumber} · {timeAgo(r.createdAt)}
                  </span>
                  <span className="mt-1.5 !text-[14px] !text-ink/90">
                    {r.comment ? `“${r.comment}”` : <span className="text-faint">No comment left</span>}
                  </span>
                </span>
                {tab === "private" ? (
                  r.resolved ? (
                    <Badge tone="ok" icon={Check}>
                      Resolved
                    </Badge>
                  ) : (
                    <Button
                      size="sm"
                      variant="quiet"
                      icon={Check}
                      loading={busy === r.id}
                      onClick={async () => {
                        setBusy(r.id);
                        await actions.resolveReview(r.id);
                        setBusy(null);
                      }}
                    >
                      Resolve
                    </Button>
                  )
                ) : null}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </Tile>
    </>
  );
}
