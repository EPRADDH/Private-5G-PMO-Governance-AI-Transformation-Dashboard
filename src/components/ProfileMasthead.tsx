import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  ExternalLink,
  Mail,
  ShieldCheck,
  X,
} from 'lucide-react';

interface ProfileLinks {
  portfolioUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  email: string;
}

const STORAGE_KEY = 'pmo-profile-masthead-links';

const DEFAULT_LINKS: ProfileLinks = {
  portfolioUrl: '',
  linkedinUrl: '',
  githubUrl: '',
  email: 'pradeep.dhote9@gmail.com',
};

function loadLinks(): ProfileLinks {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ProfileLinks>;
      return {
        portfolioUrl: String(parsed.portfolioUrl ?? ''),
        linkedinUrl: String(parsed.linkedinUrl ?? ''),
        githubUrl: String(parsed.githubUrl ?? ''),
        email: String(parsed.email ?? DEFAULT_LINKS.email),
      };
    }
  } catch {
    // ignore storage failures
  }
  return DEFAULT_LINKS;
}

interface ProfileMastheadProps {
  onOpenPortfolio: () => void;
}

export const ProfileMasthead: React.FC<ProfileMastheadProps> = ({ onOpenPortfolio }) => {
  const [links, setLinks] = useState<ProfileLinks>(() => loadLinks());
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ProfileLinks>(links);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        setEditing(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleSaveLinks = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: ProfileLinks = {
      portfolioUrl: draft.portfolioUrl.trim(),
      linkedinUrl: draft.linkedinUrl.trim(),
      githubUrl: draft.githubUrl.trim(),
      email: draft.email.trim() || DEFAULT_LINKS.email,
    };
    setLinks(cleaned);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    } catch {
      // ignore storage failures
    }
    setEditing(false);
  };

  const openProfileModal = (startEdit = false) => {
    setDraft(links);
    setEditing(startEdit);
    setModalOpen(true);
  };

  const linkBtnClass =
    'inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)] transition-colors whitespace-nowrap shrink-0 cursor-pointer';

  const isSafeHttp = (url: string) => /^https?:\/\//i.test(url);

  return (
    <>
      <div className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] no-print">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left Identity Block */}
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div
              aria-hidden="true"
              className="w-11 h-11 rounded-md bg-[var(--accent-primary)] text-[var(--accent-ink)] font-display text-sm font-bold flex items-center justify-center shrink-0 tracking-wide"
            >
              PD
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <span className="font-display text-base font-bold text-[var(--text-primary)] tracking-tight whitespace-nowrap">
                  Pradeep Dhote
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--text-muted)] border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-2 py-0.5 whitespace-nowrap">
                  <ShieldCheck className="w-3 h-3 text-[var(--rag-green)] shrink-0" aria-hidden="true" />
                  <span>Sanitized Representative Portfolio Model</span>
                </span>
              </div>
              <div className="mt-0.5 text-xs font-semibold text-[var(--text-primary)] leading-snug">
                Project &amp; Program Management
                <span className="mx-1.5 text-[var(--border-strong)]" aria-hidden="true">|</span>
                AI &amp; Digital Transformation
              </div>
              <div className="text-[11px] text-[var(--text-muted)] leading-snug">
                Telecom &amp; Technology Delivery
                <span className="mx-1.5 text-[var(--border-strong)]" aria-hidden="true">|</span>
                PMP® Certified
                <span className="mx-1.5 text-[var(--border-strong)]" aria-hidden="true">|</span>
                Program Governance
                <span className="mx-1.5 text-[var(--border-strong)]" aria-hidden="true">|</span>
                AI Adoption
              </div>
            </div>
          </div>

          {/* Right Action Links */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {links.portfolioUrl && isSafeHttp(links.portfolioUrl) ? (
              <a
                href={links.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={linkBtnClass}
              >
                <span>Portfolio</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={onOpenPortfolio}
                className={linkBtnClass}
              >
                <span>Portfolio</span>
              </button>
            )}

            {links.linkedinUrl && isSafeHttp(links.linkedinUrl) ? (
              <a
                href={links.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={linkBtnClass}
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3 h-3 opacity-65" aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => openProfileModal(true)}
                className={linkBtnClass}
              >
                <span>LinkedIn</span>
              </button>
            )}

            {links.githubUrl && isSafeHttp(links.githubUrl) ? (
              <a
                href={links.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={linkBtnClass}
              >
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3 opacity-65" aria-hidden="true" />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => openProfileModal(true)}
                className={linkBtnClass}
              >
                <span>GitHub</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => openProfileModal(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Contact</span>
            </button>
          </div>
        </div>
      </div>

      {/* Contact & Profile Links Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--backdrop)]"
          onClick={() => {
            setModalOpen(false);
            setEditing(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Contact and profile links"
        >
          <div
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-md bg-[var(--accent-primary)] text-[var(--accent-ink)] font-display text-xs font-bold flex items-center justify-center shrink-0">
                  PD
                </div>
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                    Pradeep Dhote
                  </h2>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    PMP® Certified · Program Governance &amp; AI Transformation
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setEditing(false);
                }}
                aria-label="Close contact dialog"
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!editing ? (
              <div className="mt-5 space-y-4 text-xs">
                <div>
                  <div className="text-[var(--text-muted)] mb-1">Direct Email</div>
                  <div className="flex items-center justify-between gap-2 p-2.5 border border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
                    <span className="font-mono text-[var(--text-primary)] truncate">
                      {links.email}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1 text-[var(--accent-primary)] font-semibold hover:underline whitespace-nowrap cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[var(--rag-green)]" />
                          <span className="text-[var(--rag-green)]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(links);
                      setEditing(true);
                    }}
                    className="inline-flex items-center gap-1.5 text-[var(--accent-primary)] font-medium hover:underline cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Profile Links</span>
                  </button>
                  <a
                    href={`mailto:${links.email}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-primary-hover)]"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send Email</span>
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveLinks} className="mt-5 space-y-3 text-xs">
                <div>
                  <label className="block text-[var(--text-muted)] mb-1">Email Address</label>
                  <input
                    type="email"
                    value={draft.email}
                    onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
                    className="w-full px-3 py-1.5 border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[var(--text-muted)] mb-1">Portfolio URL (optional)</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={draft.portfolioUrl}
                    onChange={(e) => setDraft((p) => ({ ...p, portfolioUrl: e.target.value }))}
                    className="w-full px-3 py-1.5 border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[var(--text-muted)] mb-1">LinkedIn URL</label>
                  <input
                    type="url"
                    placeholder="https://linkedin.com/in/..."
                    value={draft.linkedinUrl}
                    onChange={(e) => setDraft((p) => ({ ...p, linkedinUrl: e.target.value }))}
                    className="w-full px-3 py-1.5 border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[var(--text-muted)] mb-1">GitHub URL</label>
                  <input
                    type="url"
                    placeholder="https://github.com/..."
                    value={draft.githubUrl}
                    onChange={(e) => setDraft((p) => ({ ...p, githubUrl: e.target.value }))}
                    className="w-full px-3 py-1.5 border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--text-primary)] font-mono"
                  />
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-3 py-1.5 border border-[var(--border-strong)] text-[var(--text-secondary)] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 font-semibold bg-[var(--accent-primary)] text-[var(--accent-ink)] cursor-pointer"
                  >
                    Save Links
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
};
