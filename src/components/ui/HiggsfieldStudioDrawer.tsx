import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Copy,
  Download,
  ExternalLink,
  Film,
  History,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import {
  checkHiggsfieldStatus,
  extractMediaUrl,
  pollHiggsfieldJob,
  submitHiggsfieldGeneration,
  type HiggsfieldMode,
} from '../../services/higgsfieldClient';
import {
  captureShowroomViewport,
  useShowroomStore,
} from '../../store/useShowroomStore';

const MODEL_OPTIONS: Record<
  HiggsfieldMode,
  Array<{ id: string; label: string; badge: string }>
> = {
  image: [
    {
      id: 'higgsfield-ai/soul/v2/standard',
      label: 'Higgsfield Soul v2',
      badge: 'Photoreal Editorial',
    },
    {
      id: 'flux-2/pro',
      label: 'Flux 2 Pro',
      badge: 'Architectural Precision',
    },
  ],
  video: [
    {
      id: 'higgsfield-ai/dop/standard',
      label: 'Higgsfield DoP',
      badge: 'Cinema Camera',
    },
    {
      id: 'seedance/v2/pro',
      label: 'Seedance 2.0 Pro',
      badge: 'Smooth Motion',
    },
    {
      id: 'kling/v2.5/pro',
      label: 'Kling 2.5 Pro',
      badge: 'Showroom Walkthrough',
    },
  ],
};

const LOOK_PRESETS: Array<{
  label: string;
  mode: HiggsfieldMode;
  prompt: string;
}> = [
  {
    label: 'Golden Hour Editorial',
    mode: 'image',
    prompt:
      'Architectural Digest editorial photograph of this luxury interior design showroom, warm golden-hour sunlight casting soft realistic shadows across honed Carrara marble, fluted walnut millwork and oak parquet, ultra photorealistic, 35mm tilt-shift lens',
  },
  {
    label: 'Evening Gala Glow',
    mode: 'image',
    prompt:
      'Luxury interior showroom at twilight, warm 2800K recessed architectural spotlights, glowing backlit marble reception wall and opaline glass pendants, deep emerald lacquer and brushed brass accents, photorealistic architectural photography',
  },
  {
    label: 'Slow Dolly Push-In',
    mode: 'video',
    prompt:
      'Slow stabilized Steadicam dolly push-in through this luxury showroom, warm light reflections gliding smoothly across honed marble, oak wood grain and glass doors, natural architectural photography, 24fps',
  },
  {
    label: 'Kitchen Island Orbit',
    mode: 'video',
    prompt:
      'Smooth cinematic arc camera pan around this luxury modular kitchen island with deep emerald cabinetry, Carrara marble waterfall slab, and hammered brass cookware under warm 3000K pendant lighting',
  },
];

const PROMPT_CHIPS = [
  '+ Carrara marble veining & brushed brass',
  '+ 3000K architectural cove glow',
  '+ Golden-hour window sunbeams',
  '+ 35mm tilt-shift straight verticals',
  '+ Tactile wool bouclé & smoked walnut',
];

function BeforeAfterComparator({
  beforeUrl,
  afterUrl,
}: {
  beforeUrl: string;
  afterUrl: string;
}) {
  const [split, setSplit] = useState(50);

  return (
    <div className="space-y-2">
      <div className="relative h-56 w-full overflow-hidden rounded-xl border border-[#133329]/15 bg-black select-none">
        <img
          src={afterUrl}
          alt="Higgsfield AI Render"
          className="h-full w-full object-cover"
        />
        <div
          className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-[#d4b475]"
          style={{ width: `${split}%` }}
        >
          <img
            src={beforeUrl}
            alt="Showroom Photo"
            className="h-full w-full max-w-none object-cover"
            style={{ width: '440px' }}
          />
        </div>
        <span className="absolute left-2.5 top-2.5 rounded-full bg-black/65 px-2 py-0.5 text-[10px] uppercase tracking-wider text-white">
          Showroom Photo
        </span>
        <span className="absolute right-2.5 top-2.5 rounded-full bg-[#133329]/90 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#d4b475]">
          Higgsfield AI
        </span>
      </div>
      <div className="flex items-center gap-2 text-[10px] text-[#133329]/70">
        <SlidersHorizontal className="h-3 w-3 text-[#b9975b]" />
        <span>Drag to compare Showroom Photo vs AI Render</span>
        <input
          type="range"
          min={5}
          max={95}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          className="ml-auto w-28 accent-[#133329]"
        />
      </div>
    </div>
  );
}

export function HiggsfieldStudioDrawer() {
  const isAiStudioOpen = useShowroomStore((s) => s.isAiStudioOpen);
  const setAiStudioOpen = useShowroomStore((s) => s.setAiStudioOpen);
  const qualityTier = useShowroomStore((s) => s.qualityTier);
  const presetPrompt = useShowroomStore((s) => s.aiStudioPresetPrompt);
  const capturedFrame = useShowroomStore((s) => s.aiStudioCapturedFrame);
  const setCapturedFrame = useShowroomStore((s) => s.setAiStudioCapturedFrame);
  const renderHistory = useShowroomStore((s) => s.aiRenderHistory);
  const addAiRenderRecord = useShowroomStore((s) => s.addAiRenderRecord);

  const [configured, setConfigured] = useState<boolean | null>(null);
  const [checkingConn, setCheckingConn] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);
  const [copiedPromptWeb, setCopiedPromptWeb] = useState(false);
  const [mode, setMode] = useState<HiggsfieldMode>('image');
  const [modelId, setModelId] = useState(MODEL_OPTIONS.image[0].id);
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '4:3' | '1:1' | '9:16'>('16:9');
  const [duration, setDuration] = useState<5 | 10>(5);
  const [prompt, setPrompt] = useState(LOOK_PRESETS[0].prompt);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [jobStatus, setJobStatus] = useState<string | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const pollTimerRef = useRef<number | null>(null);

  const verifyConnection = async () => {
    setCheckingConn(true);
    try {
      const res = await checkHiggsfieldStatus();
      setConfigured(res.configured);
    } catch {
      setConfigured(false);
    } finally {
      setCheckingConn(false);
    }
  };

  useEffect(() => {
    if (!isAiStudioOpen) return;
    verifyConnection();
  }, [isAiStudioOpen]);

  useEffect(() => {
    if (presetPrompt) {
      setPrompt(presetPrompt);
    }
  }, [presetPrompt]);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current !== null) {
        window.clearTimeout(pollTimerRef.current);
      }
    };
  }, []);

  if (!isAiStudioOpen) return null;

  const handleModeSwitch = (nextMode: HiggsfieldMode) => {
    setMode(nextMode);
    setModelId(MODEL_OPTIONS[nextMode][0].id);
  };

  const handleCaptureFrame = () => {
    setErrorMsg(null);
    const dataUrl = captureShowroomViewport();
    if (!dataUrl) {
      setErrorMsg('Switch to Photo Walkthrough mode to capture a showroom frame.');
      return;
    }
    setCapturedFrame(dataUrl);
  };

  const handleAppendChip = (chip: string) => {
    const clean = chip.replace(/^\+\s*/, '');
    if (prompt.toLowerCase().includes(clean.toLowerCase())) return;
    setPrompt((prev) => `${prev.trim().replace(/[,.]+$/, '')}, ${clean}`);
  };

  const handleCopyEnv = async () => {
    try {
      await navigator.clipboard.writeText(
        'HF_API_KEY_ID=your_key_id_here\nHF_API_KEY_SECRET=your_key_secret_here\n'
      );
      setCopiedEnv(true);
      setTimeout(() => setCopiedEnv(false), 2000);
    } catch {
      // Clipboard blocked in some non-HTTPS contexts
    }
  };

  const handleOpenHiggsfieldWeb = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedPromptWeb(true);
      setTimeout(() => setCopiedPromptWeb(false), 2500);
    } catch {
      // ignore clipboard errors
    }
    window.open('https://higgsfield.ai', '_blank', 'noopener,noreferrer');
  };

  const handleGenerate = async () => {
    setErrorMsg(null);
    setOutputUrl(null);
    setIsSubmitting(true);
    setJobStatus('submitting');

    try {
      const job = await submitHiggsfieldGeneration({
        mode,
        modelId,
        prompt,
        aspectRatio,
        duration: mode === 'video' ? duration : undefined,
        capturedImageDataUrl: capturedFrame || undefined,
      });

      const finalizeSuccess = (mediaUrl: string) => {
        setOutputUrl(mediaUrl);
        setJobStatus('completed');
        setIsSubmitting(false);
        addAiRenderRecord({
          id: job.request_id || `hf-${Date.now()}`,
          mode,
          prompt,
          modelId,
          sourceFrame: capturedFrame,
          outputUrl: mediaUrl,
          createdAt: new Date().toLocaleTimeString(),
        });
      };

      const immediateUrl = extractMediaUrl(job);
      if (job.status === 'completed' && immediateUrl) {
        finalizeSuccess(immediateUrl);
        return;
      }

      const pollLoop = async (requestId: string) => {
        try {
          const update = await pollHiggsfieldJob(requestId);
          setJobStatus(update.status);

          if (update.status === 'completed') {
            const media = extractMediaUrl(update);
            if (media) finalizeSuccess(media);
            else setIsSubmitting(false);
            return;
          }
          if (update.status === 'failed') {
            setErrorMsg(update.error || 'Higgsfield generation failed.');
            setIsSubmitting(false);
            return;
          }

          pollTimerRef.current = window.setTimeout(() => pollLoop(requestId), 2500);
        } catch (err) {
          setErrorMsg(err instanceof Error ? err.message : 'Status polling failed');
          setIsSubmitting(false);
        }
      };

      setJobStatus(job.status || 'queued');
      pollTimerRef.current = window.setTimeout(() => pollLoop(job.request_id), 2000);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Generation request failed');
      setJobStatus(null);
      setIsSubmitting(false);
    }
  };

  return (
    <>
        <aside className="fixed right-0 top-16 z-50 flex h-[calc(100dvh-4rem)] w-full max-w-lg flex-col border-l border-[#133329]/15 bg-[#f6f1e9] text-[#18221e] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#133329]/10 bg-[#133329] px-6 py-4 text-[#f6f1e9]">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-[#d4b475]">
              <Sparkles className="h-3 w-3" />
              Higgsfield AI Cinema &amp; Render Lab
            </div>
            <h2 className="font-serif text-2xl font-medium text-white">
              Showroom Studio
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close Higgsfield AI Studio"
            onClick={() => setAiStudioOpen(false)}
            className="rounded-full p-1.5 text-white/80 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Quick Web Export */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#133329]/15 bg-white p-3.5 shadow-sm">
            <div>
              <div className="text-xs font-medium text-[#133329]">
                Higgsfield Web Studio
              </div>
              <div className="text-[11px] text-[#18221e]/60">
                Copy your creative prompt &amp; open higgsfield.ai directly.
              </div>
            </div>
            <button
              type="button"
              onClick={handleOpenHiggsfieldWeb}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#b9975b]/60 bg-[#b9975b]/12 px-3.5 py-2 text-[11px] font-medium text-[#133329] transition hover:bg-[#b9975b] hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {copiedPromptWeb ? 'Prompt Copied!' : 'Copy & Open Web'}
            </button>
          </div>

          {/* Connection Status & 1-Click Setup Helper */}
          <div
            className={`rounded-xl border px-3.5 py-2.5 text-xs ${
              configured === true
                ? 'border-[#133329]/20 bg-[#133329]/8 text-[#133329]'
                : 'border-[#b9975b]/45 bg-[#b9975b]/12 text-[#18221e]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium">
                {configured === null && 'Checking Higgsfield server proxy...'}
                {configured === true && 'Higgsfield Engine Connected (Server-Side Key)'}
                {configured === false && 'API Key Required in .env.local'}
              </span>
              <button
                type="button"
                onClick={verifyConnection}
                disabled={checkingConn}
                className="flex items-center gap-1 rounded-full border border-[#133329]/20 bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#133329] hover:border-[#b9975b]"
              >
                <RefreshCw className={`h-2.5 w-2.5 ${checkingConn ? 'animate-spin' : ''}`} />
                Re-check
              </button>
            </div>
            {configured === false && (
              <div className="mt-2 space-y-2 text-[11px] text-[#18221e]/80">
                <p>
                  Higgsfield API keys live on the separate developer portal (not the regular consumer site):{' '}
                  <a
                    href="https://open.higgsfield.ai"
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#133329] underline"
                  >
                    open.higgsfield.ai
                  </a>{' '}
                  → API Keys → Create Key (requires prepaid API balance). Paste{' '}
                  <code className="rounded bg-white px-1">HF_API_KEY_ID</code> &amp;{' '}
                  <code className="rounded bg-white px-1">HF_API_KEY_SECRET</code> into{' '}
                  <code className="rounded bg-white px-1">.env.local</code> and restart Vite.
                </p>
                <button
                  type="button"
                  onClick={handleCopyEnv}
                  className="inline-flex items-center gap-1 rounded-full bg-[#133329] px-3 py-1 text-[10px] font-medium text-[#f6f1e9]"
                >
                  {copiedEnv ? <Check className="h-3 w-3 text-[#d4b475]" /> : <Copy className="h-3 w-3" />}
                  {copiedEnv ? 'Copied .env.local template' : 'Copy .env.local Template'}
                </button>
              </div>
            )}
          </div>

          {/* Mode Switch */}
          <div className="grid grid-cols-2 gap-2 rounded-full border border-[#133329]/15 bg-white p-1">
            <button
              type="button"
              onClick={() => handleModeSwitch('image')}
              className={`flex items-center justify-center gap-2 rounded-full py-2 text-xs font-medium transition ${
                mode === 'image'
                  ? 'bg-[#133329] text-[#f6f1e9]'
                  : 'text-[#133329]/75 hover:bg-[#133329]/5'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Photoreal Still
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('video')}
              className={`flex items-center justify-center gap-2 rounded-full py-2 text-xs font-medium transition ${
                mode === 'video'
                  ? 'bg-[#133329] text-[#f6f1e9]'
                  : 'text-[#133329]/75 hover:bg-[#133329]/5'
              }`}
            >
              <Film className="h-3.5 w-3.5" />
              Cinema Video Reel
            </button>
          </div>

          {/* Current Showroom Photo Reference */}
          <div className="rounded-xl border border-[#133329]/15 bg-white p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-medium text-[#133329]">
                  Current Showroom Photo Frame
                </div>
                <div className="text-[11px] text-[#18221e]/60">
                  Auto-captured from your current walkthrough photo. Refresh anytime as you scroll.
                </div>
              </div>
              <button
                type="button"
                disabled={qualityTier === '2d'}
                onClick={handleCaptureFrame}
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#133329]/25 px-3 py-1.5 text-xs font-medium text-[#133329] transition hover:bg-[#133329] hover:text-[#f6f1e9] disabled:opacity-40"
              >
                <Camera className="h-3.5 w-3.5" />
                Snap Photo
              </button>
            </div>

            {capturedFrame && (
              <div className="relative mt-3 overflow-hidden rounded-lg border border-[#133329]/10">
                <img
                  src={capturedFrame}
                  alt="Captured showroom photo frame"
                  className="h-36 w-full object-cover"
                />
                <div className="absolute right-2 top-2 flex gap-1.5">
                  <a
                    href={capturedFrame}
                    download="flora-hub-showroom-photo.jpg"
                    className="flex items-center gap-1 rounded-full bg-[#133329]/85 px-2.5 py-0.5 text-[10px] text-[#f6f1e9] hover:bg-[#133329]"
                  >
                    <Download className="h-2.5 w-2.5 text-[#d4b475]" />
                    Save JPG
                  </a>
                  <button
                    type="button"
                    onClick={() => setCapturedFrame(null)}
                    className="rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] text-white hover:bg-black/85"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Curated Model Cards */}
          <div>
            <div className="mb-1.5 text-[10px] uppercase tracking-[0.18em] text-[#133329]/65">
              Select Higgsfield Engine
            </div>
            <div className="grid grid-cols-2 gap-2">
              {MODEL_OPTIONS[mode].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setModelId(opt.id)}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    modelId === opt.id
                      ? 'border-[#133329] bg-[#133329] text-[#f6f1e9]'
                      : 'border-[#133329]/15 bg-white text-[#133329] hover:border-[#b9975b]'
                  }`}
                >
                  <div className="text-xs font-medium">{opt.label}</div>
                  <div
                    className={`text-[10px] ${
                      modelId === opt.id ? 'text-[#d4b475]' : 'text-[#18221e]/55'
                    }`}
                  >
                    {opt.badge}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Look Presets */}
          <div>
            <div className="mb-1.5 text-[10px] uppercase tracking-[0.18em] text-[#133329]/65">
              Showroom Cinema &amp; Lighting Presets
            </div>
            <div className="flex flex-wrap gap-1.5">
              {LOOK_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    handleModeSwitch(preset.mode);
                    setPrompt(preset.prompt);
                  }}
                  className="rounded-full border border-[#133329]/15 bg-white px-3 py-1 text-[11px] text-[#133329] transition hover:border-[#b9975b]"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Model ID, Aspect & Duration */}
          <div className="grid grid-cols-4 gap-2">
            <div className={mode === 'video' ? 'col-span-2' : 'col-span-3'}>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-[#133329]/65">
                Custom Model Slug
              </label>
              <input
                type="text"
                value={modelId}
                onChange={(e) => setModelId(e.target.value)}
                className="w-full rounded-lg border border-[#133329]/15 bg-white px-2.5 py-2 text-xs text-[#133329] focus:border-[#b9975b] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-[#133329]/65">
                Aspect
              </label>
              <select
                value={aspectRatio}
                onChange={(e) =>
                  setAspectRatio(e.target.value as '16:9' | '4:3' | '1:1' | '9:16')
                }
                className="w-full rounded-lg border border-[#133329]/15 bg-white px-2 py-2 text-xs text-[#133329] focus:border-[#b9975b] focus:outline-none"
              >
                <option value="16:9">16:9</option>
                <option value="4:3">4:3</option>
                <option value="1:1">1:1</option>
                <option value="9:16">9:16</option>
              </select>
            </div>
            {mode === 'video' && (
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-[#133329]/65">
                  Length
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value) as 5 | 10)}
                  className="w-full rounded-lg border border-[#133329]/15 bg-white px-2 py-2 text-xs text-[#133329] focus:border-[#b9975b] focus:outline-none"
                >
                  <option value={5}>5 sec</option>
                  <option value={10}>10 sec</option>
                </select>
              </div>
            )}
          </div>

          {/* Prompt + Architectural Modifier Chips */}
          <div>
            <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-[#133329]/65">
              Creative Direction Prompt
            </label>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full rounded-xl border border-[#133329]/15 bg-white p-3 text-xs leading-relaxed text-[#18221e] focus:border-[#b9975b] focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1">
              {PROMPT_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleAppendChip(chip)}
                  className="rounded-full bg-white px-2.5 py-0.5 text-[10px] text-[#133329]/80 border border-[#133329]/10 hover:border-[#b9975b]"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-900">
              {errorMsg}
            </div>
          )}

          {/* Output + Interactive Before/After Comparator */}
          {outputUrl && (
            <div className="space-y-3 rounded-xl border border-[#133329]/15 bg-white p-3.5">
              <div className="flex items-center justify-between text-xs font-medium text-[#133329]">
                <span>Higgsfield Render Ready</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="flex items-center gap-1 text-[#133329] hover:text-[#b9975b]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                    Expand
                  </button>
                  <a
                    href={outputUrl}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="flex items-center gap-1 text-[#b9975b] hover:underline"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                </div>
              </div>

              {mode === 'video' ? (
                <video
                  src={outputUrl}
                  controls
                  autoPlay
                  loop
                  className="w-full rounded-lg"
                />
              ) : capturedFrame ? (
                <BeforeAfterComparator
                  beforeUrl={capturedFrame}
                  afterUrl={outputUrl}
                />
              ) : (
                <img
                  src={outputUrl}
                  alt="Higgsfield AI generated showroom render"
                  className="w-full rounded-lg object-cover"
                />
              )}
            </div>
          )}

          {/* Session Render History */}
          {renderHistory.length > 0 && (
            <div className="space-y-2 border-t border-[#133329]/10 pt-4">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#133329]/65">
                <History className="h-3 w-3" />
                Session Renders ({renderHistory.length})
              </div>
              <div className="grid grid-cols-3 gap-2">
                {renderHistory.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setMode(item.mode);
                      setOutputUrl(item.outputUrl);
                      if (item.sourceFrame) setCapturedFrame(item.sourceFrame);
                    }}
                    className="group relative overflow-hidden rounded-lg border border-[#133329]/15 bg-white text-left"
                  >
                    {item.mode === 'video' ? (
                      <div className="flex h-16 items-center justify-center bg-[#133329] text-[10px] text-[#d4b475]">
                        <Film className="mr-1 h-3 w-3" /> Video
                      </div>
                    ) : (
                      <img
                        src={item.outputUrl}
                        alt="Session render"
                        className="h-16 w-full object-cover transition group-hover:scale-105"
                      />
                    )}
                    <div className="px-1.5 py-1 text-[9px] text-[#18221e]/70 truncate">
                      {item.createdAt}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Submit */}
        <div className="border-t border-[#133329]/10 bg-white/70 px-6 py-4">
          <button
            type="button"
            disabled={isSubmitting || !prompt.trim()}
            onClick={handleGenerate}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#133329] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#f6f1e9] transition hover:bg-[#1e4a3b] disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#d4b475]" />
                <span>Higgsfield: {jobStatus || 'processing'}...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 text-[#d4b475]" />
                <span>
                  Render with Higgsfield {mode === 'video' ? 'Cinema' : 'AI'}
                </span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && outputUrl && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-6 backdrop-blur-md"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-2xl bg-[#133329] p-3 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close fullscreen render"
              onClick={() => setLightboxOpen(false)}
              className="absolute right-5 top-5 z-10 rounded-full bg-black/60 p-2 text-white hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>
            {mode === 'video' ? (
              <video
                src={outputUrl}
                controls
                autoPlay
                loop
                className="max-h-[82vh] w-full rounded-xl"
              />
            ) : (
              <img
                src={outputUrl}
                alt="Fullscreen Higgsfield AI render"
                className="max-h-[82vh] w-full rounded-xl object-contain"
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}
