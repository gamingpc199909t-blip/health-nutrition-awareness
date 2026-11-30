import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { HOME_SLIDES, UI_COPY } from '../data/content';
import { useApp } from '../context/AppContext';
import { MediaImage } from '../components/MediaImage';

export function HomePage() {
  const { language, isSpeaking, speakText, stopSpeaking } = useApp();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const slide = HOME_SLIDES[index];

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % HOME_SLIDES.length);
    }, 6800);
    return () => clearInterval(timer);
  }, [paused]);

  const goPrev = () => setIndex((prev) => (prev - 1 + HOME_SLIDES.length) % HOME_SLIDES.length);
  const goNext = () => setIndex((prev) => (prev + 1) % HOME_SLIDES.length);

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else {
      speakText(`${slide.headline[language]}. ${slide.message[language]}`);
    }
  };

  return (
    <section
      aria-label="HealthyLife Health Awareness Slideshow"
      className="relative w-full h-[calc(100vh-108px)] md:h-[calc(100vh-4rem)] overflow-hidden bg-[#0E1E16] select-none"
    >
      {/* Full-Screen Animated Slide Backdrop with Ken Burns / Parallax / Fade */}
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id}
          initial={
            slide.transitionStyle === 'parallax'
              ? { opacity: 0, x: 48, scale: 1.04 }
              : slide.transitionStyle === 'zoom'
                ? { opacity: 0, scale: 1.09 }
                : { opacity: 0 }
          }
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={
            slide.transitionStyle === 'parallax'
              ? { opacity: 0, x: -36 }
              : { opacity: 0 }
          }
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <div className="w-full h-full animate-ken-burns">
            <MediaImage
              src={slide.image}
              alt={slide.headline.en}
              fallbackTitle={slide.kicker.en}
              className="w-full h-full object-cover"
            />
          </div>
          {/* Measured editorial contrast scrim ensuring >= 4.5:1 legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#08150F]/92 via-[#0B1D14]/48 to-[#0B1D14]/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08150F]/80 via-[#08150F]/30 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Pure Health Awareness Overlay Content — Zero Module Clutter */}
      <div className="relative z-10 h-full max-w-6xl mx-auto px-6 md:px-12 flex flex-col justify-between py-8 md:py-12">
        {/* Top quiet tagline */}
        <div className="flex items-center justify-between gap-4">
          <div className="text-xs md:text-sm font-medium tracking-wide text-[#E5F5EA]/90">
            {UI_COPY[language].tagline}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSpeak}
              aria-label={isSpeaking ? 'Stop audio narration' : 'Listen to health awareness message'}
              className="px-3.5 py-2 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isSpeaking ? UI_COPY[language].stopReading : UI_COPY[language].readAloud}</span>
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white flex items-center justify-center transition-colors"
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Center-Bottom Animated Awareness Message */}
        <div className="max-w-2xl pb-4 md:pb-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${slide.id}-${language}`}
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4"
            >
              <p className="text-sm font-semibold tracking-wide text-[#79D49A]">
                {String(index + 1).padStart(2, '0')} / {String(HOME_SLIDES.length).padStart(2, '0')} · {slide.kicker[language]}
              </p>

              <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-bold text-white leading-[1.08] tracking-tight">
                {slide.headline[language]}
              </h1>

              <p className="text-base md:text-lg text-[#E5F5EA]/90 leading-relaxed max-w-xl">
                {slide.message[language]}
              </p>

              <p className="pt-1 text-xs md:text-sm font-medium text-[#AEE8C3] tracking-wide">
                {slide.habitCue[language]}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Slide Controls & Indicators */}
        <div className="flex items-center justify-between gap-4 border-t border-white/15 pt-5">
          <div className="flex items-center gap-2" role="tablist" aria-label="Awareness slides">
            {HOME_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={idx === index}
                aria-label={`View slide ${idx + 1}: ${s.kicker.en}`}
                onClick={() => setIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === index ? 'w-10 bg-[#55B77A]' : 'w-2.5 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous awareness slide"
              className="w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-md text-white flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next awareness slide"
              className="w-11 h-11 rounded-full bg-[#1B6B4A] hover:bg-[#55B77A] text-white flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
