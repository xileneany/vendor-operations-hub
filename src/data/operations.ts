export type DeploymentStatus = "Planning" | "In progress" | "At risk" | "Ready for launch" | "Live" | "Paused";
export type Readiness = "Not started" | "In progress" | "Ready" | "Blocked";
export type TaskStatus = "Open" | "In progress" | "Waiting on vendor" | "Completed";
export type Priority = "Low" | "Medium" | "High" | "Critical";
export type OnboardingStage = "Vendor requested" | "Initial assessment" | "NDA requested" | "NDA signed" | "Agreement under review" | "Commercial terms agreed" | "Contract signed" | "API documentation received" | "Credentials received" | "Implementation contact assigned" | "Technical requirements completed" | "Ready for integration" | "Integration completed" | "Operational / Live";

export type Client = { id:string; name:string; segment:string; owner:string };
export type Deployment = { id:string; clientId:string; name:string; owner:string; targetDate:string; status:DeploymentStatus; nextAction:string; nextActionOwner:string; nextActionDue:string };
export type Dependency = { id:string; deploymentId:string; vendorId:string; product:string; contract:Readiness; documentation:Readiness; credentials:Readiness; technical:Readiness; blocker:string; order:number };
export type Task = { id:string; title:string; vendorId:string; clientId:string; deploymentId:string; owner:string; priority:Priority; dueDate:string; status:TaskStatus; nextAction:string; notes:string; category:string };
export type VendorRequest = { id:string; vendorId:string; clientId:string; deploymentId:string; category:string; title:string; priority:Priority; status:"Open"|"In progress"|"Waiting on vendor"|"Resolved"|"Closed"; owner:string; dueDate:string; nextFollowUp:string; resolutionNotes:string };
export type Contract = { id:string; vendorId:string; product:string; status:"Draft"|"Under review"|"Pending signature"|"Signed"|"Renewal due"|"Expired"; renewalDate:string; coverage:string; commitment:string };
export type Onboarding = { vendorId:string; stage:OnboardingStage; updatedAt:string; nextAction:string; owner:string; stageHistory?:{stage:OnboardingStage;changedAt:string}[] };
export type Relationship = { id:string; clientId:string; vendorId:string; product:string; version:string; configuration:string; contractId:string; integration:Readiness; operational:Readiness; activationDate:string };

export type OperationsData = { clients:Client[]; deployments:Deployment[]; dependencies:Dependency[]; tasks:Task[]; vendorRequests:VendorRequest[]; contracts:Contract[]; onboarding:Onboarding[]; relationships:Relationship[] };

// Fictional client and implementation details for the public portfolio demo.
export const demoOperations: OperationsData = {
  clients:[
    {id:"client-northstar",name:"Northstar Lending",segment:"Consumer lending",owner:"Jordan Lee"},
    {id:"client-harbor",name:"Harborline Credit",segment:"Credit union",owner:"Morgan Chen"},
    {id:"client-pioneer",name:"Pioneer Business Finance",segment:"Small business lending",owner:"Taylor Brooks"},
  ],
  deployments:[
    {id:"dep-northstar",clientId:"client-northstar",name:"Digital loan origination",owner:"Jordan Lee",targetDate:"2026-12-18",status:"At risk",nextAction:"Confirm identity API credentials",nextActionOwner:"Casey Rivera",nextActionDue:"2026-12-02"},
    {id:"dep-harbor",clientId:"client-harbor",name:"Member lending modernization",owner:"Morgan Chen",targetDate:"2027-01-22",status:"In progress",nextAction:"Complete document workflow review",nextActionOwner:"Morgan Chen",nextActionDue:"2026-12-08"},
    {id:"dep-pioneer",clientId:"client-pioneer",name:"Business loan payments",owner:"Taylor Brooks",targetDate:"2027-02-12",status:"Planning",nextAction:"Schedule banking API discovery",nextActionOwner:"Taylor Brooks",nextActionDue:"2026-12-12"},
  ],
  dependencies:[
    {id:"dep-v-northstar-socure",deploymentId:"dep-northstar",vendorId:"socure",product:"Socure Verify",contract:"Ready",documentation:"Ready",credentials:"Blocked",technical:"In progress",blocker:"Sandbox credentials have not been recorded in this demo.",order:1},
    {id:"dep-v-northstar-plaid",deploymentId:"dep-northstar",vendorId:"plaid",product:"Auth and Transactions",contract:"In progress",documentation:"Ready",credentials:"In progress",technical:"Not started",blocker:"Contract coverage needs confirmation before technical work.",order:2},
    {id:"dep-v-harbor-blend",deploymentId:"dep-harbor",vendorId:"blend",product:"Blend Platform",contract:"Ready",documentation:"In progress",credentials:"Ready",technical:"In progress",blocker:"Document workflow review remains open.",order:1},
    {id:"dep-v-pioneer-modern-treasury",deploymentId:"dep-pioneer",vendorId:"modern-treasury",product:"Payments and reconciliation",contract:"Not started",documentation:"Ready",credentials:"Not started",technical:"Not started",blocker:"Commercial and implementation discovery is pending.",order:1},
  ],
  tasks:[
    {id:"task-credentials",title:"Confirm sandbox credentials and secure delivery path",vendorId:"socure",clientId:"client-northstar",deploymentId:"dep-northstar",owner:"Casey Rivera",priority:"Critical",dueDate:"2026-12-02",status:"Waiting on vendor",nextAction:"Follow up with vendor implementation contact",notes:"Demo item. No actual credentials are stored here.",category:"API credentials"},
    {id:"task-contract",title:"Confirm contract coverage for account data products",vendorId:"plaid",clientId:"client-northstar",deploymentId:"dep-northstar",owner:"Jordan Lee",priority:"High",dueDate:"2026-12-04",status:"Open",nextAction:"Review product coverage with legal",notes:"Demo item. Commercial terms are not represented as real Fuse agreements.",category:"Contract coverage"},
    {id:"task-docs",title:"Review borrower document workflow requirements",vendorId:"blend",clientId:"client-harbor",deploymentId:"dep-harbor",owner:"Morgan Chen",priority:"Medium",dueDate:"2026-12-08",status:"In progress",nextAction:"Record required document types",notes:"Demo item.",category:"Documentation"},
    {id:"task-discovery",title:"Schedule payments implementation discovery",vendorId:"modern-treasury",clientId:"client-pioneer",deploymentId:"dep-pioneer",owner:"Taylor Brooks",priority:"Medium",dueDate:"2026-12-12",status:"Open",nextAction:"Coordinate availability",notes:"Demo item.",category:"Technical clarification"},
  ],
  vendorRequests:[
    {id:"request-socure-credentials",vendorId:"socure",clientId:"client-northstar",deploymentId:"dep-northstar",category:"API credentials",title:"Confirm sandbox credential delivery",priority:"Critical",status:"Waiting on vendor",owner:"Casey Rivera",dueDate:"2026-12-02",nextFollowUp:"2026-12-02",resolutionNotes:"Demo request; no actual keys or secrets are recorded."},
    {id:"request-plaid-contract",vendorId:"plaid",clientId:"client-northstar",deploymentId:"dep-northstar",category:"Contract amendment",title:"Clarify product coverage for account data",priority:"High",status:"In progress",owner:"Jordan Lee",dueDate:"2026-12-04",nextFollowUp:"2026-12-03",resolutionNotes:"Demo request; commercial terms are not represented as real."},
  ],
  contracts:[
    {id:"contract-socure-demo",vendorId:"socure",product:"Socure Verify",status:"Signed",renewalDate:"2027-08-31",coverage:"Northstar Lending · Identity verification",commitment:"Not disclosed"},
    {id:"contract-plaid-demo",vendorId:"plaid",product:"Auth and Transactions",status:"Under review",renewalDate:"2027-12-31",coverage:"Northstar Lending · Account connectivity",commitment:"Not disclosed"},
    {id:"contract-blend-demo",vendorId:"blend",product:"Blend Platform",status:"Signed",renewalDate:"2027-01-15",coverage:"Harborline Credit · Lending workflow",commitment:"Not disclosed"},
    {id:"contract-modern-treasury-demo",vendorId:"modern-treasury",product:"Payments and reconciliation",status:"Draft",renewalDate:"2027-12-31",coverage:"Pioneer Business Finance · Payments",commitment:"Not disclosed"},
  ],
  onboarding:[
    {vendorId:"socure",stage:"Credentials received",updatedAt:"2026-11-27",nextAction:"Validate the sandbox access handoff",owner:"Casey Rivera",stageHistory:[]},
    {vendorId:"plaid",stage:"Agreement under review",updatedAt:"2026-11-27",nextAction:"Confirm product coverage in agreement",owner:"Jordan Lee",stageHistory:[]},
    {vendorId:"blend",stage:"API documentation received",updatedAt:"2026-11-27",nextAction:"Complete document workflow review",owner:"Morgan Chen",stageHistory:[]},
    {vendorId:"modern-treasury",stage:"Initial assessment",updatedAt:"2026-11-27",nextAction:"Hold technical discovery",owner:"Taylor Brooks",stageHistory:[]},
  ],
  relationships:[
    {id:"rel-northstar-socure",clientId:"client-northstar",vendorId:"socure",product:"Socure Verify",version:"Not recorded",configuration:"Identity verification workflow · demo only",contractId:"contract-socure-demo",integration:"In progress",operational:"In progress",activationDate:"Not activated"},
    {id:"rel-northstar-plaid",clientId:"client-northstar",vendorId:"plaid",product:"Auth and Transactions",version:"Not recorded",configuration:"Account connectivity · demo only",contractId:"contract-plaid-demo",integration:"Not started",operational:"Not started",activationDate:"Not activated"},
    {id:"rel-harbor-blend",clientId:"client-harbor",vendorId:"blend",product:"Blend Platform",version:"Not recorded",configuration:"Loan origination · demo only",contractId:"contract-blend-demo",integration:"In progress",operational:"In progress",activationDate:"Not activated"},
    {id:"rel-pioneer-modern",clientId:"client-pioneer",vendorId:"modern-treasury",product:"Payments and reconciliation",version:"Not recorded",configuration:"Payment operations · demo only",contractId:"contract-modern-treasury-demo",integration:"Not started",operational:"Not started",activationDate:"Not activated"},
  ],
};

export const onboardingStages: OnboardingStage[] = ["Vendor requested","Initial assessment","NDA requested","NDA signed","Agreement under review","Commercial terms agreed","Contract signed","API documentation received","Credentials received","Implementation contact assigned","Technical requirements completed","Ready for integration","Integration completed","Operational / Live"];
export const readinessOptions: Readiness[] = ["Not started","In progress","Ready","Blocked"];
