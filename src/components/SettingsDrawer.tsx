import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  CheckCircle2,
  Eye,
  Globe,
  Moon,
  QrCode,
  Shield,
  Sliders,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GoogleSignInButton } from './GoogleSignInButton';

export function SettingsDrawer() {
  const {
    settingsOpen,
    setSettingsOpen,
    language,
    setLanguage,
    accessibility,
    updateAccessibility,
    dataset,
    workspaceConnected,
    workspaceUser,
    workspaceLoading,
    workspaceError,
    connectWorkspace,
    disconnectWorkspace,
    navigate,
  } = useApp();

  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (!settingsOpen) return;
    const shareUrl = window.location.origin;
    QRCode.toDataURL(shareUrl, {
      width: 176,
      margin: 2,
      color: { dark: '#1B6B4A', light: '#FFFFFF' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [settingsOpen]);

  if (!settingsOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[85] flex justify-end bg-black/45 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-label="HealthyLife Settings"
    >
      <button
        type="button"
        aria-label="Close settings backdrop"
        className="flex-1"
        onClick={() => setSettingsOpen(false)}
      />
      <div className="w-full max-w-md bg-white dark:bg-[#131E1A] h-full border-l border-[#DCE7DF] dark:border-neutral-800 shadow-2xl flex flex-col">
        <div className="px-6 py-4 border-b border-[#E3ECE6] dark:border-neutral-800 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#202B25] dark:text-[#EDF4F0]">
              HealthyLife Settings
            </h2>
            <p className="text-xs text-neutral-500">Preferences, accessibility &amp; Workspace sync</p>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            aria-label="Close settings panel"
            className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Language & Theme */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-[#202B25] dark:text-[#EDF4F0] flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#1B6B4A] dark:text-[#79D49A]" />
              Language &amp; Appearance
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-colors ${
                  language === 'en'
                    ? 'border-[#1B6B4A] bg-[#E5F5EA] text-[#1B6B4A] dark:bg-[#1B6B4A]/30 dark:text-[#79D49A]'
                    : 'border-neutral-200 dark:border-neutral-700'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('kn')}
                className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-colors ${
                  language === 'kn'
                    ? 'border-[#1B6B4A] bg-[#E5F5EA] text-[#1B6B4A] dark:bg-[#1B6B4A]/30 dark:text-[#79D49A]'
                    : 'border-neutral-200 dark:border-neutral-700'
                }`}
              >
                ಕನ್ನಡ (Kannada)
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updateAccessibility({ darkMode: false })}
                className={`py-2 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-2 ${
                  !accessibility.darkMode
                    ? 'border-[#1B6B4A] bg-[#E5F5EA] text-[#1B6B4A]'
                    : 'border-neutral-200 dark:border-neutral-700'
                }`}
              >
                <Sun className="w-3.5 h-3.5" /> Light Theme
              </button>
              <button
                type="button"
                onClick={() => updateAccessibility({ darkMode: true })}
                className={`py-2 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-2 ${
                  accessibility.darkMode
                    ? 'border-[#55B77A] bg-[#1B6B4A]/30 text-[#79D49A]'
                    : 'border-neutral-200 dark:border-neutral-700'
                }`}
              >
                <Moon className="w-3.5 h-3.5" /> Dark Theme
              </button>
            </div>
          </section>

          {/* Accessibility Controls */}
          <section className="space-y-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <h3 className="text-sm font-semibold text-[#202B25] dark:text-[#EDF4F0] flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#1B6B4A] dark:text-[#79D49A]" />
              Accessibility Controls
            </h3>
            {(
              [
                { key: 'largeText', label: 'Larger Text', desc: 'Increases base typography for effortless reading' },
                { key: 'highContrast', label: 'High Contrast', desc: 'Enhances visual clarity across charts and cards' },
                { key: 'reducedMotion', label: 'Reduced Motion', desc: 'Disables page transitions and animations' },
              ] as const
            ).map((opt) => (
              <label
                key={opt.key}
                className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#F5F7F5] dark:bg-[#192620] cursor-pointer"
              >
                <div>
                  <div className="text-sm font-medium text-[#202B25] dark:text-[#EDF4F0]">{opt.label}</div>
                  <div className="text-xs text-neutral-500">{opt.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={accessibility[opt.key]}
                  onChange={(e) => updateAccessibility({ [opt.key]: e.target.checked })}
                  className="w-4 h-4 accent-[#1B6B4A]"
                />
              </label>
            ))}
          </section>

          {/* Google Sheets & Google Slides Workspace Status */}
          <section className="space-y-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <h3 className="text-sm font-semibold text-[#202B25] dark:text-[#EDF4F0] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#1B6B4A] dark:text-[#79D49A]" />
              Google Sheets &amp; Slides Integration
            </h3>
            <div className="p-4 rounded-2xl bg-[#F5F7F5] dark:bg-[#192620] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-600 dark:text-neutral-300">Workspace Account</span>
                <span className="font-semibold text-[#1B6B4A] dark:text-[#79D49A]">
                  {workspaceConnected ? 'Connected' : 'Not Signed In'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-600 dark:text-neutral-300">Apps Script Webhook</span>
                <span className="font-medium text-neutral-700 dark:text-neutral-200">
                  {dataset.settings.appsScriptConfigured ? 'Configured on Server' : 'Local Mode + Direct API'}
                </span>
              </div>

              {workspaceConnected && workspaceUser ? (
                <div className="pt-2 border-t border-neutral-200/70 dark:border-neutral-700 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-[#1B6B4A] shrink-0" />
                    <span className="text-xs font-medium truncate">
                      {workspaceUser.email || workspaceUser.displayName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void disconnectWorkspace()}
                    className="text-xs font-medium text-red-600 hover:underline shrink-0"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <div className="pt-1">
                  <GoogleSignInButton
                    onClick={() => void connectWorkspace()}
                    loading={workspaceLoading}
                    label="Sign in with Google"
                  />
                  <p className="text-[11px] text-neutral-500 mt-2">
                    Enables live Google Sheets 7-tab syncing and Google Slides report deck creation.
                  </p>
                </div>
              )}
              {workspaceError && (
                <p className="text-xs text-red-600 dark:text-red-400">{workspaceError}</p>
              )}
            </div>
          </section>

          {/* Community QR Code */}
          <section className="space-y-3 pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <h3 className="text-sm font-semibold text-[#202B25] dark:text-[#EDF4F0] flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#1B6B4A] dark:text-[#79D49A]" />
              Community Access QR Code
            </h3>
            <div className="p-4 rounded-2xl border border-[#DCE7DF] dark:border-neutral-800 flex items-center gap-4">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="QR code to open HealthyLife on mobile"
                  className="w-24 h-24 rounded-lg border border-neutral-100 shrink-0"
                />
              ) : (
                <div className="w-24 h-24 rounded-lg bg-[#E5F5EA] shrink-0" />
              )}
              <div className="text-xs text-neutral-600 dark:text-neutral-300 space-y-1">
                <p className="font-semibold text-[#202B25] dark:text-[#EDF4F0]">
                  Scan to join HealthyLife
                </p>
                <p>
                  Share this QR code during community workshops so participants can complete Pre and Post surveys directly from their phones.
                </p>
              </div>
            </div>
          </section>

          {/* Project & Administrator Information */}
          <section className="space-y-2.5 pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <h3 className="text-sm font-semibold text-[#202B25] dark:text-[#EDF4F0] flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#1B6B4A] dark:text-[#79D49A]" />
              Project &amp; Administrator Information
            </h3>
            <div className="text-xs space-y-1.5 text-neutral-600 dark:text-neutral-300 bg-[#F5F7F5] dark:bg-[#192620] p-4 rounded-2xl">
              <p>
                <strong className="text-[#202B25] dark:text-white">Project:</strong> {dataset.settings.projectName}
              </p>
              <p>
                <strong className="text-[#202B25] dark:text-white">Institution:</strong> {dataset.settings.institutionName}
              </p>
              <p>
                <strong className="text-[#202B25] dark:text-white">Coordinator:</strong> {dataset.settings.coordinatorName}
              </p>
              <p className="pt-1 text-neutral-500">
                Administrator credentials are protected server-side and never exposed in browser code.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSettingsOpen(false);
                navigate('admin');
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-[#1B6B4A] hover:bg-[#15553A] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <Shield className="w-4 h-4" />
              Open Administrator Panel
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
