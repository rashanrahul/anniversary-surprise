import { useState, useRef, useEffect, useCallback } from 'react'
import { Heart, Music2, Mail, Sparkles, ChevronDown, VolumeX, Volume2 } from 'lucide-react'

const HEARTS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${5 + Math.random() * 90}%`,
  size: `${0.9 + Math.random() * 1.2}rem`,
  duration: `${7 + Math.random() * 10}s`,
  delay: `${Math.random() * 9}s`,
  char: ['♥', '❤', '💕', '💖', '💗'][i % 5],
}))

const PETALS = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  left: `${5 + Math.random() * 90}%`,
  duration: `${8 + Math.random() * 7}s`,
  delay: `${Math.random() * 11}s`,
  char: ['🌸', '🌹', '🌺', '✿'][i % 4],
}))

const STARS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  top: `${Math.random() * 100}%`,
  left: `${Math.random() * 100}%`,
  size: `${0.35 + Math.random() * 0.7}rem`,
  delay: `${Math.random() * 5}s`,
  duration: `${2 + Math.random() * 3}s`,
}))

function App() {
  const [letterOpen, setLetterOpen] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showHint, setShowHint] = useState(true)
  const [sparkles, setSparkles] = useState([])
  const audioRef = useRef(null)
  const sparkleId = useRef(0)

  /* ── Autoplay + fallback on first interaction ── */
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = 0.45

    const tryPlay = async () => {
      try {
        await audio.play()
        setIsPlaying(true)
        setShowHint(false)
      } catch { /* blocked by browser, wait for interaction */ }
    }
    tryPlay()

    const onInteract = async () => {
      document.removeEventListener('click', onInteract)
      document.removeEventListener('touchstart', onInteract)
      if (!audio.paused) return

      try {
        await audio.play()
        setIsPlaying(true)
        setShowHint(false)
      } catch (error) {
        console.error('Unable to start music after user interaction.', error)
      }
    }
    document.addEventListener('click', onInteract)
    document.addEventListener('touchstart', onInteract)
    return () => {
      document.removeEventListener('click', onInteract)
      document.removeEventListener('touchstart', onInteract)
    }
  }, [])

  const toggleMusic = async () => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
    } else {
      try {
        await audio.play()
        setIsPlaying(true)
        setShowHint(false)
      } catch (e) { console.error(e) }
    }
  }

  /* ── Sparkle cursor trail ── */
  const handleMouseMove = useCallback((e) => {
    if (Math.random() > 0.3) return
    const id = sparkleId.current++
    const chars = ['✨', '💫', '⭐', '✦', '❋', '✿', '❤']
    setSparkles(p => [
      ...p.slice(-18),
      { id, x: e.clientX, y: e.clientY, char: chars[Math.floor(Math.random() * chars.length)] },
    ])
    setTimeout(() => setSparkles(p => p.filter(s => s.id !== id)), 800)
  }, [])

  /* ── Scroll reveal ── */
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const obs = new IntersectionObserver(
      entries => entries.forEach(en => { if (en.isIntersecting) en.target.classList.add('visible') }),
      { threshold: 0.12 }
    )
    els.forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [letterOpen])

  const scrollToLetter = () =>
    document.getElementById('love-letter')?.scrollIntoView({ behavior: 'smooth' })

  return (
    <div
      className="min-h-screen w-full bg-[#0a0208] text-white flex flex-col items-center"
      onMouseMove={handleMouseMove}
    >
      <audio ref={audioRef} src="/our-love-song.mp3" loop />

      {/* Sparkle cursor */}
      {sparkles.map(s => (
        <span key={s.id} className="sparkle-cursor" style={{ left: s.x - 8, top: s.y - 8 }}>
          {s.char}
        </span>
      ))}

      {/* Floating hearts */}
      {HEARTS.map(h => (
        <span
          key={h.id}
          className="heart-particle"
          style={{ left: h.left, fontSize: h.size, animationDuration: h.duration, animationDelay: h.delay }}
        >{h.char}</span>
      ))}

      {/* Rose petals */}
      {PETALS.map(p => (
        <span
          key={p.id}
          className="petal"
          style={{ left: p.left, animationDuration: p.duration, animationDelay: p.delay }}
        >{p.char}</span>
      ))}

      {/* Twinkle stars */}
      {STARS.map(s => (
        <span
          key={s.id}
          className="star"
          style={{ top: s.top, left: s.left, fontSize: s.size, animationDelay: s.delay, animationDuration: s.duration }}
        >✦</span>
      ))}

      {/* ── Music Button (centered top) ── */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-1">
        <button
          onClick={toggleMusic}
          className="flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium text-yellow-300 border border-yellow-500/40 bg-black/60 backdrop-blur-md hover:bg-yellow-500/10 hover:border-yellow-400/70 transition-all duration-300 shadow-xl shadow-black/60"
        >
          {isPlaying ? (
            <>
              <div className="flex items-end gap-[3px] h-5">
                <div className="music-bar" />
                <div className="music-bar" />
                <div className="music-bar" />
                <div className="music-bar" />
              </div>
              <Volume2 size={14} />
              <span>Now Playing</span>
            </>
          ) : (
            <>
              <VolumeX size={14} />
              <span>Play Music</span>
            </>
          )}
        </button>
        {showHint && (
          <p className="text-[10px] text-yellow-400/50 animate-pulse">tap anywhere to start ♪</p>
        )}
      </div>

      {/* ════════════════════════════════
          HERO
      ════════════════════════════════ */}
      <section className="relative min-h-screen w-full flex items-center justify-center text-center px-6 py-24 overflow-hidden">

        {/* Background photo */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `
              linear-gradient(to bottom,
                rgba(10,2,8,0.45) 0%,
                rgba(10,2,8,0.72) 55%,
                rgba(10,2,8,1)    100%
              ),
              url('/images.jpg')
            `,
            filter: 'saturate(1.25) brightness(0.95)',
            transform: 'scale(1.04)',
          }}
        />
        {/* Radial center glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_40%,rgba(180,30,60,0.2),transparent)]" />

        <div className="relative z-10 w-full max-w-4xl flex flex-col items-center">

          {/* Pulse heart icon */}
          <div className="relative mb-8 fade-in-up" style={{ animationDelay: '0.1s' }}>
            <div className="pulse-ring" />
            <div className="pulse-ring" style={{ animationDelay: '0.8s' }} />
            <div className="border-2 border-yellow-500/50 rounded-full p-5 bg-black/30 backdrop-blur-sm">
              <Heart className="text-red-400 heartbeat" size={40} fill="rgba(231,76,60,0.25)" />
            </div>
          </div> <br></br>

          <p className="text-yellow-400/90 tracking-[7px] uppercase text-xs mb-6 fade-in-up" style={{ animationDelay: '0.2s' }}>
            ✦ A Special Surprise For You ✦
          </p>

          <h1
            className="romantic-glow font-bold text-yellow-400 mb-2 fade-in-up"
            style={{ fontSize: 'clamp(3.5rem, 12vw, 8rem)', animationDelay: '0.3s' }}
          >
            Happy
          </h1>
          <h1
            className="font-bold text-white italic mb-7 fade-in-up"
            style={{ fontSize: 'clamp(2.8rem, 9vw, 6.5rem)', animationDelay: '0.4s' }}
          >
            Anniversary
          </h1>

          <div className="flex gap-4 text-3xl text-red-400 mb-7 fade-in-up" style={{ animationDelay: '0.5s' }}>
            {['♥', '♥', '♥'].map((h, i) => (
              <span key={i} className="heartbeat" style={{ animationDelay: `${i * 0.3}s` }}>{h}</span>
            ))}
          </div>

          <p className="text-pink-200 italic mb-5 fade-in-up" style={{ fontSize: 'clamp(1.2rem, 3vw, 1.8rem)', animationDelay: '0.55s' }}>
            To My Lovely Girlfriend
          </p>

          <p className="text-gray-300/90 leading-9 max-w-lg text-center mb-10 fade-in-up" style={{ animationDelay: '0.65s' }}>
            Another year together, another chapter of love.<br />
            Every moment with you is a beautiful memory.<br />
            You are my today and all of my tomorrows.
          </p> <br></br>

          <div className="gradient-btn fade-in-up" style={{ animationDelay: '0.75s' }}>
            <button
              onClick={scrollToLetter}
              className="relative flex items-center gap-3 bg-gradient-to-r from-red-800 via-red-600 to-red-800 hover:from-red-700 hover:to-red-600 text-white px-10 py-4 rounded-full font-semibold text-lg shadow-2xl shadow-red-900/50 transition-all duration-300 hover:scale-105"
            >
              <Heart size={22} fill="white" className="heartbeat" />
              Open My Love Letter
            </button>
          </div> <br></br>

          <p className="text-yellow-200/40 text-sm mt-12 fade-in-up" style={{ animationDelay: '0.85s' }}>
            Made with love, just for you 💕
          </p>

          <div className="mt-7 animate-bounce">
            <ChevronDown className="text-yellow-400/70" size={30} />
          </div>
        </div>
      </section>

      {/* ════════════════════════════════
          PHOTO SHOWCASE
      ════════════════════════════════ */}
      <section className="py-24 px-6 w-full bg-gradient-to-b from-[#0a0208] to-[#160410] flex flex-col items-center text-center overflow-hidden">

        <p className="text-yellow-500/80 tracking-[6px] uppercase text-xs mb-3 reveal">
          ✦ Our Beautiful Moments ✦
        </p>
        <h2 className="text-4xl md:text-5xl text-yellow-400 italic mb-3 reveal">
          Us, Together
        </h2> <br/>
        <p className="text-pink-200/50 mb-14 reveal">
          Every picture tells our beautiful story.
        </p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 w-full max-w-6xl">
          {[
            { src: '/images.jpg', alt: 'A couple walking together in the rain', caption: 'Every step, together' },
            { src: '/images (1).jpg', alt: 'A couple sharing a lantern-lit evening walk', caption: 'Our golden hour' },
            { src: '/images (2).jpg', alt: 'A couple looking up at the flowers beneath a starry sky', caption: 'Under the same sky' },
            { src: '/images (3).jpg', alt: 'A couple holding each other at sunset', caption: 'My favorite place' },
          ].map((photo, i) => (
            <figure
              key={photo.src}
              className="photo-shimmer photo-glow reveal group relative overflow-hidden rounded-2xl border border-yellow-500/30 bg-black/30 shadow-xl shadow-red-950/30"
              style={{ transitionDelay: `${i * 0.12}s` }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <figcaption className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/35 to-transparent px-3 pb-4 pt-12 text-center text-sm italic text-yellow-100 sm:px-4 sm:text-base">
                {photo.caption} <span aria-hidden="true">♥</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <p className="text-yellow-200/80 italic mt-8 text-lg reveal">
          "One photo, a thousand beautiful memories. ❤️"
        </p> <br/>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-5 w-full max-w-xl mt-16 reveal">
          {[
            { num: '365', label: 'Days Together' },
            { num: '∞',   label: 'Love For You'  },
            { num: '1',   label: 'Heart, Yours'  },
          ].map((s, i) => (
            <div key={i} className="glass-card rounded-2xl py-7 px-3 flex flex-col items-center">
              <div className="text-3xl font-bold text-yellow-400 romantic-glow">{s.num}</div>
              <div className="text-pink-200/60 text-xs mt-2 tracking-wide">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════
          LOVE LETTER
      ════════════════════════════════ */}
      <section
        id="love-letter"
        className="pt-36 pb-24 px-5 w-full bg-gradient-to-b from-[#160410] to-[#260818] flex flex-col items-center text-center"
      > <br/>
        <p className="text-yellow-500/80 tracking-[6px] uppercase text-xs mb-3 reveal">
          ✦ A Special Surprise For You ✦
        </p>
        <h2 className="text-4xl md:text-5xl text-yellow-400 italic mb-14 reveal">
          A Letter From My Heart
        </h2> <br/>

        {!letterOpen ? (
          <div className="w-full max-w-sm reveal">
            <div
              onClick={() => setLetterOpen(true)}
              className="cursor-pointer group"
            >
              <div className="glass-card rounded-3xl p-12 flex flex-col items-center border border-yellow-500/25 hover:border-yellow-400/55 transition-all duration-500 shadow-2xl shadow-red-950/60">

                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-yellow-400/15 rounded-full blur-2xl animate-pulse" />
                  <Mail size={88} className="relative text-yellow-400 group-hover:scale-110 transition-transform duration-400" />
                </div>

                <div className="flex gap-3 text-3xl text-red-300 mb-5">
                  {['♥', '♥', '♥'].map((h, i) => (
                    <span key={i} className="heartbeat" style={{ animationDelay: `${i * 0.35}s` }}>{h}</span>
                  ))}
                </div>

                <h3 className="text-2xl text-yellow-300 italic mb-2">My Love Letter</h3>
                <p className="text-pink-200/60 text-sm mb-8">A little message, just for you</p>
                  <br/>
                <div className="gradient-btn w-full">
                  <div className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-yellow-500 to-yellow-400 text-red-950 rounded-full px-8 py-3 font-bold shadow-lg shadow-yellow-500/25 group-hover:scale-105 transition-transform duration-300">
                    <Heart size={16} fill="currentColor" />
                    Open Your Surprise
                  </div>
                </div>
              </div>
            </div>
            <p className="text-pink-200/40 mt-7 animate-pulse text-sm">
              ✨ Tap the envelope to reveal your surprise ✨
            </p>
          </div>
        ) : (
          <div className="w-full max-w-2xl bg-gradient-to-b from-[#fff9f0] to-[#ffe8d5] text-[#4a1a28] rounded-3xl p-8 md:p-14 shadow-[0_0_100px_rgba(231,76,60,0.28)] animate-[fadeIn_0.9s_ease] border border-yellow-300/40 flex flex-col items-center">

            <div className="flex gap-3 mb-7">
              {[...Array(3)].map((_, i) => (
                <Heart key={i} size={30} fill="#b91c45" className="text-red-700 heartbeat" style={{ animationDelay: `${i * 0.3}s` }} />
              ))}
            </div>

            <h3 className="text-3xl md:text-4xl italic mb-8 text-[#6b1a2e] text-center">
              My Dearest Love,
            </h3>

            <p className="text-lg leading-10 text-[#5a2030] text-center max-w-lg">
              You are the most beautiful part of my life.<br />
              Every smile of yours makes my world brighter.
              <br /><br />
              Thank you for being beside me, for loving me,<br />
              and for making every ordinary moment special.
              <br /><br />
              I don't just want another anniversary with you.<br />
              I want a lifetime of beautiful memories together.
              <br /><br />
              I love you today, tomorrow and forever.
            </p>

            <div className="flex gap-4 text-4xl text-red-600 my-9">
              {['♥', '♥', '♥'].map((h, i) => (
                <span key={i} className="heartbeat" style={{ animationDelay: `${i * 0.3}s` }}>{h}</span>
              ))}
            </div>

            <h3 className="text-2xl italic text-red-800 mb-9">Forever Yours ❤️</h3>

            <button
              onClick={() => setLetterOpen(false)}
              className="bg-gradient-to-r from-red-800 to-red-600 text-white rounded-full px-9 py-3 hover:from-red-700 hover:to-red-500 transition-all duration-300 hover:scale-105 shadow-lg shadow-red-900/30"
            >
              Close Letter
            </button>
          </div>
        )}
      </section>

      {/* ════════════════════════════════
          MOMENTS CARDS
      ════════════════════════════════ */}
      <section className="py-50 px-6 w-full bg-[#0a0208] flex flex-col items-center text-center">
       <br/>
        <p className="text-yellow-500/80 tracking-[6px] uppercase text-xs mb-3 reveal">
          ✦ What We Share ✦
        </p>
        <h2 className="text-4xl md:text-5xl text-yellow-400 italic mb-14 reveal">
          Our Beautiful Moments
        </h2> <br/>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-7 w-full max-w-5xl">
          {[
            {
              icon: <Heart size={40} className="text-red-400 heartbeat" fill="rgba(231,76,60,0.18)" />,
              title: 'Our Love',
              desc: 'A love story written in the stars, just for us.',
              delay: '0s',
            },
            {
              icon: <Music2 size={40} className="text-yellow-400" />,
              title: 'Our Special Song',
              desc: 'A melody that plays every time I think of you.',
              delay: '0.15s',
            },
            {
              icon: <Sparkles size={40} className="text-pink-400" />,
              title: 'Special Moments',
              desc: 'Celebrating every laugh, every hug, every memory.',
              delay: '0.3s',
            },
          ].map((card, i) => (
            <div
              key={i}
              className="glass-card rounded-2xl p-9 reveal flex flex-col items-center"
              style={{ transitionDelay: card.delay }}
            >
              <div className="mb-5">{card.icon}</div>
              <h3 className="text-xl text-yellow-300 mb-3">{card.title}</h3>
              <p className="text-gray-400/80 text-sm leading-7">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ════════════════════════════════
          FOOTER
      ════════════════════════════════ */}
      <footer className="py-16 px-6 w-full bg-gradient-to-b from-[#0a0208] to-black border-t border-yellow-500/10 flex flex-col items-center text-center">

        <div className="flex gap-4 text-3xl text-red-400 mb-5">
          {['♥', '♥', '♥'].map((h, i) => (
            <span key={i} className="heartbeat" style={{ animationDelay: `${i * 0.4}s` }}>{h}</span>
          ))}
        </div>

        <p className="romantic-glow text-2xl italic text-yellow-400 mb-3">
          Happy Anniversary, My Love
        </p>
        <p className="text-pink-200/40 text-sm mb-3">
          Made with ❤️ just for you · Forever & Always
        </p>
        <a
          href="tel:+94707937390"
          className="text-pink-200/70 text-sm mb-8 transition-colors hover:text-yellow-300"
        >
          Aradhana Invitations : +94 70 793 7390
        </a>

        <div className="flex gap-3">
          {['✦', '✧', '✦', '✧', '✦'].map((s, i) => (
            <span
              key={i}
              className="footer-star"
              style={{ animationDelay: `${i * 0.35}s`, animationDuration: `${2 + i * 0.3}s` }}
            >{s}</span>
          ))}
        </div>
      </footer>

    </div>
  )
}

export default App
