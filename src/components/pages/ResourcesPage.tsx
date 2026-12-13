import { useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Check, Copy, Terminal } from 'lucide-react';
import { CHAPTER_DATA } from '../../data/chapterData';
import { filterResources } from '../../utils/chapterLogic';
import type { ModalContext } from '../DemoModal';

interface ResourcesPageProps {
  onOpenModal: (ctx: ModalContext) => void;
}

const RESOURCE_CATEGORIES = [
  'All',
  'Starter Repos',
  'AI & Agents',
  'UI & Motion',
  'Pitch & Demo Kits',
] as const;

const RESOURCE_LEVELS = ['All', 'Beginner', 'Intermediate', 'All Levels'] as const;

export function ResourcesPage({ onOpenModal }: ResourcesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [expandedKitId, setExpandedKitId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const filtered = filterResources(
    CHAPTER_DATA.resources,
    selectedCategory,
    selectedLevel
  );

  const handleCopyClone = async (id: string, command: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(command);
      }
    } catch {
      // Clipboard API may be restricted in non-HTTPS contexts; still show feedback state
    }
    setCopiedId(id);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2200);
  };

  return (
    <div id="subpage-content" className="max-w-[1200px] mx-auto px-6 md:px-10 py-12 md:py-16 text-[#2b0912]">
      <div className="grid grid-cols-12 gap-10 items-start max-[900px]:grid-cols-1">
        {/* Sticky Left Index Sidebar */}
        <aside className="col-span-4 max-[900px]:col-span-1 lg:sticky lg:top-20 space-y-7">
          <div>
            <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-[#be123c] mb-1.5">
              Fork With Our Kits
            </p>
            <p className="text-[15px] leading-[1.55] text-[#5a3842]">
              Filter starter repositories and playbooks by engineering track or
              experience level.
            </p>
          </div>

          {/* High-Frequency Category Filters (Instant 75ms switch) */}
          <div>
            <div className="text-[13px] font-medium text-[#5a3842] mb-2.5">
              Filter by Track
            </div>
            <div
              className="flex flex-col gap-1"
              role="tablist"
              aria-label="Resource categories"
            >
              {RESOURCE_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat)}
                    className={`w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-[9px] text-[14.5px] font-medium transition-colors duration-75 cursor-pointer border-0 flex items-center justify-between whitespace-nowrap active:scale-[0.98] ${
                      active
                        ? 'bg-[#0b0708] text-white shadow-[0_8px_20px_-10px_rgba(43,9,18,0.45)]'
                        : 'bg-transparent text-[#5a3842] hover:bg-[#2b0912]/[0.05] hover:text-[#2b0912]'
                    }`}
                  >
                    <span>{cat}</span>
                    {active && <span className="font-mono text-[11px] font-semibold text-[#fb7185]">Active</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty Selector */}
          <div>
            <label
              htmlFor="res-level-select"
              className="block text-[13px] font-medium text-[#5a3842] mb-2"
            >
              Experience Level
            </label>
            <select
              id="res-level-select"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="w-full h-11 px-3.5 rounded-[9px] border border-[#2b0912]/16 bg-white text-[14.5px] text-[#2b0912] focus:border-[#be123c]"
            >
              {RESOURCE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-5 border-t border-[#2b0912]/10 text-[13px] font-mono font-medium text-[#5a3842]">
            Showing {filtered.length} of {CHAPTER_DATA.resources.length} chapter kits
          </div>
        </aside>

        {/* Right Structured Catalog List */}
        <div className="col-span-8 max-[900px]:col-span-1">
          {filtered.length === 0 ? (
            <div className="rounded-[18px] bg-white border border-[#2b0912]/12 p-12 text-center">
              <p className="text-[16px] text-[#5a3842] mb-5">
                No starter kits matched that combination of track and level.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedLevel('All');
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-[9px] bg-[#0b0708] hover:bg-[#be123c] text-white text-[14px] font-medium whitespace-nowrap cursor-pointer border-0 transition-colors duration-150 active:scale-[0.97]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {filtered.map((res) => {
                const isExpanded = expandedKitId === res.id;
                const isCopied = copiedId === res.id;
                const treePanelId = `repo-tree-${res.id}`;

                return (
                  <article
                    key={res.id}
                    className="group rounded-[18px] bg-white border border-[#2b0912]/10 p-6 md:p-7 transition-colors duration-150 hover:border-[#2b0912]/24 shadow-[0_14px_34px_-24px_rgba(43,9,18,0.28)]"
                  >
                    <div className="grid grid-cols-12 gap-6 items-start max-[640px]:grid-cols-1">
                      {/* Group-Isolated Fanned Thumbnail Stack */}
                      <div className="col-span-4 max-[640px]:col-span-1">
                        <div
                          className="resource-fan-stage relative h-[132px] rounded-[13px] bg-[#0b0708] border border-white/12 overflow-hidden flex items-center justify-center p-3 shadow-[0_14px_28px_-16px_rgba(190,18,60,0.3)]"
                          aria-hidden="true"
                        >
                          <div className="relative w-full h-full flex items-center justify-center">
                            {res.previewSlides.map((slide, sIdx) => (
                              <div
                                key={slide.file}
                                className={`resource-fan-card resource-fan-card-${sIdx}`}
                                style={{ background: slide.accent }}
                              >
                                <div className="flex items-center justify-between text-[9px] font-mono font-medium text-white/80 mb-2">
                                  <span>{slide.label}</span>
                                  <span>{res.code}</span>
                                </div>
                                <div className="h-1.5 w-3/4 rounded bg-white/25 mb-1.5" />
                                <div className="h-1.5 w-1/2 rounded bg-white/15 mb-3" />
                                <div className="mt-auto font-mono text-[9.5px] font-medium text-white/95 truncate">
                                  {slide.file}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Kit Info + Static KIT-01..05 Code */}
                      <div className="col-span-8 max-[640px]:col-span-1">
                        <div className="flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#5a3842] mb-2">
                          <span className="font-mono font-semibold text-[#be123c]">
                            {res.code} · {res.category}
                          </span>
                          <span className="font-mono text-[12px] font-medium px-2.5 py-0.5 -mr-1 rounded-[6px] bg-[#2b0912]/[0.05] text-[#2b0912]">
                            {res.level}
                          </span>
                        </div>

                        <h3 className="text-[21px] font-medium tracking-[-0.02em] text-[#2b0912] mb-2">
                          {res.title}
                        </h3>
                        <p className="text-[15px] leading-[1.6] text-[#5a3842] mb-4">
                          {res.description}
                        </p>

                        {/* 1-Click Copy Clone Command Bar with spring feedback */}
                        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 rounded-[10px] bg-[#0b0708] text-white/88 px-3 py-2 border border-white/12">
                          <div className="flex items-center gap-2 min-w-0 font-mono text-[12px]">
                            <Terminal size={13} className="text-[#fb7185] shrink-0" aria-hidden="true" />
                            <code className="truncate">{res.cloneCommand}</code>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyClone(res.id, res.cloneCommand)}
                            aria-label={`Copy clone command for ${res.title}`}
                            className={`min-h-[38px] px-3 py-1.5 rounded-[7px] text-[12.5px] font-medium whitespace-nowrap inline-flex items-center gap-1.5 shrink-0 cursor-pointer border-0 transition-all duration-150 active:scale-[0.96] ${
                              isCopied
                                ? 'bg-emerald-600 text-white scale-[1.03]'
                                : 'bg-white/12 hover:bg-[#be123c] text-white'
                            }`}
                          >
                            {isCopied ? (
                              <>
                                <Check size={13} aria-hidden="true" />
                                <span>Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy size={13} aria-hidden="true" />
                                <span>Copy Clone Command</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Smoothly Animated Repository Tree Preview (grid-template-rows: 0fr -> 1fr) */}
                    <div
                      id={treePanelId}
                      className={`accordion-shell ${isExpanded ? 'is-open' : ''}`}
                      aria-hidden={!isExpanded}
                    >
                      <div className="accordion-inner">
                        <div className="mt-5 rounded-[12px] bg-[#f8f3f4] border border-[#2b0912]/10 p-4 font-mono text-[13px] text-[#2b0912] space-y-1.5">
                          <div className="text-[#be123c] font-semibold mb-1">
                            {res.code} · Repository Tree Preview
                          </div>
                          {res.repoTree.map((line) => (
                            <div key={line}>{line}</div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#2b0912]/10 flex flex-wrap items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedKitId(isExpanded ? null : res.id)
                        }
                        aria-expanded={isExpanded}
                        aria-controls={treePanelId}
                        className="min-h-[44px] px-2 -ml-2 rounded-[8px] inline-flex items-center gap-1.5 text-[14px] font-medium whitespace-nowrap text-[#2b0912] hover:text-[#be123c] bg-transparent border-0 cursor-pointer transition-colors duration-100 active:scale-[0.98]"
                      >
                        <BookOpen size={15} aria-hidden="true" />
                        <span>
                          {isExpanded ? 'Hide kit contents' : 'Preview kit contents'}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onOpenModal({ mode: 'join', preselectEvent: res.title })
                        }
                        className="min-h-[44px] px-4 py-2 rounded-[9px] bg-[#0b0708] hover:bg-[#be123c] text-white text-[14px] font-medium transition-all duration-150 active:scale-[0.97] cursor-pointer border-0 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-[0_10px_22px_-10px_rgba(43,9,18,0.42)]"
                      >
                        <span>Claim repo access</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
