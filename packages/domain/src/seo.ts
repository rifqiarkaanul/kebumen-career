export interface SeoJobInput {
  id: string;
  slug: string;
  title: string;
  companyName: string;
  description: string;
  location: string;
  district?: string | null;
  employmentType?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  currency?: string | null;
  deadlineLocalDate?: string | null;
  publishedAt?: string | null;
  publicationStatus: string;
  freshnessStatus: string;
}

function mapEmploymentType(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const lower = raw.toLowerCase();
  if (lower.includes("full")) return "FULL_TIME";
  if (lower.includes("part")) return "PART_TIME";
  if (lower.includes("kontrak") || lower.includes("contract")) return "CONTRACTOR";
  if (lower.includes("magang") || lower.includes("intern")) return "INTERN";
  if (lower.includes("freelance") || lower.includes("lepas")) return "TEMPORARY";
  return "OTHER";
}

export function normalizeApplyLink(target: string | null | undefined): {
  href: string | null;
  isExternalUrl: boolean;
  label: string;
} {
  const raw = String(target ?? "").trim();
  if (!raw) return { href: null, isExternalUrl: false, label: "Lihat instruksi lamaran" };

  if (/^https:\/\//i.test(raw)) {
    return { href: raw, isExternalUrl: true, label: "Lamar di Kanal Resmi" };
  }
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(raw)) {
    return { href: raw, isExternalUrl: false, label: "Kirim Lamaran via Email" };
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
    return { href: `mailto:${raw}`, isExternalUrl: false, label: "Kirim Lamaran via Email" };
  }
  return { href: null, isExternalUrl: false, label: raw };
}

/**
 * Generates Schema.org JobPosting JSON-LD strictly for active, published jobs.
 * Returns null for unpublished, withdrawn, or expired jobs per PRD SEO contract.
 */
export function buildJobPostingJsonLd(
  job: SeoJobInput,
  options: { baseUrl?: string } = {}
): Record<string, unknown> | null {
  if (job.publicationStatus !== "published" || job.freshnessStatus !== "active") {
    return null;
  }

  const baseUrl = (options.baseUrl || "https://kebumencareer.vercel.app").replace(/\/+$/, "");
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    identifier: {
      "@type": "PropertyValue",
      name: "Kebumen Career",
      value: job.id,
    },
    title: job.title,
    description: job.description,
    datePosted: job.publishedAt || new Date().toISOString(),
    hiringOrganization: {
      "@type": "Organization",
      name: job.companyName,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.district || "Kebumen",
        addressRegion: "Jawa Tengah",
        addressCountry: "ID",
        streetAddress: job.location,
      },
    },
    url: `${baseUrl}/jobs/${encodeURIComponent(job.slug)}`,
  };

  if (job.deadlineLocalDate && /^\d{4}-\d{2}-\d{2}$/.test(job.deadlineLocalDate)) {
    jsonLd.validThrough = `${job.deadlineLocalDate}T23:59:59+07:00`;
  }

  const mappedType = mapEmploymentType(job.employmentType);
  if (mappedType) {
    jsonLd.employmentType = mappedType;
  }

  if (
    (typeof job.salaryMin === "number" && job.salaryMin > 0) ||
    (typeof job.salaryMax === "number" && job.salaryMax > 0)
  ) {
    const value: Record<string, unknown> = {
      "@type": "QuantitativeValue",
      unitText: "MONTH",
    };
    if (typeof job.salaryMin === "number" && job.salaryMin > 0) value.minValue = job.salaryMin;
    if (typeof job.salaryMax === "number" && job.salaryMax > 0) value.maxValue = job.salaryMax;

    jsonLd.baseSalary = {
      "@type": "MonetaryAmount",
      currency: (job.currency || "IDR").toUpperCase(),
      value,
    };
  }

  return jsonLd;
}
