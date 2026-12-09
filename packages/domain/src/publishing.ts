export type PublishingSlotKey = "morning" | "evening";

export type PublishingQueueState =
  | "scheduled"
  | "claimed"
  | "rendering"
  | "ready"
  | "publishing"
  | "published"
  | "retry_wait"
  | "reconcile_required"
  | "failed"
  | "skipped"
  | "cancelled";

export const PUBLISHING_SLOTS: Record<
  PublishingSlotKey,
  {
    slotKey: PublishingSlotKey;
    label: string;
    targetTimeWib: string;
    graceWindowWib: string;
    targetHourWib: number;
  }
> = {
  morning: {
    slotKey: "morning",
    label: "Slot Pagi (07:00 WIB)",
    targetTimeWib: "07:00 WIB",
    graceWindowWib: "06:40 – 07:45 WIB",
    targetHourWib: 7,
  },
  evening: {
    slotKey: "evening",
    label: "Slot Sore (17:00 WIB)",
    targetTimeWib: "17:00 WIB",
    graceWindowWib: "16:40 – 17:45 WIB",
    targetHourWib: 17,
  },
};

const ALLOWED_TRANSITIONS: Record<PublishingQueueState, ReadonlySet<PublishingQueueState>> = {
  scheduled: new Set(["claimed", "ready", "skipped", "cancelled"]),
  claimed: new Set(["rendering", "ready", "skipped", "failed", "cancelled"]),
  rendering: new Set(["ready", "failed", "retry_wait", "cancelled"]),
  ready: new Set(["publishing", "skipped", "cancelled"]),
  publishing: new Set(["published", "retry_wait", "reconcile_required", "failed"]),
  retry_wait: new Set(["claimed", "ready", "publishing", "failed", "cancelled"]),
  // Ambiguous provider state MUST be reconciled manually — never blindly re-published
  reconcile_required: new Set(["published", "failed", "cancelled"]),
  published: new Set([]),
  failed: new Set(["scheduled", "cancelled"]),
  skipped: new Set([]),
  cancelled: new Set(["scheduled"]),
};

export function canTransitionPublishingState(
  from: PublishingQueueState,
  to: PublishingQueueState
): boolean {
  return ALLOWED_TRANSITIONS[from]?.has(to) ?? false;
}

export function buildSlotIdempotencyKey(params: {
  accountKey?: string;
  localDate: string;
  slotKey: PublishingSlotKey;
}): string {
  const account = (params.accountKey || "primary").trim().toLowerCase();
  return `ig:${account}:${params.localDate}:${params.slotKey}`;
}

export function getWibDateAndMinutes(nowUtcIso: string = new Date().toISOString()): {
  localDate: string;
  minutesSinceMidnight: number;
  formattedTimeWib: string;
} {
  const utcMs = Date.parse(nowUtcIso);
  const wibMs = utcMs + 7 * 60 * 60 * 1000;
  const wibDate = new Date(wibMs);
  const year = wibDate.getUTCFullYear();
  const month = String(wibDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(wibDate.getUTCDate()).padStart(2, "0");
  const hours = wibDate.getUTCHours();
  const mins = wibDate.getUTCMinutes();
  return {
    localDate: `${year}-${month}-${day}`,
    minutesSinceMidnight: hours * 60 + mins,
    formattedTimeWib: `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")} WIB`,
  };
}

export interface UpcomingSlot {
  localDate: string;
  slotKey: PublishingSlotKey;
  label: string;
  targetTimeWib: string;
  graceWindowWib: string;
  plannedAtIso: string;
  idempotencyKey: string;
}

export function buildUpcomingSlots(params: {
  nowUtcIso?: string;
  days?: number;
  accountKey?: string;
} = {}): UpcomingSlot[] {
  const days = Math.max(1, Math.min(7, params.days ?? 3));
  const { localDate } = getWibDateAndMinutes(params.nowUtcIso);
  const baseMidnightUtc = Date.parse(`${localDate}T00:00:00+07:00`);
  const slots: UpcomingSlot[] = [];

  for (let d = 0; d < days; d++) {
    const dayMs = baseMidnightUtc + d * 24 * 60 * 60 * 1000;
    const { localDate: dateStr } = getWibDateAndMinutes(new Date(dayMs + 60_000).toISOString());

    for (const slotKey of ["morning", "evening"] as const) {
      const meta = PUBLISHING_SLOTS[slotKey];
      const plannedAtIso = new Date(
        `${dateStr}T${String(meta.targetHourWib).padStart(2, "0")}:00:00+07:00`
      ).toISOString();
      slots.push({
        localDate: dateStr,
        slotKey,
        label: meta.label,
        targetTimeWib: meta.targetTimeWib,
        graceWindowWib: meta.graceWindowWib,
        plannedAtIso,
        idempotencyKey: buildSlotIdempotencyKey({
          accountKey: params.accountKey,
          localDate: dateStr,
          slotKey,
        }),
      });
    }
  }

  return slots;
}

export interface InstagramApiStep {
  order: number;
  method: "POST" | "GET";
  endpoint: string;
  description: string;
  payload?: Record<string, unknown>;
}

export interface InstagramPublishPlan {
  mode: "DRY_RUN";
  mediaType: "IMAGE" | "CAROUSEL";
  graphHost: string;
  slideCount: number;
  captionLength: number;
  steps: InstagramApiStep[];
  warnings: string[];
}

export function buildInstagramPublishPlan(params: {
  accountId?: string;
  caption: string;
  imageUrls: string[];
  graphHost?: string;
}): InstagramPublishPlan {
  const graphHost = params.graphHost || "https://graph.instagram.com/v22.0";
  const accountRef = params.accountId ? params.accountId : "<INSTAGRAM_ACCOUNT_ID>";
  const urls = params.imageUrls.map((u) => u.trim()).filter(Boolean);

  if (urls.length === 0) {
    throw new Error("Tidak ada aset gambar JPEG untuk dipublikasikan (skip slot, jangan fabrikasi).");
  }
  if (urls.length > 10) {
    throw new Error("Instagram Carousel dibatasi maksimal 10 item per posting.");
  }

  const warnings: string[] = [];
  for (const url of urls) {
    if (!url.startsWith("https://")) {
      throw new Error(`URL media harus HTTPS publik: ${url}`);
    }
    if (/\.png(\?|$)/i.test(url)) {
      throw new Error(`Format PNG ditolak oleh Official Instagram API (wajib sRGB JPEG): ${url}`);
    }
    if (!/\.jpe?g(\?|$)/i.test(url)) {
      warnings.push(`Pastikan URL mengembalikan Content-Type image/jpeg: ${url}`);
    }
  }

  const steps: InstagramApiStep[] = [];

  if (urls.length === 1) {
    steps.push(
      {
        order: 1,
        method: "POST",
        endpoint: `${graphHost}/${accountRef}/media`,
        description: "Buat container single image JPEG",
        payload: {
          image_url: urls[0],
          caption: params.caption,
        },
      },
      {
        order: 2,
        method: "GET",
        endpoint: `${graphHost}/<CONTAINER_ID>?fields=status_code,status`,
        description: "Poll status container hingga FINISHED (timeout -> reconcile_required)",
      },
      {
        order: 3,
        method: "POST",
        endpoint: `${graphHost}/${accountRef}/media_publish`,
        description: "Publikasikan container menjadi posting Instagram",
        payload: { creation_id: "<CONTAINER_ID>" },
      }
    );

    return {
      mode: "DRY_RUN",
      mediaType: "IMAGE",
      graphHost,
      slideCount: 1,
      captionLength: params.caption.length,
      steps,
      warnings,
    };
  }

  // Carousel (2–10 items)
  urls.forEach((url, idx) => {
    steps.push({
      order: steps.length + 1,
      method: "POST",
      endpoint: `${graphHost}/${accountRef}/media`,
      description: `Buat child container slide ${idx + 1}/${urls.length}`,
      payload: {
        image_url: url,
        is_carousel_item: true,
      },
    });
  });

  steps.push(
    {
      order: steps.length + 1,
      method: "POST",
      endpoint: `${graphHost}/${accountRef}/media`,
      description: `Buat parent container CAROUSEL (${urls.length} slide)`,
      payload: {
        media_type: "CAROUSEL",
        children: urls.map((_, idx) => `<CHILD_CONTAINER_${idx + 1}>`),
        caption: params.caption,
      },
    },
    {
      order: steps.length + 1,
      method: "GET",
      endpoint: `${graphHost}/<PARENT_CONTAINER_ID>?fields=status_code,status`,
      description: "Poll status parent carousel hingga FINISHED (timeout -> reconcile_required)",
    },
    {
      order: steps.length + 1,
      method: "POST",
      endpoint: `${graphHost}/${accountRef}/media_publish`,
      description: "Publikasikan carousel ke Instagram",
      payload: { creation_id: "<PARENT_CONTAINER_ID>" },
    }
  );

  return {
    mode: "DRY_RUN",
    mediaType: "CAROUSEL",
    graphHost,
    slideCount: urls.length,
    captionLength: params.caption.length,
    steps,
    warnings,
  };
}
