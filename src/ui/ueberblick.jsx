import { Fragment } from 'preact';

export const Ueberblick = ({ v }) => (
  <>
    <section id="verlauf" style="background: #FFFFFF; padding: 20px clamp(16px, 5%, 64px) 0">
      <div style="max-width: 1232px; margin: 0 auto">
        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 24px; min-height: 32px; font-size: 15px">
          <span>
            {v.project.name} auf {v.land}. {v.compare}.{v.demo ? ' Muster: Marke, ASINs und Zahlen sind erfunden.' : ''}
          </span>
          {v.any && (
            <button
              type="button"
              onClick={v.reset}
              style="min-height: 32px; padding: 0; border: 0; background: transparent; color: #10261F; font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 4px; cursor: pointer"
            >
              Filter zurücksetzen
            </button>
          )}
        </div>
        <h1 style="margin: 8px 0 0; font-weight: 700; font-size: clamp(28px, 2.6vw, 36px); line-height: 1.12; letter-spacing: -0.024em">Überblick</h1>
        <p style="margin: 8px 0 0; max-width: 42em; font-size: clamp(19px, 1.7vw, 23px); line-height: 1.3; font-weight: 600; letter-spacing: -0.01em; text-wrap: pretty">
          {v.headTitle}.
        </p>
        <p style="margin: 10px 0 0; max-width: 56em; text-wrap: pretty">{v.lead}</p>
        {v.campMode && <p style="margin: 8px 0 0; font-size: 15px; font-weight: 600">{v.campNote}</p>}

        <div role="group" aria-label="Kennzahlen, Auswahl bestimmt den Verlauf" style={v.tileWrap}>
          <div style={v.sumCols}>
            {v.tiles.sum.map((k, i) => (
              <div key={i} style="display: flex; align-items: stretch; gap: 8px; min-width: 0">
                {k.hasOp && (
                  <span style="align-self: center; width: 13px; font-size: 24px; font-weight: 700; line-height: 1; text-align: center">{k.op}</span>
                )}
                <div style="flex: 1 1 auto; min-width: 0">
                  <button type="button" onClick={k.pick} aria-pressed={k.on} style={k.s}>
                    <span style={k.tS}>{k.t}</span>
                    <span style="display: block; font-size: 27px; font-weight: 700; line-height: 33px; letter-spacing: -0.022em; white-space: nowrap">
                      {k.v}
                    </span>
                    {k.hasPrev && (
                      <span style={k.sub}>
                        <span style={k.dStyle}>{k.d}</span> {k.than}
                      </span>
                    )}
                    <span style={k.sub}>{k.ctx}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div style={v.ratCols}>
            {v.tiles.ratio.map((k, i) => (
              <button key={i} type="button" onClick={k.pick} aria-pressed={k.on} style={k.s}>
                <span style={k.tS}>{k.t}</span>
                <span style="display: block; font-size: 27px; font-weight: 700; line-height: 33px; letter-spacing: -0.022em; white-space: nowrap">
                  {k.v}
                </span>
                {k.hasPrev && (
                  <span style={k.sub}>
                    <span style={k.dStyle}>{k.d}</span> {k.than}
                  </span>
                )}
                <span style={k.sub}>{k.ctx}</span>
              </button>
            ))}
          </div>
        </div>
        <p style="margin: 8px 0 0; font-size: 14px; line-height: 19px">
          Was nach Werbung bleibt, trägt noch Gehälter, Miete, Agentur- und Softwaregebühren.
        </p>

        <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 24px; margin: 18px 0 16px">
          <div style="font-size: 15px">
            <strong>{v.c.caption}.</strong> {v.hint}
          </div>
          <div role="group" aria-label="Art der Einflüsse" style="display: flex; flex-wrap: wrap; gap: 8px">
            {v.kinds.map((chip, i) => (
              <button key={i} type="button" onClick={chip.pick} aria-pressed={chip.on} style={chip.s}>
                <span aria-hidden="true" style={chip.dot}></span>
                {chip.t}
              </button>
            ))}
          </div>
        </div>

        <div ref={v.chartRef} style={v.c.wrap} role="group" aria-label="Verlauf mit Einflüssen">
          {v.c.grid.map((g, i) => (
            <Fragment key={i}>
              <div style={g.line}></div>
              <div style={g.lab}>{g.t}</div>
            </Fragment>
          ))}
          <svg style={v.c.svgStyle} viewBox={v.c.vb} aria-hidden="true">
            <path d={v.c.before} fill="#4C7667" />
            <path d={v.c.now} fill="#123A2F" />
          </svg>
          {v.c.hasRef && (
            <>
              <div style={v.ref.line}></div>
              <div style={v.ref.lab}>{v.ref.t}</div>
            </>
          )}
          <div style={v.c.hit} onMouseMove={v.move} onMouseLeave={v.leave} onMouseDown={v.down} onMouseUp={v.up}></div>
          {v.c.flags.map((f, i) => (
            <Fragment key={i}>
              <div style={f.pole}></div>
              <div style={f.poleIn}></div>
              <button type="button" class="flag" onClick={f.pick} aria-pressed={f.pressed} aria-label={f.aria} title={f.aria} style={f.box}>
                {f.pin && <span style={f.inner}>{f.txt}</span>}
                {f.sign && (
                  <span style={f.inner}>
                    <span style="display: block; font-family: 'National Park', 'Schibsted Grotesk', Arial, sans-serif; font-size: 16px; font-weight: 700; line-height: 20px; white-space: nowrap">
                      {f.label}
                    </span>
                    <span style="display: block; font-size: 13px; line-height: 17px; white-space: nowrap">{f.date}</span>
                  </span>
                )}
              </button>
            </Fragment>
          ))}
          {v.c.hasDr && (
            <>
              <div style={v.dr.s}></div>
              <div style={v.dr.l}>{v.dr.t}</div>
            </>
          )}
          {v.c.hasTip && (
            <>
              <div style={v.tip.line}></div>
              <div style={v.tip.dot}></div>
              <div style={v.tip.box}>
                <div style="font-size: 14px">{v.tip.date}</div>
                <div style="font-size: 22px; font-weight: 700; line-height: 1.3">{v.tip.big}</div>
                <div style="font-size: 14px; margin-bottom: 8px">{v.tip.name}</div>
                {v.tip.rows.map((r, i) => (
                  <div key={i} style="display: flex; justify-content: space-between; gap: 10px; font-size: 14px; line-height: 1.5">
                    <span>{r.a}</span>
                    <strong>{r.b}</strong>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
    <section
      id="ereignis"
      class="dark"
      aria-label="Ausgewählter Einfluss"
      style="background: #123A2F; color: #FFFFFF; padding: 0 clamp(16px, 5%, 64px) 52px"
    >
      <div style="max-width: 1232px; margin: 0 auto">
        <div style="position: relative; height: 10px; border-top: 1px solid #F4B8AB; padding-top: 6px">
          <div style="position: relative; height: 10px; overflow: hidden">
            {v.c.strip.map((s, i) => (
              <div key={i} style={s.s}></div>
            ))}
          </div>
        </div>
        <div aria-hidden="true" style="position: relative; height: 22px; margin-top: 14px; font-size: 13px; line-height: 18px; color: #D3E2DB">
          {v.c.ticks.map((k, i) => (
            <span key={i} style={k.s}>
              {k.t}
            </span>
          ))}
        </div>
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px 20px; margin-top: 8px; font-size: 14px; color: #D3E2DB">
          {v.c.keys.map((q, i) => (
            <span key={i} style="display: inline-flex; align-items: center; gap: 8px">
              <span aria-hidden="true" style={`width: 22px; height: 10px; ${q.c}`}></span>
              {q.t}
            </span>
          ))}
        </div>

        {v.c.pins && (
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(250px, 100%), 1fr)); gap: 8px; margin-top: 20px">
            {v.list.map((l, i) => (
              <button key={i} type="button" onClick={l.pick} aria-pressed={l.on} style={l.s}>
                <strong>{l.no}</strong>
                <span>
                  <span style="display: block; font-weight: 600">{l.t}</span>
                  <span style="display: block; font-size: 13px">{l.d}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {v.p.none && (
          <p style="margin: 32px 0 0">In diesem Ausschnitt ist kein Einfluss erfasst. Ein längerer Zeitraum oder weniger Filter zeigen mehr.</p>
        )}
        {v.p.has && (
          <>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 36px 56px; margin-top: 32px; align-items: start">
              <div style="min-width: 0">
                <div style="font-size: 16px; color: #D3E2DB">
                  {v.p.date}, {v.p.who}
                </div>
                <h2 style="margin: 6px 0 0; font-weight: 700; font-size: 29px; line-height: 1.16; letter-spacing: -0.02em; text-wrap: balance">
                  {v.p.title}
                </h2>
                <div style="margin-top: 8px; font-size: 15px; color: #D3E2DB">{v.p.camp}</div>
                <div style="margin-top: 18px; font-weight: 600">{v.p.reasonBy}</div>
                <p style="margin: 4px 0 0; color: #D3E2DB; text-wrap: pretty">{v.p.reason}</p>
                <div style="display: flex; align-items: center; gap: 12px; margin-top: 22px">
                  <button
                    type="button"
                    onClick={v.p.prev}
                    aria-label="Vorheriger Einfluss"
                    style="width: 44px; height: 44px; border-radius: 4px; border: 1.5px solid #8FB3A5; background: transparent; color: #FFFFFF; cursor: pointer; padding: 0"
                  >
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M12.5 4 L6.5 10 L12.5 16" fill="none" stroke="currentColor" stroke-width="2.4" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={v.p.next}
                    aria-label="Nächster Einfluss"
                    style="width: 44px; height: 44px; border-radius: 4px; border: 1.5px solid #8FB3A5; background: transparent; color: #FFFFFF; cursor: pointer; padding: 0"
                  >
                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M7.5 4 L13.5 10 L7.5 16" fill="none" stroke="currentColor" stroke-width="2.4" />
                    </svg>
                  </button>
                  <span style="font-size: 15px; color: #D3E2DB">Einfluss {v.p.pos}</span>
                </div>
              </div>
              <div style="min-width: 0">
                <div style="display: grid; gap: 16px">
                  {v.p.rows.map((r, i) => (
                    <div key={i}>
                      <div style="font-weight: 600; margin-bottom: 5px">{r.t}</div>
                      <div style="display: grid; grid-template-columns: minmax(0, 1fr) 70px; align-items: center; gap: 3px 12px">
                        <div style={r.sa}></div>
                        <div style="text-align: right; font-size: 15px; color: #D3E2DB">{r.a}</div>
                        <div style={r.sb}></div>
                        <div style="text-align: right; font-weight: 700">{r.b}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: 6px 20px; margin-top: 14px; font-size: 14px; color: #D3E2DB">
                  <span style="display: inline-flex; align-items: center; gap: 8px">
                    <span aria-hidden="true" style="width: 22px; height: 10px; background: #8FB3A5"></span>
                    {v.p.la}
                  </span>
                  <span style="display: inline-flex; align-items: center; gap: 8px">
                    <span aria-hidden="true" style="width: 22px; height: 10px; background: #F4B8AB"></span>
                    {v.p.lb}
                  </span>
                </div>
                <p style="margin: 8px 0 0; font-size: 14px; color: #D3E2DB">{v.p.scope}</p>
              </div>
              <div style="min-width: 0" aria-live="polite">
                {v.p.isAd && (
                  <>
                    {v.p.hasSwitch && (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={v.adj}
                        onClick={v.toggle}
                        style="display: flex; align-items: center; gap: 14px; width: 100%; min-height: 48px; padding: 0; margin-bottom: 18px; border: 0; background: transparent; color: #FFFFFF; font: inherit; font-weight: 600; line-height: 1.35; text-align: left; cursor: pointer"
                      >
                        <span aria-hidden="true" style={v.p.track}>
                          <span style={v.p.knob}></span>
                        </span>
                        {v.p.switchLabel}
                      </button>
                    )}
                    {v.p.noSwitch && (
                      <p style="margin: 0 0 18px; color: #D3E2DB">In den verglichenen Tagen lag kein kurzer Einfluss, der dieses Produkt betrifft.</p>
                    )}
                    <div style="display: flex; align-items: center; gap: 12px">
                      {v.p.ja && (
                        <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true" style="flex: none">
                          <circle cx="19" cy="19" r="18" fill="#FFFFFF" />
                          <path d="M10.5 19.5 L16.5 25.5 L28 13" fill="none" stroke="#123A2F" stroke-width="4" />
                        </svg>
                      )}
                      {v.p.nein && (
                        <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true" style="flex: none">
                          <circle cx="19" cy="19" r="18" fill="#FF9E88" />
                          <path d="M12 12 L26 26 M26 12 L12 26" fill="none" stroke="#123A2F" stroke-width="4" />
                        </svg>
                      )}
                      {v.p.offen && (
                        <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true" style="flex: none">
                          <circle cx="19" cy="19" r="16.5" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="6 4.6" />
                          <path d="M11 19 H27" fill="none" stroke="#FFFFFF" stroke-width="3" />
                        </svg>
                      )}
                      <span style="font-family: 'National Park', 'Schibsted Grotesk', Arial, sans-serif; font-weight: 700; font-size: 25px; line-height: 1.1">
                        {v.p.verdict}
                      </span>
                    </div>
                    <div style="margin-top: 10px; font-size: 21px; font-weight: 700">{v.p.amount}</div>
                    <p style="margin: 8px 0 0; color: #D3E2DB; text-wrap: pretty">{v.p.say}</p>
                  </>
                )}
                {v.p.isCase && (
                  <>
                    <div style="font-family: 'National Park', 'Schibsted Grotesk', Arial, sans-serif; font-weight: 700; font-size: 25px; line-height: 1.1">
                      {v.p.verdict}
                    </div>
                    <div style="margin-top: 10px; font-size: 21px; font-weight: 700">{v.p.amount}</div>
                    <p style="margin: 8px 0 0; color: #D3E2DB">{v.p.say}</p>
                    {v.p.hasLinks && (
                      <>
                        <div style="margin-top: 20px; font-weight: 600">Verfälscht den Vergleich bei</div>
                        <div style="display: grid; gap: 10px; margin-top: 10px">
                          {v.p.links.map((k, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={k.go}
                              style="min-height: 44px; padding: 8px 14px; border: 1.5px solid #8FB3A5; border-radius: 4px; background: transparent; color: #FFFFFF; font: inherit; text-align: left; cursor: pointer"
                            >
                              {k.t}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                    {v.p.noLinks && (
                      <p style="margin: 18px 0 0; color: #D3E2DB">Kein Urteil über eine Werbeänderung in diesem Ausschnitt ist davon betroffen.</p>
                    )}
                  </>
                )}
              </div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(145px, 100%), 1fr)); gap: 20px 24px; margin-top: 32px; padding-top: 18px; border-top: 1px solid #4C7667">
              {v.p.cells.map((x, i) => (
                <div key={i} style="min-width: 0">
                  <div style="font-size: 15px; font-weight: 600">{x.t}</div>
                  <div style="margin-top: 2px; font-size: 14px; color: #D3E2DB">{x.a}</div>
                  <div style="font-size: 21px; font-weight: 700; line-height: 1.25">
                    {x.b}{' '}
                    <span style="font-size: 14px">
                      <span style={x.ds}>{x.d}</span>
                    </span>
                  </div>
                  <div style="margin-top: 2px; font-size: 14px; line-height: 1.4; color: #D3E2DB">{x.note}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  </>
);
