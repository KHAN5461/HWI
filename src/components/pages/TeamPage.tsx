import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { CHAPTER_DATA } from '../../data/chapterData';
import { LEAD_CARD_ACCENTS } from '../../data/mediaAssets';
import { filterTeamByGuild } from '../../utils/chapterLogic';
import { TeamParallaxFlock } from '../TeamParallaxFlock';

interface TeamPageProps {
  onNavigate?: (page: string) => void;
}

const TEAM_GUILDS = [
  'All',
  'Leadership',
  'Tech Pirates',
  'Design & Media',
  'Events & PR',
] as const;

export function TeamPage({ onNavigate }: TeamPageProps) {
  const [selectedGuild, setSelectedGuild] = useState<string>('All');
  const members = filterTeamByGuild(CHAPTER_DATA.team, selectedGuild);
  const president = CHAPTER_DATA.team[0];
  const presidentAccent = president ? LEAD_CARD_ACCENTS[president.id] : null;
  const showPresidentSpotlight =
    selectedGuild === 'All' || selectedGuild === 'Leadership';
  const rosterMembers = showPresidentSpotlight
    ? members.filter((m) => m.id !== president.id)
    : members;

  const handleVerifyLead = (credentialId?: string) => {
    if (!onNavigate) return;
    if (credentialId) {
      window.history.pushState(
        null,
        '',
        `${window.location.pathname}?id=${encodeURIComponent(credentialId)}#verify`
      );
    }
    onNavigate('verify');
  };

  return (
    <div id="subpage-content" className="text-[#180a0f]">
      {/* Sticky-Title Parallax Team Gallery with Inertia Flicks & Dark Scroll Shift */}
      <TeamParallaxFlock onNavigate={onNavigate} />

      {/* Full Filterable Division Roster */}
      <div className="bg-white">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 py-11 sm:py-14 md:py-20">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 sm:pb-8 border-b border-black/12">
            <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#523940]">
              Division Directory ({members.length})
            </p>

            <div
              className="w-full sm:w-auto flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar items-center gap-1.5 p-1.5 sm:p-1 bg-black/[0.04] rounded-full sm:rounded-[10px]"
              role="tablist"
              aria-label="Team guilds"
            >
              {TEAM_GUILDS.map((guild) => (
                <button
                  key={guild}
                  type="button"
                  role="tab"
                  aria-selected={selectedGuild === guild}
                  onClick={() => setSelectedGuild(guild)}
                  className={`min-h-[44px] sm:min-h-[36px] px-4 sm:px-3.5 py-1.5 rounded-full sm:rounded-[7px] text-[13px] font-medium transition-colors cursor-pointer border-0 whitespace-nowrap shrink-0 active:scale-[0.97] ${
                    selectedGuild === guild
                      ? 'bg-[#180a0f] text-white'
                      : 'bg-transparent text-[#523940] hover:text-[#180a0f]'
                  }`}
                >
                  {guild}
                </button>
              ))}
            </div>
          </div>

          {/* Editorial President Spotlight with Portrait */}
          {showPresidentSpotlight && president && (
            <article className="py-8 sm:py-12 border-b border-black/12 grid grid-cols-12 gap-6 sm:gap-9 items-center max-[820px]:grid-cols-1">
              <div className="col-span-4 max-[820px]:col-span-1">
                <div
                  className="group relative aspect-[4/4.3] sm:aspect-[4/4.6] rounded-[18px] overflow-hidden bg-[#180a0f] text-white shadow-[0_22px_48px_-24px_rgba(43,9,18,0.45)]"
                  style={{ background: presidentAccent?.surface }}
                >
                  {presidentAccent?.portrait && (
                    <img
                      src={presidentAccent.portrait}
                      alt={presidentAccent.portraitAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover object-[50%_18%] block transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0b0708]/90 via-[#0b0708]/20 to-[#0b0708]/40"
                  />
                  <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2 text-[11.5px] font-mono font-semibold text-[#fb7185] uppercase tracking-[0.14em]">
                      <span>01 · {president.guild}</span>
                      <span className="text-white/75 tabular-nums">
                        #{presidentAccent?.credentialId.slice(-3) ?? '001'}
                      </span>
                    </div>
                    <div className="text-[12px] sm:text-[12.5px] font-mono text-white/80">
                      AIKTC New Panvel · {CHAPTER_DATA.brand.coordinates}
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-span-8 max-[820px]:col-span-1 space-y-3.5 sm:space-y-4">
                <div className="text-[13.5px] font-semibold text-[#be123c]">
                  {president.role}
                </div>
                <h3 className="text-[clamp(26px,2.8vw,38px)] font-medium tracking-[-0.025em] text-[#180a0f]">
                  {president.name}
                </h3>
                <p className="text-[15.5px] sm:text-[16.5px] leading-[1.6] text-[#523940] max-w-[56ch]">
                  {president.bio}
                </p>
                <blockquote className="pt-4 border-t border-black/10 text-[14.5px] sm:text-[15px] leading-[1.6] text-[#180a0f] italic max-w-[58ch]">
                  &ldquo;{CHAPTER_DATA.manifesto.vision}&rdquo;
                </blockquote>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-[12.5px] sm:text-[13px] font-mono text-[#523940]">
                    {president.skills.join(' · ')}
                  </p>
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => handleVerifyLead(presidentAccent?.credentialId)}
                      className="min-h-[38px] inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#be123c] hover:text-[#180a0f] bg-transparent border-0 cursor-pointer whitespace-nowrap transition-colors"
                    >
                      <ShieldCheck size={14} aria-hidden="true" />
                      <span>Verify pass</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          )}

          {/* Asymmetric Editorial Studio Directory with Portrait Thumbnails */}
          {rosterMembers.length > 0 && (
            <div className="grid grid-cols-2 gap-x-12 gap-y-3 sm:gap-y-2 pt-6 max-[820px]:grid-cols-1">
              {rosterMembers.map((member) => {
                const accent = LEAD_CARD_ACCENTS[member.id];
                const memberNumber =
                  CHAPTER_DATA.team.findIndex((t) => t.id === member.id) + 1;
                return (
                  <article
                    key={member.id}
                    className="group py-7 sm:py-8 border-b border-black/10 flex items-start gap-4 sm:gap-5 max-[640px]:rounded-[16px] max-[640px]:border max-[640px]:border-black/10 max-[640px]:bg-[#fcfbfa] max-[640px]:p-4.5"
                  >
                    <div
                      className="relative w-[72px] h-[94px] sm:w-[88px] sm:h-[112px] rounded-[14px] overflow-hidden border border-[#2b0912]/12 text-white flex items-center justify-center shrink-0 shadow-[0_12px_26px_-16px_rgba(43,9,18,0.45)]"
                      style={{
                        background:
                          accent?.surface ??
                          'linear-gradient(155deg, #1b0a0f 0%, #3a0d1c 100%)',
                      }}
                    >
                      {accent?.portrait ? (
                        <img
                          src={accent.portrait}
                          alt={accent.portraitAlt}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-[50%_18%] block transition-transform duration-500 group-hover:scale-[1.06]"
                        />
                      ) : (
                        <span className="font-medium text-[18px] tracking-[-0.02em]">
                          {member.initials}
                        </span>
                      )}
                      <span
                        className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-[5px] bg-[#0b0708]/78 text-[10px] font-mono font-semibold text-white/90 tabular-nums"
                        aria-hidden="true"
                      >
                        0{memberNumber}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-[12px] sm:text-[12.5px] font-mono font-medium text-[#be123c] mb-1">
                        {member.guild}
                      </div>
                      <h3 className="text-[19px] sm:text-[22px] font-medium tracking-[-0.02em] text-[#180a0f] leading-tight">
                        {member.name}
                      </h3>
                      <p className="text-[13.5px] sm:text-[14px] font-medium text-[#523940] mt-0.5 mb-2">
                        {member.role}
                      </p>
                      <p className="text-[14px] sm:text-[14.5px] leading-[1.58] text-[#523940] mb-2.5 sm:mb-3">
                        {member.bio}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[12px] sm:text-[12.5px] font-mono text-[#180a0f]/65">
                          {member.skills.join(' · ')}
                        </p>
                        {onNavigate && (
                          <button
                            type="button"
                            onClick={() => handleVerifyLead(accent?.credentialId)}
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#be123c] hover:text-[#180a0f] bg-transparent border-0 cursor-pointer whitespace-nowrap transition-colors"
                          >
                            <ShieldCheck size={13} aria-hidden="true" />
                            <span>Verify</span>
                          </button>
                        )}
                      </div>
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
