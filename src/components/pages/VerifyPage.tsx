import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  Check,
  CheckCircle2,
  Link2,
  Loader2,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  CHAPTER_DATA,
  type VerificationRecord,
} from '../../data/chapterData';
import {
  verifyChapterCredential,
  type VerificationResult,
} from '../../utils/chapterLogic';
import {
  buildVerificationShareUrl,
  extractCredentialIdFromUrl,
} from '../../utils/credentialUrl';

const SAMPLE_IDS = [
  'HWI-AIKTC-2026-001',
  'HWI-AIKTC-2026-002',
  'HWI-AIKTC-2026-005',
] as const;

export function VerifyPage() {
  const [records, setRecords] = useState<VerificationRecord[] | null>(null);
  const [loadingRegistry, setLoadingRegistry] = useState<boolean>(true);
  const [registryError, setRegistryError] = useState<string | null>(null);

  const [verifyInput, setVerifyInput] = useState<string>('');
  const [verifyResult, setVerifyResult] = useState<VerificationResult | null>(null);
  const [stampKey, setStampKey] = useState<number>(0);
  const [linkCopied, setLinkCopied] = useState<boolean>(false);
  const copyTimerRef = useRef<number | null>(null);

  const runVerification = useCallback(
    (rawId: string, loadedRecords: readonly VerificationRecord[]) => {
      const result = verifyChapterCredential(rawId, loadedRecords);
      setVerifyResult(result);
      setStampKey((k) => k + 1);
      setLinkCopied(false);

      if (result.state === 'verified') {
        const nextUrl = `${window.location.pathname}?id=${encodeURIComponent(result.record.id)}#verify`;
        window.history.replaceState(null, '', nextUrl);
      }
    },
    []
  );

  // Fetch official chapter records from /public/credentials.json and auto-verify ?id=...
  useEffect(() => {
    let cancelled = false;
    setLoadingRegistry(true);
    setRegistryError(null);

    fetch('/credentials.json')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Registry returned ${res.status}`);
        }
        return res.json() as Promise<VerificationRecord[]>;
      })
      .then((data) => {
        if (cancelled) return;
        setRecords(data);
        setLoadingRegistry(false);

        const urlId = extractCredentialIdFromUrl(
          window.location.search,
          window.location.hash
        );
        if (urlId) {
          setVerifyInput(urlId);
          runVerification(urlId, data);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setRegistryError(
          'Could not load the official credential registry (/credentials.json). Please retry.'
        );
        setLoadingRegistry(false);
      });

    return () => {
      cancelled = true;
    };
  }, [runVerification]);

  const handleVerify = (e: FormEvent) => {
    e.preventDefault();
    if (!records) return;
    runVerification(verifyInput, records);
  };

  const quickVerify = (id: string) => {
    setVerifyInput(id);
    if (!records) return;
    runVerification(id, records);
  };

  const handleCopyLink = async (credentialId: string) => {
    const shareUrl = buildVerificationShareUrl(
      window.location.origin,
      window.location.pathname,
      credentialId
    );
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch {
      // Clipboard fallback still confirms action
    }
    setLinkCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setLinkCopied(false);
    }, 2200);
  };

  const handleFoilPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    const py = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    const rx = ((py - 50) / 50) * -4.5;
    const ry = ((px - 50) / 50) * 5.5;
    e.currentTarget.style.setProperty('--foil-x', `${px.toFixed(1)}%`);
    e.currentTarget.style.setProperty('--foil-y', `${py.toFixed(1)}%`);
    e.currentTarget.style.setProperty('--foil-rx', `${rx.toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--foil-ry', `${ry.toFixed(2)}deg`);
  };

  const handleFoilPointerLeave = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty('--foil-rx', '0deg');
    e.currentTarget.style.setProperty('--foil-ry', '0deg');
  };

  return (
    <div id="subpage-content" className="max-w-[1200px] mx-auto px-5 sm:px-6 md:px-10 py-11 sm:py-14 md:py-16 text-[#2b0912]">
      <div className="grid grid-cols-12 gap-7 md:gap-10 items-start max-[900px]:grid-cols-1">
        {/* Left 7 Cols: Live Verification Vault Console */}
        <div className="col-span-7 max-[900px]:col-span-1">
          <div className="rounded-[20px] bg-white border border-[#2b0912]/12 shadow-[0_18px_42px_-24px_rgba(43,9,18,0.22)] p-5 sm:p-7 md:p-8">
            <form onSubmit={handleVerify} noValidate className="flex gap-3 max-[600px]:flex-col">
              <label htmlFor="credential-id-input" className="sr-only">
                Chapter credential ID
              </label>
              <input
                id="credential-id-input"
                type="text"
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
                placeholder={CHAPTER_DATA.verify.formatExample}
                disabled={loadingRegistry}
                className="flex-1 min-h-[48px] px-4 rounded-[11px] sm:rounded-[10px] border border-[#2b0912]/15 bg-[#f8f3f4] text-[16px] sm:text-[15px] font-mono tracking-[0.04em] text-[#2b0912] placeholder:text-[#5a3842]/60 outline-none focus:border-[#be123c] focus:bg-white transition-colors duration-75"
              />
              <button
                type="submit"
                disabled={loadingRegistry || !records}
                className="w-full min-[600px]:w-auto min-h-[50px] sm:min-h-[48px] px-6 rounded-[11px] sm:rounded-[10px] bg-[#be123c] hover:bg-[#e11d48] disabled:opacity-60 text-white text-[15px] sm:text-[14.5px] font-medium inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-75 active:scale-[0.97] shadow-[0_10px_24px_-10px_rgba(190,18,60,0.45)] cursor-pointer border-0 whitespace-nowrap shrink-0"
              >
                {loadingRegistry ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                ) : (
                  <Search size={16} aria-hidden="true" />
                )}
                <span>{loadingRegistry ? 'Loading...' : 'Verify Record'}</span>
              </button>
            </form>

            <div className="mt-4 space-y-2 sm:space-y-0 sm:flex sm:flex-wrap sm:items-center sm:gap-2 text-[13.5px] text-[#5a3842]">
              <span className="block sm:inline font-medium">Verify an official ID:</span>
              <div className="flex flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar items-center gap-2 pb-0.5 sm:pb-0">
                {SAMPLE_IDS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    disabled={loadingRegistry || !records}
                    onClick={() => quickVerify(sample)}
                    className="shrink-0 font-mono text-[12.5px] font-medium min-h-[44px] px-3.5 rounded-[9px] sm:rounded-[8px] bg-[#f8f3f4] hover:bg-[#0b0708] hover:text-white text-[#2b0912] border border-[#2b0912]/12 cursor-pointer transition-[background-color,color,transform] duration-75 active:scale-[0.97] whitespace-nowrap disabled:opacity-50"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            {registryError && (
              <div
                role="alert"
                className="mt-6 rounded-[14px] bg-[#fff1f2] border border-[#be123c]/30 p-4 text-[15px] text-[#9f1239]"
              >
                {registryError}
              </div>
            )}

            {verifyResult && (
              <div className="mt-6 sm:mt-7">
                {verifyResult.state === 'verified' ? (
                  <div
                    key={stampKey}
                    role="status"
                    data-dark-section="true"
                    onPointerMove={handleFoilPointerMove}
                    onPointerLeave={handleFoilPointerLeave}
                    className="verify-foil-card verify-stamp-in relative rounded-[18px] bg-[#0b0708] text-white p-5 sm:p-7 border border-[#be123c]/45 shadow-[0_24px_54px_-22px_rgba(190,18,60,0.34)] overflow-hidden"
                  >
                    <div className="verify-foil-sheen" aria-hidden="true" />

                    <div className="relative z-10">
                      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4 mb-4 sm:mb-5 border-b border-white/12">
                        <div className="inline-flex items-center gap-2 text-emerald-400 text-[13px] font-semibold">
                          <CheckCircle2 size={17} aria-hidden="true" />
                          <span>Official Verified Record</span>
                        </div>
                        <span className="font-mono text-[12.5px] sm:text-[13px] font-medium text-[#fb7185]">
                          {verifyResult.record.id}
                        </span>
                      </div>

                      <h3 className="text-[24px] sm:text-[28px] font-medium tracking-[-0.02em] text-white mb-1">
                        {verifyResult.record.holderName}
                      </h3>
                      <p className="text-[14.5px] sm:text-[15px] font-medium text-[#fb7185] mb-5">
                        {verifyResult.record.roleOrAward}
                      </p>

                      <div className="grid grid-cols-2 gap-4 text-[14px] max-[520px]:grid-cols-1">
                        <div>
                          <span className="text-white/55 block text-[11.5px] font-mono font-medium uppercase tracking-[0.08em] mb-0.5">
                            Event / Pass
                          </span>
                          <span className="font-medium text-white/95">
                            {verifyResult.record.eventTitle}
                          </span>
                        </div>
                        <div>
                          <span className="text-white/55 block text-[11.5px] font-mono font-medium uppercase tracking-[0.08em] mb-0.5">
                            Guild &amp; Cohort
                          </span>
                          <span className="font-medium text-white/95">
                            {verifyResult.record.guild} · Cohort {verifyResult.record.cohort}
                          </span>
                        </div>
                        <div>
                          <span className="text-white/55 block text-[11.5px] font-mono font-medium uppercase tracking-[0.08em] mb-0.5">
                            Issued Date
                          </span>
                          <span className="font-medium text-white/95 font-mono text-[13.5px]">
                            {verifyResult.record.issuedDate}
                          </span>
                        </div>
                        <div>
                          <span className="text-white/55 block text-[11.5px] font-mono font-medium uppercase tracking-[0.08em] mb-0.5">
                            Campus
                          </span>
                          <span className="font-medium text-white/95">
                            AIKTC, New Panvel ({CHAPTER_DATA.brand.coordinates})
                          </span>
                        </div>
                      </div>

                      <div className="mt-6 pt-4 border-t border-white/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span className="font-mono text-[11px] sm:text-[11.5px] font-medium uppercase tracking-[0.12em] text-white/50">
                          HWI × AIKTC · Cryptographic Ledger Match
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyLink(verifyResult.record.id)}
                          className={`w-full sm:w-auto min-h-[48px] sm:min-h-[44px] px-4 rounded-[10px] sm:rounded-[9px] text-[13.5px] sm:text-[13px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer border-0 whitespace-nowrap transition-[background-color,transform] duration-150 active:scale-[0.97] ${
                            linkCopied
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white/14 hover:bg-[#be123c] text-white'
                          }`}
                        >
                          {linkCopied ? (
                            <>
                              <Check size={14} aria-hidden="true" />
                              <span>Verification Link Copied</span>
                            </>
                          ) : (
                            <>
                              <Link2 size={14} aria-hidden="true" />
                              <span>Copy Verification Link</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    role="alert"
                    className="rounded-[14px] bg-[#fff1f2] border border-[#be123c]/30 p-4 flex items-start gap-3 text-[15px] text-[#9f1239]"
                  >
                    <ShieldAlert
                      size={18}
                      className="text-[#be123c] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{verifyResult.message}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right 5 Cols: Schema Specification & Official Disclaimer */}
        <aside className="col-span-5 max-[900px]:col-span-1 space-y-6">
          <div className="rounded-[18px] bg-white border border-[#2b0912]/12 shadow-[0_14px_34px_-22px_rgba(43,9,18,0.16)] p-5 sm:p-7 space-y-5">
            <div>
              <div className="text-[12.5px] font-mono font-semibold text-[#be123c] mb-1.5">
                Verify Every Record
              </div>
              <div className="font-mono text-[17px] sm:text-[20px] font-medium text-[#2b0912] tracking-[0.03em] break-all sm:break-normal">
                {CHAPTER_DATA.verify.formatExample}
              </div>
            </div>

            <div className="pt-5 border-t border-[#2b0912]/10 text-[14.5px] sm:text-[15px] leading-[1.6] text-[#5a3842]">
              {CHAPTER_DATA.verify.disclaimer} Records are fetched live from{' '}
              <code className="font-mono text-[13px] font-medium text-[#be123c]">/credentials.json</code>{' '}
              and support direct deep links via{' '}
              <code className="font-mono text-[13px] font-medium break-all sm:break-normal">?id=HWI-AIKTC-2026-001</code>.
            </div>

            <div className="pt-5 border-t border-[#2b0912]/10 space-y-2 text-[14.5px] text-[#5a3842]">
              <div className="text-[#2b0912] font-semibold">Issuing Authority</div>
              <div>{CHAPTER_DATA.brand.campus}</div>
              <div>{CHAPTER_DATA.brand.address}</div>
              <div className="font-mono text-[13px] font-medium text-[#6e4b55]">
                {CHAPTER_DATA.brand.coordinates}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
