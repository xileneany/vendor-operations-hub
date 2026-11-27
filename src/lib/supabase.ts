import type { Vendor, VendorStatus } from "@/data/vendors";

type VendorRow = {
  id: string;
  name: string;
  website: string;
  categories: string[];
  description: string;
  products: string[];
  lending_use_case: string;
  integrations: string[];
  docs_url: string | null;
  api_status: Vendor["api"];
  market: string;
  contact: string | null;
  source_url: string;
  last_verified: string;
  evaluation_status: VendorStatus;
  operational_status: Vendor["operationalStatus"];
  contract_status: string;
  integration_status: string;
  commercial_relationship_status: string;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

function getHeaders(extra?: HeadersInit): HeadersInit {
  if (!supabaseUrl || !publishableKey) throw new Error("Supabase environment variables are missing.");
  return {
    apikey: publishableKey,
    "Content-Type": "application/json",
    ...extra,
  };
}

function mapVendor(row: VendorRow): Vendor {
  return {
    id: row.id,
    name: row.name,
    website: row.website,
    categories: row.categories,
    description: row.description,
    products: row.products,
    useCase: row.lending_use_case,
    integrations: row.integrations,
    docs: row.docs_url ?? undefined,
    api: row.api_status,
    market: row.market,
    contact: row.contact ?? undefined,
    source: `Official company site: ${row.source_url}`,
    verified: row.last_verified,
    status: row.evaluation_status,
    operationalStatus: row.operational_status,
    contractStatus: row.contract_status,
    integrationStatus: row.integration_status,
    commercialRelationshipStatus: row.commercial_relationship_status,
  };
}

export async function fetchVendors(): Promise<Vendor[]> {
  if (!supabaseUrl || !publishableKey) throw new Error("Supabase is not configured.");
  const response = await fetch(`${supabaseUrl}/rest/v1/vendors?select=*&order=name.asc`, {
    headers: getHeaders(),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Supabase returned ${response.status} while loading vendors.`);
  const rows = await response.json() as VendorRow[];
  return rows.map(mapVendor);
}

export async function updateVendorEvaluationStatus(id: string, status: VendorStatus): Promise<void> {
  if (!supabaseUrl || !publishableKey) throw new Error("Supabase is not configured.");
  const response = await fetch(`${supabaseUrl}/rest/v1/vendors?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: getHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify({ evaluation_status: status }),
  });
  if (!response.ok) throw new Error(`Supabase returned ${response.status} while saving the vendor status.`);
}

export async function updateVendorOperationalStatus(id: string, status: Vendor["operationalStatus"]): Promise<void> {
  if (!supabaseUrl || !publishableKey) throw new Error("Supabase is not configured.");
  const response = await fetch(`${supabaseUrl}/rest/v1/vendors?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: getHeaders({ Prefer: "return=minimal" }),
    body: JSON.stringify({ operational_status: status }),
  });
  if (!response.ok) throw new Error(`Supabase returned ${response.status} while saving the operational status.`);
}
