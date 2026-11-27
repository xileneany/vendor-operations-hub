import type { Vendor, VendorStatus } from "@/data/vendors";
import type { Client, Contract, Dependency, Deployment, Onboarding, OperationsData, Relationship, Task, VendorRequest } from "@/data/operations";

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
  documentation_status: Vendor["docsStatus"];
  documentation_verified_at: string | null;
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
    docsStatus: row.documentation_status ?? (row.docs_url ? "Public documentation available" : "Not yet researched"),
    docsVerifiedAt: row.documentation_verified_at ?? undefined,
    api: row.api_status,
    market: row.market,
    contact: row.contact ?? undefined,
    source: `Official company site: ${row.source_url}`,
    verified: row.last_verified,
    // Values in these columns may have been changed through the earlier public demo.
    // Treat statuses as local-only demo controls until authenticated writes exist.
    status: "Not evaluated",
    operationalStatus: "Unknown",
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

async function readTable<T>(table:string, query="select=*"):Promise<T[]> {
  if (!supabaseUrl || !publishableKey) throw new Error("Supabase is not configured.");
  const response=await fetch(`${supabaseUrl}/rest/v1/${table}?${query}`,{headers:getHeaders(),cache:"no-store"});
  if(!response.ok) throw new Error(`Supabase returned ${response.status} while loading ${table}.`);
  return await response.json() as T[];
}

type ClientRow={id:string;name:string;segment:string;owner:string};
type DeploymentRow={id:string;client_id:string;name:string;owner:string;target_date:string;status:Deployment["status"];next_action:string;next_action_owner:string;next_action_due:string};
type DependencyRow={id:string;deployment_id:string;vendor_id:string;product:string;contract_readiness:Dependency["contract"];documentation_readiness:Dependency["documentation"];credentials_readiness:Dependency["credentials"];technical_readiness:Dependency["technical"];blocker:string;dependency_order:number};
type TaskRow={id:string;title:string;vendor_id:string;client_id:string;deployment_id:string;owner:string;priority:Task["priority"];due_date:string;status:Task["status"];next_action:string;notes:string;category:string};
type RequestRow={id:string;vendor_id:string;client_id:string|null;deployment_id:string|null;category:string;title:string;priority:VendorRequest["priority"];status:VendorRequest["status"];owner:string;due_date:string;next_follow_up:string|null;resolution_notes:string};
type ContractRow={id:string;vendor_id:string;product:string;status:Contract["status"];renewal_date:string;coverage:string;commitment:string};
type OnboardingRow={vendor_id:string;stage:Onboarding["stage"];updated_at:string;next_action:string;owner:string;stage_history:{stage:Onboarding["stage"];changedAt:string}[]};
type RelationshipRow={id:string;client_id:string;vendor_id:string;product:string;version:string;configuration:string;contract_id:string;integration_status:Relationship["integration"];operational_status:Relationship["operational"];activation_date:string};

export async function fetchOperations():Promise<OperationsData>{
  const [clients,deployments,dependencies,tasks,vendorRequests,contracts,onboarding,relationships]=await Promise.all([
    readTable<ClientRow>("clients","select=*&order=name.asc"),
    readTable<DeploymentRow>("deployments","select=*&order=target_date.asc"),
    readTable<DependencyRow>("deployment_vendors","select=*&order=dependency_order.asc"),
    readTable<TaskRow>("ops_tasks","select=*&order=due_date.asc"),
    readTable<RequestRow>("vendor_requests","select=*&order=due_date.asc"),
    readTable<ContractRow>("vendor_contracts","select=*&order=renewal_date.asc"),
    readTable<OnboardingRow>("vendor_onboarding","select=*&order=updated_at.desc"),
    readTable<RelationshipRow>("client_vendor_products","select=*&order=client_id.asc"),
  ]);
  return {
    clients:clients as Client[],
    deployments:deployments.map(r=>({id:r.id,clientId:r.client_id,name:r.name,owner:r.owner,targetDate:r.target_date,status:r.status,nextAction:r.next_action,nextActionOwner:r.next_action_owner,nextActionDue:r.next_action_due})),
    dependencies:dependencies.map(r=>({id:r.id,deploymentId:r.deployment_id,vendorId:r.vendor_id,product:r.product,contract:r.contract_readiness,documentation:r.documentation_readiness,credentials:r.credentials_readiness,technical:r.technical_readiness,blocker:r.blocker,order:r.dependency_order})),
    tasks:tasks.map(r=>({id:r.id,title:r.title,vendorId:r.vendor_id,clientId:r.client_id,deploymentId:r.deployment_id,owner:r.owner,priority:r.priority,dueDate:r.due_date,status:r.status,nextAction:r.next_action,notes:r.notes,category:r.category})),
    vendorRequests:vendorRequests.map(r=>({id:r.id,vendorId:r.vendor_id,clientId:r.client_id??"",deploymentId:r.deployment_id??"",category:r.category,title:r.title,priority:r.priority,status:r.status,owner:r.owner,dueDate:r.due_date,nextFollowUp:r.next_follow_up??"",resolutionNotes:r.resolution_notes})),
    contracts:contracts.map(r=>({id:r.id,vendorId:r.vendor_id,product:r.product,status:r.status,renewalDate:r.renewal_date,coverage:r.coverage,commitment:r.commitment})),
    onboarding:onboarding.map(r=>({vendorId:r.vendor_id,stage:r.stage,updatedAt:r.updated_at,nextAction:r.next_action,owner:r.owner,stageHistory:r.stage_history??[]})),
    relationships:relationships.map(r=>({id:r.id,clientId:r.client_id,vendorId:r.vendor_id,product:r.product,version:r.version,configuration:r.configuration,contractId:r.contract_id,integration:r.integration_status,operational:r.operational_status,activationDate:r.activation_date})),
  };
}
