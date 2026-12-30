import React, { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { formatIst } from '../data/pmoData';

interface ArtifactItem {
  filename: string;
  title: string;
  sizeBytes: number;
  lastModifiedUtc: string;
  content: string;
}

export const ArtifactsPanel: React.FC = () => {
  const [artifacts, setArtifacts] = useState<ArtifactItem[]>([]);
  const [selectedName, setSelectedName] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/artifacts', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { artifacts: ArtifactItem[] };
        if (active) {
          setArtifacts(data.artifacts || []);
          if (data.artifacts?.[0]) {
            setSelectedName(data.artifacts[0].filename);
          }
        }
      } catch {
        if (active) setError('Unable to load executive artifacts from /artifacts/.');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const selected = artifacts.find((a) => a.filename === selectedName) || artifacts[0];

  if (loading) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-10 text-center text-xs text-[var(--text-muted)]">
        Loading artifacts from /artifacts/…
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[var(--alert-err-bg)] border border-[var(--alert-err-border)] text-[var(--rag-red-text)] p-4 text-xs">
        {error}
      </div>
    );
  }

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
        <div className="p-4">
          <div className="text-xs font-mono font-semibold text-[var(--accent-primary)]">
            /artifacts/ ({artifacts.length} files)
          </div>
          <h2 className="mt-1 font-display text-sm font-bold text-[var(--text-primary)]">
            Executive Governance Pack
          </h2>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Downloadable markdown deliverables aligned to the live Private 5G pilot baseline.
          </p>
        </div>

        {artifacts.map((item) => {
          const active = item.filename === selected?.filename;
          return (
            <button
              key={item.filename}
              type="button"
              onClick={() => setSelectedName(item.filename)}
              className={`w-full text-left p-4 transition-colors cursor-pointer ${
                active ? 'bg-[var(--bg-subtle)]' : 'hover:bg-[var(--bg-hover)]'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <FileText
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
                  }`}
                />
                <div className="min-w-0">
                  <div
                    className={`text-xs font-semibold leading-snug ${
                      active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {item.title}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--text-muted)] truncate">
                    {item.filename} · {(item.sizeBytes / 1024).toFixed(1)} KB
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="lg:col-span-8 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
        {selected && (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
              <div>
                <div className="font-mono text-xs text-[var(--accent-primary)] font-semibold">
                  /artifacts/{selected.filename}
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
                  {selected.title}
                </h3>
                <div className="mt-1 text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                  Updated {formatIst(selected.lastModifiedUtc)} · {(selected.sizeBytes / 1024).toFixed(1)} KB
                </div>
              </div>
              <a
                href={`/api/artifacts/${encodeURIComponent(selected.filename)}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .md</span>
              </a>
            </div>

            <pre className="mt-5 p-5 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed overflow-x-auto max-h-[600px]">
              {selected.content}
            </pre>
          </>
        )}
      </div>
    </section>
  );
};
