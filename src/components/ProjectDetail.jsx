import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight, ExternalLink, FileText, Github, X } from 'lucide-react'
import { useKey, useScrollLock } from '../lib/hooks'
import { EASE, LinkChip } from './ui'
import ProjectVisual from './ProjectVisual'

export default function ProjectDetail({ project: p, onClose }) {
  const panelRef = useRef(null)
  const restoreRef = useRef(null)

  useScrollLock(true)
  useKey('Escape', onClose)

  useEffect(() => {
    restoreRef.current = document.activeElement
    panelRef.current?.focus()
    return () => restoreRef.current?.focus?.()
  }, [])

  // rudimentary focus containment
  const onKeyDown = (e) => {
    if (e.key !== 'Tab') return
    const nodes = panelRef.current?.querySelectorAll('a[href], button:not([disabled])')
    if (!nodes?.length) return
    const first = nodes[0]
    const last = nodes[nodes.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  // Portalled to the body on purpose. main is position:relative with z-10,
  // which makes it a stacking context, so a z-index set in here is only ever
  // compared against main's siblings' — and the header is one of those at
  // z-100. Left in place the nav painted over the panel: on a phone its
  // menu button sat exactly on the close button and swallowed the click.
  return createPortal(
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-0 sm:p-6 lg:p-10">
      <motion.div
        className="absolute inset-0 bg-ink/85 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        onClick={onClose}
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${p.name} details`}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        // Opacity and scale only, so the whole entrance is a compositor
        // transform. The panel used to share a layoutId with the card and
        // morph out of it, which animates the element's box and makes the
        // browser lay out the screenshot and both lists on every frame.
        initial={{ opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.985 }}
        transition={{ duration: 0.26, ease: EASE }}
        // glass-flat, not glass. This pane sits on a scrim that is already
        // blurred and 85% opaque, so a backdrop-filter here would be
        // sampling something nobody can see through — and it measured a
        // 78ms frame as the panel opened, against 18ms without it.
        className="glass-flat relative flex h-full w-full max-w-[1080px] flex-col overflow-hidden outline-none sm:h-auto sm:max-h-[88vh]"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[10px] text-accent">{p.index}</span>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">{p.kicker}</span>
          </div>
          <button onClick={onClose} aria-label="Close" className="icon-btn h-9 w-9">
            <X size={15} strokeWidth={1.7} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {/* A full-width band of a fixed height, with the picture contained
              and centred inside it.

              This used to be aspect-[2/1] under a max-height. Once the cap
              bit, the ratio sized the box from the capped height instead of
              the panel, so the slot came out 756 wide inside a 1080 panel and
              sat against the left edge with the remainder as dead space. A
              fixed height is safe here because contain letterboxes rather
              than crops, so a shot of any ratio still arrives whole. */}
          {/* No veil in here. The wash on the grid is there to stop eight
              interfaces shouting over each other while you scan; once one is
              open, the screenshot is the thing you came to look at. */}
          <ProjectVisual
            kind={p.visual}
            shot={p.shot}
            fit="contain"
            veil={false}
            priority
            sizes="(min-width: 640px) 760px, 92vw"
            className="h-[min(42vh,400px)] w-full"
          />

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, ease: EASE, delay: 0.05 }}
            className="px-5 pb-10 pt-8 sm:px-8 sm:pb-12"
          >
            <h2 className="display text-[clamp(2rem,6vw,4rem)] text-bone">{p.name}</h2>
            <p className="mt-4 max-w-[38ch] font-serif text-xl italic text-accent sm:text-2xl">
              {p.tagline}
            </p>

            <div className="mt-10 grid gap-10 md:grid-cols-12 md:gap-14">
              <div className="md:col-span-7">
                <p className="max-w-[58ch] text-[15px] leading-relaxed text-muted sm:text-base">
                  {p.description}
                </p>
                <ul className="mt-8 border-t border-line">
                  {p.highlights.map((h, i) => (
                    <motion.li
                      key={h}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.34, ease: EASE, delay: 0.1 + i * 0.04 }}
                      className="flex items-start gap-3 border-b border-line py-3.5 text-sm leading-relaxed text-bone/85"
                    >
                      <ArrowUpRight size={14} strokeWidth={1.8} className="mt-0.5 shrink-0 text-accent/70" />
                      {h}
                    </motion.li>
                  ))}
                </ul>
              </div>

              <div className="md:col-span-5">
                <p className="eyebrow">Stack</p>
                <ul className="mt-4 grid grid-cols-2 gap-x-4">
                  {p.stack.map((t, i) => (
                    <motion.li
                      key={t}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.14 + i * 0.03 }}
                      className="border-b border-line py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-bone/80"
                    >
                      {t}
                    </motion.li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap gap-2">
                  {p.github && <LinkChip href={p.github} icon={Github} label="Source" />}
                  {p.site && <LinkChip href={p.site} icon={ExternalLink} label="Visit site" />}
                  {p.paper && <LinkChip href={p.paper} icon={FileText} label="Paper" />}
                  {!p.github && !p.site && !p.paper && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                      Links coming soon
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>,
    document.body
  )
}
