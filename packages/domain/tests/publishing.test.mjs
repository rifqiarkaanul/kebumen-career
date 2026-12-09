import test from "node:test";
import assert from "node:assert/strict";
import {
  buildInstagramPublishPlan,
  buildSlotIdempotencyKey,
  buildUpcomingSlots,
  canTransitionPublishingState,
  getWibDateAndMinutes,
} from "../dist/index.js";

test("publishing: state machine enforces safe transitions and blocks blind retry from reconcile_required", () => {
  assert.equal(canTransitionPublishingState("scheduled", "claimed"), true);
  assert.equal(canTransitionPublishingState("publishing", "reconcile_required"), true);
  assert.equal(canTransitionPublishingState("reconcile_required", "publishing"), false);
  assert.equal(canTransitionPublishingState("reconcile_required", "published"), true);
  assert.equal(canTransitionPublishingState("reconcile_required", "failed"), true);
  assert.equal(canTransitionPublishingState("published", "publishing"), false);
});

test("publishing: WIB date/minutes and 2-slot/day upcoming schedule are deterministic", () => {
  // 2026-12-09T00:00:00Z == 2026-12-09 07:00 WIB (420 minutes)
  const wib = getWibDateAndMinutes("2026-12-09T00:00:00Z");
  assert.equal(wib.localDate, "2026-12-09");
  assert.equal(wib.minutesSinceMidnight, 420);
  assert.equal(wib.formattedTimeWib, "07:00 WIB");

  const slots = buildUpcomingSlots({ nowUtcIso: "2026-12-09T00:00:00Z", days: 2 });
  assert.equal(slots.length, 4);
  assert.equal(slots[0].idempotencyKey, buildSlotIdempotencyKey({ localDate: "2026-12-09", slotKey: "morning" }));
  assert.equal(slots[1].slotKey, "evening");
  assert.equal(slots[2].localDate, "2026-12-10");
});

test("publishing: Instagram API dry-run plan enforces JPEG-only HTTPS and <=10 carousel cap", () => {
  const single = buildInstagramPublishPlan({
    caption: "Loker Kebumen",
    imageUrls: ["https://example.supabase.co/storage/v1/object/public/posters/a.jpg"],
  });
  assert.equal(single.mode, "DRY_RUN");
  assert.equal(single.mediaType, "IMAGE");
  assert.equal(single.steps.length, 3);

  const carousel = buildInstagramPublishPlan({
    caption: "3 Loker Kebumen",
    imageUrls: [
      "https://example.supabase.co/posters/1.jpg",
      "https://example.supabase.co/posters/2.jpg",
      "https://example.supabase.co/posters/3.jpg",
    ],
  });
  assert.equal(carousel.mediaType, "CAROUSEL");
  assert.equal(carousel.steps.length, 6); // 3 children + 1 parent + 1 poll + 1 publish

  // Reject PNG per Meta Instagram API constraint
  assert.throws(
    () =>
      buildInstagramPublishPlan({
        caption: "Invalid PNG",
        imageUrls: ["https://example.supabase.co/posters/bad.png"],
      }),
    /PNG/
  );

  // Reject >10 slides
  assert.throws(
    () =>
      buildInstagramPublishPlan({
        caption: "Too many",
        imageUrls: Array.from({ length: 11 }, (_, i) => `https://example.supabase.co/posters/${i}.jpg`),
      }),
    /maksimal 10/
  );
});
