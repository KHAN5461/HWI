import type { SubPageId } from '../data/pageThemes';
import type { ModalContext } from './DemoModal';
import { EventsPage } from './pages/EventsPage';
import { GuildsPage } from './pages/GuildsPage';
import { PartnersPage } from './pages/PartnersPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { TeamPage } from './pages/TeamPage';
import { VerifyPage } from './pages/VerifyPage';

interface SubPageContentProps {
  activePage: SubPageId;
  onNavigate: (page: string) => void;
  onOpenModal: (ctx: ModalContext) => void;
}

export function SubPageContent({
  activePage,
  onNavigate,
  onOpenModal,
}: SubPageContentProps) {
  return (
    <div style={{ fontFamily: "'Inter Tight', system-ui, sans-serif" }}>
      {activePage === 'events' && (
        <EventsPage onNavigate={onNavigate} onOpenModal={onOpenModal} />
      )}
      {activePage === 'guilds' && <GuildsPage onOpenModal={onOpenModal} />}
      {activePage === 'resources' && <ResourcesPage onOpenModal={onOpenModal} />}
      {activePage === 'team' && <TeamPage onNavigate={onNavigate} />}
      {activePage === 'verify' && <VerifyPage />}
      {activePage === 'partners' && <PartnersPage onOpenModal={onOpenModal} />}
    </div>
  );
}
