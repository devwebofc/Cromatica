import React, { useCallback, useEffect, useRef, useState } from 'react'
import styles from '../styles.module.css'
import { DEFAULT_NOVELAS, fetchSanityList, safeUrl, TILE_COLORS, TILE_X, TILE_Y } from '../../../script'

interface Novela {
  _id: string
  title: string
  genre?: string
  episodes?: number
  status?: string
  synopsis?: string
  watchUrl?: string
  cover?: string
  /** Ponto de foco da capa definido no Sanity (0 a 1) */
  coverHotspot?: { x?: number; y?: number } | null
}

const pad = (n: number) => String(n).padStart(2, '0')

export const NovelasSection: React.FC = () => {
  const [novelas, setNovelas] = useState<Novela[]>(DEFAULT_NOVELAS)
  const [isDemo, setIsDemo] = useState(true)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)
  // Card com a sinopse aberta (só um por vez)
  const [openId, setOpenId] = useState<string | null>(null)
  const railRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    let mounted = true
    fetchSanityList('novelas')
      .then((res: any) => {
        if (mounted && Array.isArray(res) && res.length > 0) {
          setNovelas(res)
          setIsDemo(false)
        }
      })
      .catch(() => {
        // Mantém DEFAULT_NOVELAS
      })
    return () => {
      mounted = false
    }
  }, [])

  // Habilita/desabilita as setas conforme a posição da faixa de capas
  const updateArrows = useCallback(() => {
    const rail = railRef.current
    if (!rail) return
    setCanPrev(rail.scrollLeft > 4)
    setCanNext(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4)
  }, [])

  useEffect(() => {
    updateArrows()
    window.addEventListener('resize', updateArrows)
    return () => window.removeEventListener('resize', updateArrows)
  }, [novelas, updateArrows])

  const scrollRail = (dir: 1 | -1) => {
    const rail = railRef.current
    if (!rail) return
    const card = rail.querySelector('li')
    const step = card ? card.getBoundingClientRect().width + 16 : rail.clientWidth * 0.8
    rail.scrollBy({ left: dir * step * Math.max(1, Math.floor(rail.clientWidth / step)), behavior: 'smooth' })
  }

  return (
    <section className={styles.nv} id="novelas">
      <div className={`w ${styles.nvh}`}>
        <div>
          <span className={styles.nvKicker}>Em cartaz na Cromática</span>
          <h2>Novelas</h2>
        </div>
        <div className={styles.nvIntro}>
          <p>As histórias em episódios criadas pela Cromática, feitas para assistir no celular.</p>
          {isDemo && <small data-demo>(Conteúdo de teste)</small>}
          <div className={styles.nvNav}>
            <button type="button" aria-label="Novelas anteriores" disabled={!canPrev} onClick={() => scrollRail(-1)}>
              ←
            </button>
            <button type="button" aria-label="Próximas novelas" disabled={!canNext} onClick={() => scrollRail(1)}>
              →
            </button>
          </div>
        </div>
      </div>

      <ul className={styles.nvRail} ref={railRef} onScroll={updateArrows} data-cms="novelas">
        {novelas.map((n, i) => {
          const k = i % 6
          const coverUrl = n.cover && safeUrl(n.cover)
          const watchUrl = n.watchUrl && safeUrl(n.watchUrl)
          const hx = n.coverHotspot?.x ?? 0.5
          const hy = n.coverHotspot?.y ?? 0.5
          const meta = [n.genre, n.episodes ? `${n.episodes} episódios` : null].filter(Boolean).join(' · ')

          const id = n._id || String(i)
          const isOpen = openId === id
          const synopsisId = `nv-sinopse-${id}`

          return (
            <li key={id} style={{ ['--tile-color' as string]: TILE_COLORS[k] }}>
              <article className={`${styles.nvCard} ${isOpen ? styles.nvCardOpen : ''}`}>
                <div className={styles.nvCover} aria-hidden="true">
                  {coverUrl ? (
                    <img
                      src={`${coverUrl}?w=720&auto=format`}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: `${hx * 100}% ${hy * 100}%` }}
                    />
                  ) : (
                    <div
                      className={styles.nvGen}
                      style={{
                        background: `radial-gradient(circle at ${TILE_X[k]}% ${TILE_Y[k]}%, #fff 0, ${TILE_COLORS[k]} 22%, #2a2a2a 62%, #050505 92%)`,
                      }}
                    />
                  )}
                </div>

                <span className={styles.nvNum} aria-hidden="true">
                  {pad(i + 1)}
                </span>
                {n.status && <span className={styles.nvStatus}>{n.status}</span>}

                <div className={styles.nvBody}>
                  {meta && <span className={styles.nvMeta}>{meta}</span>}
                  <h3>{n.title}</h3>
                  {n.synopsis && (
                    <div className={styles.nvSyn} id={synopsisId} aria-hidden={!isOpen}>
                      <p>{n.synopsis}</p>
                    </div>
                  )}
                  <div className={styles.nvActions}>
                    {watchUrl && (
                      <a
                        className={`pill ${styles.nvWatch}`}
                        href={watchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Assistir ${n.title} (abre em nova aba)`}
                      >
                        <span aria-hidden="true">▶</span> Assistir
                      </a>
                    )}
                    {n.synopsis && (
                      <button
                        type="button"
                        className={styles.nvSynBtn}
                        aria-expanded={isOpen}
                        aria-controls={synopsisId}
                        onClick={() => setOpenId(isOpen ? null : id)}
                      >
                        {isOpen ? 'Fechar sinopse' : 'Ver sinopse'}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
