import { useEffect, useRef, useState } from "react";
import { BoltIcon, DownloadIcon, MenuIcon, ResetIcon } from "../common/Icons";
const tabs = [{ id: "demand", label: "Demand" }, { id: "supply", label: "Supply" }, { id: "emissions", label: "Emissions" }];
export default function Header({ activeTab, onTabChange, onToggleSidebar, onReset, changedCount, onDownloadExcel }) {
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (!open) return;
    const outside = event => { if (!menu.current?.contains(event.target)) setOpen(false); };
    const escape = event => { if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("focusin", outside); document.removeEventListener("keydown", escape); };
  }, [open]);
  return <header className="sticky top-0 z-30 flex h-[128px] flex-wrap items-center justify-between gap-x-3 rounded-t-xl border border-[#dce5e8] bg-white px-3 lg:h-[120px] lg:flex-nowrap lg:px-5">
    <div className="flex h-[78px] items-center gap-3 lg:h-auto">
      <button type="button" className="icon_button" onClick={onToggleSidebar} aria-label="Toggle sidebar"><MenuIcon /></button>
      <div className="header_brand"><span className="header_logo"><BoltIcon /></span>
        <div className="hidden min-w-0 sm:block lg:hidden xl:block"><p className="text-sm font-bold text-[#17252c]">Madhya Pradesh</p><p className="text-[11px] text-[#60717a]">State Energy Calculator</p></div>
      </div>
    </div>
    <div className="ml-auto flex items-center gap-2.5 sm:gap-5 lg:mx-auto lg:gap-8 xl:gap-10" aria-label="Dashboard partners">
      <img className="h-8 w-auto max-w-none shrink-0 object-contain sm:h-11 lg:h-[76px] xl:h-[96px]" src="/partners/mp_logo.png" alt="Government of Madhya Pradesh" />
      <img className="h-8 w-auto max-w-none shrink-0 object-contain sm:h-11 lg:h-[76px] xl:h-[96px]" src="/partners/mp_logo2.png" alt="Project partner" />
      <img className="h-8 w-auto max-w-none shrink-0 object-contain sm:h-11 lg:h-[76px] xl:h-[96px]" src="/partners/mp_logo3-cropped.png?v=2" alt="German Federal Government and International Climate Initiative" />
    </div>
    <div className="flex h-12 w-full items-center justify-between gap-3 lg:h-auto lg:w-auto lg:gap-4">
      <nav className="flex items-center gap-1 rounded-xl bg-[#f0f5f5] p-1" aria-label="Dashboard sections">
        {tabs.map(tab => <button key={tab.id} type="button" onClick={() => onTabChange(tab.id)} aria-current={activeTab === tab.id ? "page" : undefined}
          className={`rounded-lg border px-2 py-2 text-xs sm:px-3 font-semibold sm:text-sm ${activeTab === tab.id ? "border-[#dce6e8] bg-white text-[#008365] shadow-sm" : "border-transparent text-[#455e68] hover:bg-white/70"}`}>{tab.label}</button>)}
      </nav>
      <div className="relative" ref={menu}>
        <button ref={trigger} type="button" aria-expanded={open} aria-controls="header-actions" onClick={() => setOpen(value => !value)} className="flex items-center gap-1 rounded-xl bg-[#078263] px-2 py-2.5 text-xs font-semibold text-white hover:bg-[#06694f] sm:px-5 sm:text-sm">
          Actions <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="m3 6 5 5 5-5" /></svg>
        </button>
        {open && <div id="header-actions" className="absolute right-0 top-full z-50 mt-2 w-[204px] rounded-xl border border-[#dce5e8] bg-white p-1.5 text-[13px] shadow-[0_5px_0_3px_rgba(20,50,60,0.08)]">
          <button type="button" onClick={() => { setOpen(false); onDownloadExcel(); }} className="flex w-full items-center gap-3 rounded-md bg-[#e3f5ed] px-3 py-2.5 text-[#203d46] hover:bg-[#d3eee2]"><DownloadIcon />Download Excel</button>
          <a href="https://energy-pathways-admin-wqhj.vercel.app/login" target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-md px-3 py-2.5 text-[#203d46] hover:bg-slate-50"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M14 3h7v7M21 3 10 14M10 5H4v15h15v-6" /></svg>Admin Panel</a>
          <div className="mx-3 border-t border-[#dce5e8]" />
          <button type="button" disabled={!changedCount} onClick={() => { setOpen(false); onReset(); }} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-[#c93d32] hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"><ResetIcon />Reset to BAU</button>
        </div>}
      </div>
    </div>
  </header>;
}
