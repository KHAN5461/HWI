import { useState } from 'react';
import { CHAPTER_DATA } from '../../data/chapterData';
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
  const showPresidentSpotlight =
    selectedGuild === 'All' || selectedGuild === 'Leadership';
  const rosterMembers = showPresidentSpotlight
    ? members.filter((m) => m.id !== president.id)
    : members;

  return (
    <div id="subpage-content" className="text-[#180a0f]">
      {/* Sticky-Title Parallax Team Gallery with Inertia Flicks & Dark Scroll Shift */}
      <TeamParallaxFlock onNavigate={onNavigate} />

      {/* Full Filterable Division Roster */}
      <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-14 md:py-20 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-black/12">
          <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#523940]">
            Division Directory ({members.length})
          </p>

          <div
            className="flex flex-wrap items-center gap-1.5 p-1 bg-black/[0.04] rounded-[10px]"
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
                className={`px-3.5 py-1.5 rounded-[7px] text-[13px] font-medium transition-colors cursor-pointer border-0 whitespace-nowrap shrink-0 ${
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

        {/* Editorial President Spotlight */}
        {showPresidentSpotlight && president && (
          <article className="py-12 border-b border-black/12 grid grid-cols-12 gap-8 items-center max-[820px]:grid-cols-1">
            <div className="col-span-4 max-[820px]:col-span-1">
              <div className="aspect-[4/3] rounded-[18px] bg-[#180a0f] text-white p-8 flex flex-col justify-between">
                <div className="text-[12.5px] font-mono text-[#fb7185]">
                  01 · {president.guild}
                </div>
                <div className="text-[64px] font-normal leading-none tracking-[-0.04em]">
                  {president.initials}
                </div>
                <div className="text-[13px] text-white/60">
                  AIKTC New Panvel · {CHAPTER_DATA.brand.coordinates}
                </div>
              </div>
            </div>

            <div className="col-span-8 max-[820px]:col-span-1 space-y-4">
              <div className="text-[13.5px] font-medium text-[#be123c]">
                {president.role}
              </div>
              <h3 className="text-[clamp(28px,2.8vw,38px)] font-medium tracking-[-0.025em] text-[#180a0f]">
                {president.name}
              </h3>
              <p className="text-[16.5px] leading-[1.6] text-[#523940] max-w-[56ch]">
                {president.bio}
              </p>
              <blockquote className="pt-4 border-t border-black/10 text-[15px] leading-[1.6] text-[#180a0f] italic max-w-[58ch]">
                &ldquo;{CHAPTER_DATA.manifesto.vision}&rdquo;
              </blockquote>
              <p className="text-[13px] font-mono text-[#523940]">
                {president.skills.join(' · ')}
              </p>
            </div>
          </article>
        )}

        {/* Asymmetric Editorial Studio Directory */}
        {rosterMembers.length > 0 && (
          <div className="grid grid-cols-2 gap-x-12 gap-y-2 pt-6 max-[820px]:grid-cols-1">
            {rosterMembers.map((member) => (
              <article
                key={member.id}
                className="py-8 border-b border-black/10 flex items-start gap-6"
              >
                <div className="w-16 h-16 rounded-[14px] bg-[#f7f4ee] border border-black/8 text-[#180a0f] font-medium text-[20px] tracking-[-0.02em] flex items-center justify-center shrink-0">
                  {member.initials}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-[12.5px] font-mono text-[#be123c] mb-1">
                    {member.guild}
                  </div>
                  <h3 className="text-[22px] font-medium tracking-[-0.02em] text-[#180a0f]">
                    {member.name}
                  </h3>
                  <p className="text-[14px] font-medium text-[#523940] mb-2.5">
                    {member.role}
                  </p>
                  <p className="text-[14.5px] leading-[1.6] text-[#523940] mb-3">
                    {member.bio}
                  </p>
                  <p className="text-[12.5px] font-mono text-[#180a0f]/65">
                    {member.skills.join(' · ')}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
