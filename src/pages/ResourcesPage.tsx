import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Download,
  ExternalLink,
  FileText,
  Presentation,
  Printer,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { HEALTH_RESOURCES, type HealthResourceItem } from '../data/content';
import {
  createWorkshopDeckSlides,
  fetchGoogleSlidesPreview,
} from '../services/googleWorkspace';
import { useApp } from '../context/AppContext';
import { GoogleSignInButton } from '../components/GoogleSignInButton';

const RESOURCE_CATEGORIES = [
  'All',
  'Nutrition Guides',
  'Balanced Diet Posters',
  'Yoga Guides',
  'Exercise Guides',
  'Hygiene Posters',
  'Healthy Lifestyle Tips',
  'Educational Videos',
  'Government Health Resources',
  'Downloadable PDFs',
] as const;

export function ResourcesPage() {
  const {
    workspaceConnected,
    workspaceLoading,
    connectWorkspace,
    requestConfirmation,
    isSpeaking,
    speakText,
    stopSpeaking,
    addNotification,
  } = useApp();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<(typeof RESOURCE_CATEGORIES)[number]>('All');
  const [previewItem, setPreviewItem] = useState<HealthResourceItem | null>(null);

  // Google Slides Workshop Creator & Presentation Reader
  const [slidesBusy, setSlidesBusy] = useState(false);
  const [createdDeckUrl, setCreatedDeckUrl] = useState<string | null>(null);
  const [createdDeckId, setCreatedDeckId] = useState<string>('');
  const [inspectId, setInspectId] = useState('');
  const [inspecting, setInspecting] = useState(false);
  const [slidesError, setSlidesError] = useState<string | null>(null);
  const [loadedDeck, setLoadedDeck] = useState<{
    title: string;
    url: string;
    slides: Array<{ index: number; heading: string; text: string }>;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HEALTH_RESOURCES.filter((r) => {
      if (category !== 'All' && r.category !== category) return false;
      if (
        q &&
        !r.title.toLowerCase().includes(q) &&
        !r.summary.toLowerCase().includes(q) &&
        !r.source.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, category]);

  const handleDownloadGuide = (item: HealthResourceItem) => {
    const content = [
      `HealthyLife — ${item.title}`,
      `Category: ${item.category} | Source: ${item.source}`,
      '',
      item.summary,
      '',
      'Key Educational Highlights:',
      ...item.keyPoints.map((kp, i) => `${i + 1}. ${kp}`),
      '',
      item.externalUrl ? `Official Reference: ${item.externalUrl}` : 'Published by HealthyLife Community Health & Nutrition Awareness Platform.',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.id}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCreateWorkshopSlides = () => {
    requestConfirmation({
      title: 'Create Community Workshop Deck in Google Slides?',
      description:
        'This will create a 4-slide educational Google Slides presentation covering Balanced Indian Nutrition, Daily Yoga Safety, and Personal Hygiene for your community sessions.',
      confirmLabel: 'Create Workshop Deck',
      onConfirm: async () => {
        setSlidesBusy(true);
        setSlidesError(null);
        try {
          const res = await createWorkshopDeckSlides();
          setCreatedDeckUrl(res.url);
          setCreatedDeckId(res.presentationId);
          setInspectId(res.presentationId);
          addNotification(
            'Workshop Slides Created',
            'Your HealthyLife Community Workshop deck is ready in Google Slides.',
            'resources'
          );
        } catch (err: unknown) {
          setSlidesError(err instanceof Error ? err.message : 'Unable to create workshop slides.');
        } finally {
          setSlidesBusy(false);
        }
      },
    });
  };

  const handleInspectSlides = async () => {
    if (!inspectId.trim()) {
      setSlidesError('Enter a Google Slides Presentation ID to preview its slides.');
      return;
    }
    setInspecting(true);
    setSlidesError(null);
    try {
      const data = await fetchGoogleSlidesPreview(inspectId);
      setLoadedDeck(data);
    } catch (err: unknown) {
      setSlidesError(err instanceof Error ? err.message : 'Unable to load presentation.');
    } finally {
      setInspecting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F6F8F6] dark:bg-[#0D1512] text-[#202B25] dark:text-[#EDF4F0] pb-20 md:pb-12 px-4 md:px-10 py-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Digital Library Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
              11. Verified Public Health &amp; Education Library
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-bold mt-1">
              Health Education Resources
            </h1>
            <p className="text-sm text-neutral-600 dark:text-neutral-300 mt-1 max-w-2xl">
              Browse official ICMR-NIN, FSSAI, Ministry of AYUSH, and WHO references, download printable handouts, and create or preview Google Slides community workshop decks.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-[#1B6B4A] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides, posters, official links..."
              aria-label="Search health resources"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#131E1A] border border-[#DCE7DF] dark:border-neutral-800 text-sm focus:outline-none focus:border-[#1B6B4A]"
            />
          </div>
        </div>

        {/* Google Slides Community Workshop Studio */}
        <section className="rounded-3xl bg-white dark:bg-[#131E1A] border border-[#DCE7DF] dark:border-neutral-800 p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#1B6B4A] dark:text-[#79D49A] text-xs font-semibold">
                <Presentation className="w-4 h-4" /> Google Slides Workshop Studio
              </div>
              <h2 className="font-display text-xl font-bold">
                Create &amp; Preview Community Awareness Presentations
              </h2>
              <p className="text-xs text-neutral-600 dark:text-neutral-300 max-w-2xl">
                Generate a ready-to-present HealthyLife Community Workshop deck in your Google Slides account or load any presentation by Presentation ID to review its slides inline.
              </p>
            </div>

            {!workspaceConnected ? (
              <GoogleSignInButton
                onClick={() => void connectWorkspace()}
                loading={workspaceLoading}
                label="Sign in with Google"
              />
            ) : (
              <button
                type="button"
                onClick={handleCreateWorkshopSlides}
                disabled={slidesBusy}
                className="px-4 py-2.5 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-xs font-semibold flex items-center gap-2 shrink-0"
              >
                <Presentation className="w-4 h-4" />
                <span>{slidesBusy ? 'Building Slides...' : 'Generate Workshop Slide Deck'}</span>
              </button>
            )}
          </div>

          {workspaceConnected && (
            <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={inspectId}
                onChange={(e) => setInspectId(e.target.value)}
                placeholder="Paste a Google Slides Presentation ID to inspect slides..."
                aria-label="Google Slides Presentation ID"
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-700 font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => void handleInspectSlides()}
                disabled={inspecting}
                className="px-4 py-2 rounded-xl bg-[#E5F5EA] hover:bg-[#D5EEDD] text-[#1B6B4A] text-xs font-semibold shrink-0"
              >
                {inspecting ? 'Loading Slides...' : 'Preview Presentation'}
              </button>
            </div>
          )}

          {createdDeckUrl && (
            <div className="p-3.5 rounded-xl bg-[#E5F5EA]/80 dark:bg-[#1B6B4A]/25 text-xs flex flex-wrap items-center justify-between gap-2">
              <span>
                Workshop Deck ready! Presentation ID:{' '}
                <strong className="font-mono">{createdDeckId}</strong>
              </span>
              <a
                href={createdDeckUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#1B6B4A] dark:text-[#79D49A] underline inline-flex items-center gap-1"
              >
                Open in Google Slides <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {slidesError && (
            <p className="text-xs text-red-600 dark:text-red-400 font-medium">{slidesError}</p>
          )}

          {loadedDeck && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold">{loadedDeck.title}</h3>
                <a
                  href={loadedDeck.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#1B6B4A] underline inline-flex items-center gap-1"
                >
                  Edit in Slides <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {loadedDeck.slides.map((s) => (
                  <div
                    key={s.index}
                    className="p-4 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620] border border-[#DCE7DF] dark:border-neutral-800 space-y-1.5"
                  >
                    <div className="font-mono text-[11px] text-[#1B6B4A] dark:text-[#79D49A]">
                      Slide {s.index}
                    </div>
                    <div className="font-display text-sm font-bold line-clamp-2">{s.heading}</div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-300 whitespace-pre-line line-clamp-4">
                      {s.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Category Filter Bar */}
        <div className="flex flex-wrap gap-1.5">
          {RESOURCE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                category === cat
                  ? 'bg-[#1B6B4A] text-white'
                  : 'bg-white dark:bg-[#131E1A] border border-[#DCE7DF] dark:border-neutral-800 text-neutral-700 dark:text-neutral-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Resource Cards Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-[#131E1A] rounded-3xl border border-[#DCE7DF] dark:border-neutral-800 p-10 text-center text-sm text-neutral-500">
            No resources match your filter. Try selecting &ldquo;All&rdquo; categories.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((item) => (
              <motion.article
                key={item.id}
                layout
                className="bg-white dark:bg-[#131E1A] rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="text-xs text-neutral-500">
                    {item.category} · {item.format} · {item.readMinutes}
                  </div>
                  <h3 className="font-display text-lg font-bold leading-snug">{item.title}</h3>
                  <p className="text-xs text-[#1B6B4A] dark:text-[#79D49A] font-medium">
                    {item.source}
                  </p>
                  <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-neutral-100 dark:border-neutral-800">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="px-3.5 py-2 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <BookOpen className="w-3.5 h-3.5" /> Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadGuide(item)}
                    className="px-3 py-2 rounded-xl border border-[#DCE7DF] dark:border-neutral-700 text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Save Copy
                  </button>
                  {item.externalUrl && (
                    <a
                      href={item.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A] hover:underline inline-flex items-center gap-1 ml-auto"
                    >
                      Visit <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Document Preview Drawer */}
      {previewItem && (
        <div
          className="fixed inset-0 z-[85] bg-black/50 backdrop-blur-xs flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.title}
        >
          <button
            type="button"
            aria-label="Close resource preview"
            className="flex-1"
            onClick={() => setPreviewItem(null)}
          />
          <div className="w-full max-w-xl bg-white dark:bg-[#131E1A] h-full p-6 md:p-8 overflow-y-auto flex flex-col justify-between gap-6 border-l border-[#DCE7DF] dark:border-neutral-800">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                  <FileText className="w-4 h-4" />
                  <span>{previewItem.category}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close document preview"
                  className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h2 className="font-display text-2xl md:text-3xl font-bold">{previewItem.title}</h2>
              <p className="text-xs text-neutral-500">
                Source: {previewItem.source} · {previewItem.format}
              </p>
              <p className="text-base text-neutral-700 dark:text-neutral-200 leading-relaxed">
                {previewItem.summary}
              </p>

              <div className="p-5 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620] space-y-3">
                <h3 className="text-xs font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                  Key Community Takeaways
                </h3>
                <ul className="space-y-2 text-sm">
                  {previewItem.keyPoints.map((kp, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-bold text-[#1B6B4A] mt-0.5">
                        0{i + 1}.
                      </span>
                      <span>{kp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-neutral-100 dark:border-neutral-800 no-print">
              <button
                type="button"
                onClick={() => {
                  if (isSpeaking) stopSpeaking();
                  else speakText(`${previewItem.title}. ${previewItem.summary}. ${previewItem.keyPoints.join(' ')}`);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#E5F5EA] text-[#1B6B4A] text-xs font-semibold flex items-center gap-1.5"
              >
                {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span>{isSpeaking ? 'Stop Audio' : 'Read Aloud'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2.5 rounded-xl border border-[#DCE7DF] dark:border-neutral-700 text-xs font-semibold flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" /> Print
              </button>
              <button
                type="button"
                onClick={() => handleDownloadGuide(previewItem)}
                className="px-4 py-2.5 rounded-xl bg-[#1B6B4A] text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Download
              </button>
              {previewItem.externalUrl && (
                <a
                  href={previewItem.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto text-xs font-semibold text-[#1B6B4A] underline inline-flex items-center gap-1"
                >
                  Open Official Site <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
