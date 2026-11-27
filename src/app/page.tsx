"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Activity, ArrowDownUp, ArrowUpRight, Building2, Check, ChevronDown, CircleHelp, ExternalLink, FileCheck2, Filter, Layers3, Search, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import { categories, vendors as initialVendors, type Vendor, type VendorStatus } from "@/data/vendors";
import { fetchVendors, updateVendorEvaluationStatus, updateVendorOperationalStatus } from "@/lib/supabase";

const statusOptions: VendorStatus[] = ["Not evaluated", "Evaluated", "Approved", "Onboarding", "Active", "Paused", "Rejected"];
const operationalStatusOptions: Vendor["operationalStatus"][] = ["Unknown", "Not connected", "Ready", "In progress", "Blocked", "Live", "Paused", "Rejected"];
const lastReviewed = "2026-11-26";
const statusClass: Record<VendorStatus,string> = {
  "Not evaluated":"neutral", Evaluated:"blue", Approved:"green", Onboarding:"purple", Active:"green", Paused:"amber", Rejected:"red"
};

export default function Home() {
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("All categories");
  const [apiFilter,setApiFilter] = useState("All API statuses");
  const [vendorStatus,setVendorStatus] = useState("All directory statuses");
  const [sort,setSort] = useState("name");
  const [selected,setSelected] = useState<Vendor|null>(null);
  const [compare,setCompare] = useState<string[]>([]);
  const [compareOpen,setCompareOpen] = useState(false);
  const [directory,setDirectory] = useState<Vendor[]>(initialVendors);
  const [connection,setConnection] = useState<"loading"|"connected"|"error">("loading");

  useEffect(() => {
    let cancelled = false;
    fetchVendors().then(rows => {
      if (!cancelled) { setDirectory(rows); setConnection("connected"); }
    }).catch(() => {
      if (!cancelled) setConnection("error");
    });
    return () => { cancelled = true; };
  }, []);

  const visible = useMemo(() => directory.filter(v => {
    const q = query.toLowerCase().trim();
    const matchesQuery = !q || [v.name,v.description,...v.categories,...v.products].join(" ").toLowerCase().includes(q);
    return matchesQuery && (category === "All categories" || v.categories.includes(category)) &&
      (apiFilter === "All API statuses" || v.api === apiFilter) &&
      (vendorStatus === "All directory statuses" || v.status === vendorStatus);
  }).sort((a,b) => sort === "name" ? a.name.localeCompare(b.name) : a.categories[0].localeCompare(b.categories[0])),[directory,query,category,apiFilter,vendorStatus,sort]);

  const countInCategory = (name:string) => directory.filter(v=>v.categories.includes(name)).length;
  const statusOf = (v:Vendor) => v.status;
  const toggleCompare = (id:string) => setCompare(current => current.includes(id) ? current.filter(x=>x!==id) : current.length < 3 ? [...current,id] : current);
  const updateStatus = async (id:string,status:VendorStatus) => {
    if (connection !== "connected") return;
    const previous = directory.find(v=>v.id===id)?.status;
    if (!previous || previous === status) return;
    setDirectory(current=>current.map(v=>v.id===id?{...v,status}:v));
    try {
      await updateVendorEvaluationStatus(id,status);
    } catch {
      setDirectory(current=>current.map(v=>v.id===id?{...v,status:previous}:v));
      setConnection("error");
    }
  };
  const updateOperationalStatus = async (id:string,status:Vendor["operationalStatus"]) => {
    if (connection !== "connected") return;
    const previous = directory.find(v=>v.id===id)?.operationalStatus;
    if (!previous || previous === status) return;
    setDirectory(current=>current.map(v=>v.id===id?{...v,operationalStatus:status}:v));
    try {
      await updateVendorOperationalStatus(id,status);
    } catch {
      setDirectory(current=>current.map(v=>v.id===id?{...v,operationalStatus:previous}:v));
      setConnection("error");
    }
  };

  return <main className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">F</div><div><strong>FUSE</strong><span>VENDOR OPERATIONS</span></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list">
        <a className="nav-item" href="#overview"><Activity size={17}/> Overview</a>
        <a className="nav-item active" href="#directory"><Building2 size={17}/> Vendor directory <span className="nav-count">44</span></a>
        <a className="nav-item" href="#portfolio"><Layers3 size={17}/> Portfolio intelligence</a>
      </nav>
      <div className="sidebar-bottom"><div className="help-icon"><CircleHelp size={17}/></div><div><b>Need help?</b><span>Vendor data guide</span></div><ArrowUpRight size={15}/></div>
      <div className="sidebar-foot">INTERNAL WORKSPACE<br/><span>Fuse Vendor Operations Hub</span></div>
    </aside>

    <section className="main-panel">
      <header className="topbar"><div className="breadcrumbs">Workspace <span>/</span> Vendor intelligence</div><div className="topbar-right"><span className={`connection-label connection-${connection}`}><span className="connection-dot"/>{connection === "connected" ? "Supabase · shared" : connection === "loading" ? "Connecting to Supabase…" : "Database unavailable"}</span><div className="avatar">FO</div></div></header>
      <div className="content">
        {connection === "error" && <div className="connection-warning"><b>Database unavailable</b><span>Supabase could not be reached. Status changes are disabled until the connection is restored.</span></div>}
        <section className="hero" id="overview">
          <div className="hero-glow glow-one"/><div className="hero-glow glow-two"/>
          <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-dot"/> FINTECH VENDOR INTELLIGENCE</div><h1>Know your<br/><span>vendor landscape.</span></h1><p>A researched directory of financial technology providers to support thoughtful vendor discovery and evaluation.</p><div className="hero-actions"><a href="#directory" className="button button-primary">Explore directory <ArrowUpRight size={16}/></a><button className="button button-outline" onClick={()=>setCompareOpen(true)}>Compare vendors <ArrowDownUp size={15}/></button></div></div>
          <div className="hero-note"><div className="note-symbol"><ShieldCheck size={18}/></div><div><b>Research directory</b><span>Listing does not indicate Fuse partnership, approval, or an active commercial relationship.</span></div></div>
          <div className="hero-orbit"><div className="orbit-ring ring-a"/><div className="orbit-ring ring-b"/><div className="orbit-center"><Layers3 size={22}/></div><div className="orbit-chip chip-a">IDV</div><div className="orbit-chip chip-b">CORE</div><div className="orbit-chip chip-c">PAY</div><div className="orbit-chip chip-d">RISK</div></div>
        </section>

        <section className="metrics" id="portfolio">
          <Metric label="Directory vendors" value={directory.length.toString()} sub="Curated company records" icon={<Building2 size={17}/>} accent="blue"/>
          <Metric label="Vendor categories" value={categories.length.toString()} sub="Financial technology areas" icon={<Layers3 size={17}/>} accent="purple"/>
          <Metric label="API docs verified" value={directory.filter(v=>v.api==="Verified").length.toString()} sub="Public developer resources found" icon={<FileCheck2 size={17}/>} accent="green"/>
          <Metric label="Not evaluated" value={directory.filter(v=>statusOf(v)==="Not evaluated").length.toString()} sub="No internal assessment recorded" icon={<CircleHelp size={17}/>} accent="slate"/>
          <Metric label="In onboarding" value={directory.filter(v=>statusOf(v)==="Onboarding").length.toString()} sub="Internal onboarding status" icon={<Activity size={17}/>} accent="purple"/>
          <Metric label="Approved for use" value={directory.filter(v=>statusOf(v)==="Approved"||statusOf(v)==="Active").length.toString()} sub="Approved or active internally" icon={<ShieldCheck size={17}/>} accent="green"/>
        </section>

        <section className="category-section"><div className="section-heading"><div><div className="section-kicker">LANDSCAPE</div><h2>Browse by capability</h2></div><span className="subtle-text">Select a category to narrow the directory</span></div><div className="category-grid">{categories.map((c,i)=><button key={c} className={`category-card cat-${i%5} ${category===c?"selected":""}`} onClick={()=>setCategory(category===c?"All categories":c)}><div className="category-icon">{categoryIcon(i)}</div><div className="category-name">{c}</div><div className="category-bottom"><span>{countInCategory(c)} vendors</span><ArrowUpRight size={15}/></div></button>)}</div></section>

        <section className="directory-section" id="directory"><div className="section-heading directory-heading"><div><div className="section-kicker">VENDOR MASTER</div><h2>Vendor directory <span className="heading-count">{directory.length}</span></h2><p className="section-sub">Search real financial technology providers and review their documented capabilities.</p></div><button className={`button ${compare.length?"button-selected":"button-light"}`} onClick={()=>setCompareOpen(true)}><ArrowDownUp size={15}/> Compare {compare.length > 0 && <span className="compare-count">{compare.length}</span>}</button></div>
          <div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search vendors, products, or capabilities…"/><kbd>⌘ K</kbd></div><div className="filters"><label className="filter-select"><Filter size={15}/><select value={category} onChange={e=>setCategory(e.target.value)}><option>All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select><ChevronDown size={14}/></label><label className="filter-select"><FileCheck2 size={15}/><select value={apiFilter} onChange={e=>setApiFilter(e.target.value)}><option>All API statuses</option><option>Verified</option><option>Unknown</option><option>Not verified</option></select><ChevronDown size={14}/></label><label className="filter-select"><SlidersHorizontal size={15}/><select value={vendorStatus} onChange={e=>setVendorStatus(e.target.value)}><option>All directory statuses</option>{statusOptions.map(s=><option key={s}>{s}</option>)}</select><ChevronDown size={14}/></label><button className="sort-button" onClick={()=>setSort(sort==="name"?"category":"name")} title="Change sort"><ArrowDownUp size={16}/></button></div></div>
          <div className="table-card"><div className="table-wrap"><table><thead><tr><th>VENDOR</th><th>CATEGORY</th><th>CAPABILITIES</th><th>API DOCS</th><th>DIRECTORY STATUS</th><th></th></tr></thead><tbody>{visible.map(v=><tr key={v.id}><td><button className="vendor-name-cell" onClick={()=>setSelected(v)}><span className="vendor-logo">{initials(v.name)}</span><span><b>{v.name}</b><small>{new URL(v.website).hostname.replace("www.","")}</small></span></button></td><td><div className="category-pills">{v.categories.slice(0,2).map(c=><span className="mini-pill" key={c}>{c}</span>)}{v.categories.length>2&&<span className="more-pill">+{v.categories.length-2}</span>}</div></td><td><div className="product-line">{v.products.slice(0,2).join(" · ")}</div></td><td><ApiTag vendor={v}/></td><td><select aria-label={`${v.name} directory status`} className={`status-select status-${statusClass[statusOf(v)]}`} disabled={connection !== "connected"} value={statusOf(v)} onChange={e=>updateStatus(v.id,e.target.value as VendorStatus)}>{statusOptions.map(s=><option key={s}>{s}</option>)}</select></td><td><button aria-label={`View ${v.name}`} className="row-open" onClick={()=>setSelected(v)}><ArrowUpRight size={16}/></button><button aria-label={`Select ${v.name} for comparison`} className={`compare-toggle ${compare.includes(v.id)?"checked":""}`} onClick={()=>toggleCompare(v.id)}>{compare.includes(v.id)?<Check size={13}/>:"+"}</button></td></tr>)}</tbody></table>{visible.length===0&&<div className="empty-state"><Search size={24}/><b>No vendors match those filters</b><span>Try another search term or clear a filter.</span><button onClick={()=>{setQuery("");setCategory("All categories");setApiFilter("All API statuses");setVendorStatus("All directory statuses")}}>Clear filters</button></div>}</div><div className="table-footer"><span>Showing <b>{visible.length}</b> of <b>{directory.length}</b> vendors</span><span>Information reviewed {lastReviewed}</span></div></div>
        </section>
        <footer className="page-footer"><span>FUSE VENDOR OPERATIONS HUB</span><span>Public information only · Not an endorsement or procurement decision</span></footer>
      </div>
    </section>

    {selected&&<VendorModal vendor={selected} status={statusOf(selected)} canUpdate={connection === "connected"} onOperationalStatus={s=>updateOperationalStatus(selected.id,s)} onStatus={s=>updateStatus(selected.id,s)} onClose={()=>setSelected(null)}/>}
    {compareOpen&&<CompareModal list={directory.filter(v=>compare.includes(v.id))} onClose={()=>setCompareOpen(false)} onPick={toggleCompare}/>}
  </main>;
}

function Metric({label,value,sub,icon,accent}:{label:string;value:string;sub:string;icon:ReactNode;accent:string}){return <div className="metric-card"><div className={`metric-icon metric-${accent}`}>{icon}</div><div><div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-sub">{sub}</div></div><div className={`metric-bar bar-${accent}`}/></div>}
function ApiTag({vendor}:{vendor:Vendor}){return vendor.docs?<a className="api-tag api-yes" href={vendor.docs} target="_blank" rel="noreferrer"><span/> Docs available <ExternalLink size={11}/></a>:<span className="api-tag api-unknown"><span/> Unknown</span>}
function VendorModal({vendor,status,canUpdate,onOperationalStatus,onStatus,onClose}:{vendor:Vendor;status:VendorStatus;canUpdate:boolean;onOperationalStatus:(status:Vendor["operationalStatus"])=>void;onStatus:(s:VendorStatus)=>void;onClose:()=>void}){return <div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="detail-modal"><button className="modal-close" onClick={onClose}><X size={18}/></button><div className="detail-title"><span className="vendor-logo large-logo">{initials(vendor.name)}</span><div><div className="section-kicker">VENDOR PROFILE</div><h2>{vendor.name}</h2><a href={vendor.website} target="_blank" rel="noreferrer">Official website <ExternalLink size={12}/></a></div></div><div className="detail-status"><span>Directory evaluation</span><select className={`status-select status-${statusClass[status]}`} disabled={!canUpdate} value={status} onChange={e=>onStatus(e.target.value as VendorStatus)}>{statusOptions.map(s=><option key={s}>{s}</option>)}</select></div><p className="detail-description">{vendor.description}</p><DetailField title="Products and services"><div className="detail-tags">{vendor.products.map(p=><span key={p}>{p}</span>)}</div></DetailField><DetailField title="Lending and financial services use case"><p>{vendor.useCase}</p></DetailField><DetailField title="Integration methods"><div className="detail-tags">{vendor.integrations.map(p=><span key={p}>{p}</span>)}</div></DetailField><div className="detail-two"><DetailField title="Other categories"><div className="detail-tags">{vendor.categories.map(c=><span key={c}>{c}</span>)}</div></DetailField><DetailField title="Primary market"><p>{vendor.market}</p></DetailField></div><DetailField title="Developer documentation"><p>{vendor.docs?<a className="detail-link" target="_blank" rel="noreferrer" href={vendor.docs}>{vendor.docs} <ExternalLink size={12}/></a>:<span className="unknown-copy">Not confirmed in this directory</span>}</p></DetailField><DetailField title="API availability"><ApiTag vendor={vendor}/></DetailField><div className="operational-statuses"><div><span>Operational</span><select aria-label={`${vendor.name} operational status`} className="operational-select" disabled={!canUpdate} value={vendor.operationalStatus} onChange={e=>onOperationalStatus(e.target.value as Vendor["operationalStatus"])}>{operationalStatusOptions.map(s=><option key={s}>{s}</option>)}</select></div><div><span>Contract</span><b>{vendor.contractStatus}</b></div><div><span>Integration</span><b>{vendor.integrationStatus}</b></div><div><span>Commercial relationship</span><b>{vendor.commercialRelationshipStatus}</b></div></div><div className="source-note"><ShieldCheck size={15}/><div><b>Source & verification</b><a href={vendor.source.replace("Official company site: ","")} target="_blank" rel="noreferrer">Official company website <ExternalLink size={11}/></a><small>Last reviewed {vendor.verified}. Public information; Fuse relationship has not been assessed.</small></div></div><div className="detail-actions"><a className="button button-light" href={vendor.website} target="_blank" rel="noreferrer">Visit official website <ArrowUpRight size={14}/></a><button className="button button-primary" onClick={onClose}>Done</button></div></section></div>}
function DetailField({title,children}:{title:string;children:ReactNode}){return <div className="detail-field"><div className="detail-label">{title}</div>{children}</div>}
function CompareModal({list,onClose,onPick}:{list:Vendor[];onClose:()=>void;onPick:(id:string)=>void}){return <div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><section className="compare-modal"><button className="modal-close" onClick={onClose}><X size={18}/></button><div className="section-kicker">VENDOR INTELLIGENCE</div><h2>Compare capabilities</h2><p className="section-sub">Select up to three vendors using the + buttons in the directory.</p>{list.length===0?<div className="compare-empty"><ArrowDownUp size={25}/><b>No vendors selected yet</b><span>Close this panel and choose vendors from the directory.</span><button className="button button-primary" onClick={onClose}>Browse directory</button></div>:<div className="comparison">{["Company","Categories","Products and services","Lending use case","Integration methods","API documentation","Directory status"].map((label,i)=><div className="comparison-row" key={label}><b className="comparison-label">{label}</b>{list.map(v=><div key={v.id} className="comparison-cell">{i===0?<span className="compare-company"><span className="vendor-logo">{initials(v.name)}</span><b>{v.name}</b><button onClick={()=>onPick(v.id)}><X size={12}/></button></span>:i===1?v.categories.join(" · "):i===2?v.products.join(" · "):i===3?v.useCase:i===4?v.integrations.join(" · "):i===5?v.docs?<a className="detail-link" href={v.docs} target="_blank" rel="noreferrer">Available <ExternalLink size={11}/></a>:"Unknown":v.status}</div>)}</div>)}</div>}</section></div>}
function categoryIcon(i:number){const icons=[<Building2 size={17}/>,<FileCheck2 size={17}/>,<ShieldCheck size={17}/>,<Activity size={17}/>,<Layers3 size={17}/>,<FileCheck2 size={17}/>,<ArrowDownUp size={17}/>,<Layers3 size={17}/>];return icons[i]}
function initials(s:string){return s.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase()}
