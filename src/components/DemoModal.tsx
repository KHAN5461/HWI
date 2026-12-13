import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { CHAPTER_DATA } from '../data/chapterData';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { submitNetlifyForm } from '../utils/netlifyForms';

export interface ModalContext {
  mode: 'join' | 'sponsor';
  preselectGuild?: string;
  preselectEvent?: string;
  preselectTier?: string;
}

interface DemoModalProps {
  context: ModalContext | null;
  onClose: () => void;
}

export function DemoModal({ context, onClose }: DemoModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [branch, setBranch] = useState('Computer Engineering');
  const [guild, setGuild] = useState<string>(CHAPTER_DATA.guilds[0].name);
  const [org, setOrg] = useState('');
  const [tier, setTier] = useState<string>(CHAPTER_DATA.partners.tiers[0].name);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const modalCardRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(Boolean(context), modalCardRef, onClose);

  useEffect(() => {
    setName('');
    setEmail('');
    setBranch('Computer Engineering');
    setGuild(context?.preselectGuild || CHAPTER_DATA.guilds[0].name);
    setOrg('');
    setTier(context?.preselectTier || CHAPTER_DATA.partners.tiers[0].name);
    setError('');
    setSubmitting(false);
    setSubmitted(false);
  }, [context]);

  if (!context) return null;

  const isSponsor = context.mode === 'sponsor';
  const formName = isSponsor ? 'partner-inquiry' : 'cohort-application';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (isSponsor && !org.trim()) {
      setError('Please enter your company or community name.');
      return;
    }

    setError('');
    setSubmitting(true);

    const payload: Record<string, string> = isSponsor
      ? {
          name: name.trim(),
          email: trimmedEmail,
          organization: org.trim(),
          tier,
        }
      : {
          name: name.trim(),
          email: trimmedEmail,
          branch,
          guild,
          event: context.preselectEvent ?? `Cohort ${CHAPTER_DATA.brand.cohort}`,
        };

    const result = await submitNetlifyForm(formName, payload);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? 'Unable to submit right now. Please try again.');
      return;
    }

    setSubmitted(true);
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalCardRef}
        tabIndex={-1}
        className="modal-card outline-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-heading"
      >
        <div
          aria-hidden="true"
          className="sm:hidden w-10 h-1 rounded-full bg-[#2b0912]/20 mx-auto mb-3.5"
        />
        <div className="modal-header">
          <div>
            <h2 id="modal-heading" className="modal-title">
              {isSponsor
                ? 'Partner with HWI × AIKTC'
                : context.preselectEvent
                  ? `Register: ${context.preselectEvent}`
                  : `Apply for Cohort ${CHAPTER_DATA.brand.cohort}`}
            </h2>
            <p className="modal-subtitle">
              {isSponsor
                ? `Routed directly to ${CHAPTER_DATA.partners.contactLead} at AIKTC New Panvel.`
                : '100% free for all AIKTC students across Computer, IT, AI & DS, and allied branches.'}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close dialog"
          >
            &times;
          </button>
        </div>

        {submitted ? (
          <div>
            <div className="modal-success" role="status">
              {isSponsor
                ? `Thank you, ${name.trim()} (${org.trim()}). Your ${tier} inquiry has been submitted to ${CHAPTER_DATA.partners.contactLead} for ${email.trim()}.`
                : `Welcome aboard, ${name.trim()}! Your ${
                    context.preselectEvent ? `registration for ${context.preselectEvent}` : `Cohort ${CHAPTER_DATA.brand.cohort} application`
                  } (${guild} · ${branch}) has been recorded for ${email.trim()}.`}
            </div>
            <div className="modal-actions" style={{ marginTop: 18 }}>
              <button type="button" className="btn" onClick={onClose}>
                <span>Done</span>
                <span className="dot" aria-hidden="true">
                  <svg viewBox="0 0 12 12" fill="none">
                    <path
                      d="M4.5 2.5 8 6l-3.5 3.5"
                      stroke="#2b0912"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
            </div>
          </div>
        ) : (
          <form
            name={formName}
            method="POST"
            data-netlify="true"
            netlify-honeypot="bot-field"
            className="modal-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <input type="hidden" name="form-name" value={formName} />
            <input type="hidden" name="bot-field" value="" />
            {!isSponsor && (
              <input
                type="hidden"
                name="event"
                value={context.preselectEvent ?? `Cohort ${CHAPTER_DATA.brand.cohort}`}
              />
            )}

            <div className="modal-field">
              <label htmlFor="chapter-name">Full name</label>
              <input
                id="chapter-name"
                name="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isSponsor ? 'Aarav Mehta' : 'Zaid Shaikh'}
                disabled={submitting}
              />
            </div>

            <div className="modal-field">
              <label htmlFor="chapter-email">
                {isSponsor ? 'Work email' : 'Student email'}
              </label>
              <input
                id="chapter-email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isSponsor ? 'partnerships@company.com' : 'student@aiktc.ac.in'}
                disabled={submitting}
              />
            </div>

            {isSponsor ? (
              <>
                <div className="modal-field">
                  <label htmlFor="chapter-org">Organization / Community</label>
                  <input
                    id="chapter-org"
                    name="organization"
                    type="text"
                    value={org}
                    onChange={(e) => setOrg(e.target.value)}
                    placeholder="Acme DevTools"
                    disabled={submitting}
                  />
                </div>
                <div className="modal-field">
                  <label htmlFor="chapter-tier">Sponsorship tier</label>
                  <select
                    id="chapter-tier"
                    name="tier"
                    value={tier}
                    onChange={(e) => setTier(e.target.value)}
                    disabled={submitting}
                  >
                    {CHAPTER_DATA.partners.tiers.map((t) => (
                      <option key={t.name} value={t.name}>
                        {t.name} — {t.scope}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <>
                <div className="modal-field">
                  <label htmlFor="chapter-branch">AIKTC Department / Branch</label>
                  <select
                    id="chapter-branch"
                    name="branch"
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    disabled={submitting}
                  >
                    <option value="Computer Engineering">Computer Engineering</option>
                    <option value="AI & Data Science">AI &amp; Data Science</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Electronics & Computer Science">
                      Electronics &amp; Computer Science
                    </option>
                    <option value="Allied Engineering Branch">Allied Engineering Branch</option>
                  </select>
                </div>

                <div className="modal-field">
                  <label htmlFor="chapter-guild">Primary Practice Guild</label>
                  <select
                    id="chapter-guild"
                    name="guild"
                    value={guild}
                    onChange={(e) => setGuild(e.target.value)}
                    disabled={submitting}
                  >
                    {CHAPTER_DATA.guilds.map((g) => (
                      <option key={g.id} value={g.name}>
                        {g.code} · {g.name} ({g.focus})
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {error && (
              <p className="modal-error" role="alert">
                {error}
              </p>
            )}

            <div className="modal-actions">
              <button type="submit" className="btn" disabled={submitting}>
                <span className="inline-flex items-center gap-2">
                  {submitting && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
                  {submitting
                    ? 'Submitting...'
                    : isSponsor
                      ? 'Send inquiry'
                      : 'Submit application'}
                </span>
                <span className="dot" aria-hidden="true">
                  <svg viewBox="0 0 12 12" fill="none">
                    <path
                      d="M4.5 2.5 8 6l-3.5 3.5"
                      stroke="#2b0912"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
