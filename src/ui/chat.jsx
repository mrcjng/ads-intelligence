import { Fragment } from 'preact';

export const Chat = ({ v }) => (
  <>
    {v.chatOff && (
      <button
        class="chatknopf"
        type="button"
        onClick={v.openChat}
        aria-label="Zahlen befragen"
        title="Zahlen befragen"
        style="position: fixed; right: 6px; bottom: 20px; z-index: 40; display: flex; align-items: center; justify-content: center; width: 52px; height: 52px; padding: 0; border: 0; border-radius: 50%; background: #3B47A8; color: #FFFFFF; cursor: pointer; box-shadow: 0 0 0 2px #FFFFFF, 0 6px 18px rgba(18,38,31,.3)"
      >
        <svg width="24" height="24" viewBox="0 0 22 22" aria-hidden="true">
          <path d="M3 4 H19 V15 H10 L5.5 19 V15 H3 Z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" />
        </svg>
      </button>
    )}
    {v.chat && (
      <div role="dialog" aria-label="Zahlen befragen" style={v.chatBox}>
        <div style="display: flex; flex-direction: column; height: 100%; box-sizing: border-box; overflow: hidden; border-radius: inherit; background: #FFFFFF; color: #10261F">
          <div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 14px 12px 12px 18px; background: #3B47A8; color: #FFFFFF">
            <div style="min-width: 0">
              <div style="font-size: 19px; font-weight: 700; line-height: 1.3">Zahlen befragen</div>
              <div style="font-size: 14px; line-height: 1.4">Aktuelle Auswahl: {v.chatScope}</div>
            </div>
            <button
              type="button"
              onClick={v.closeChat}
              aria-label="Schließen"
              style="flex: none; width: 44px; height: 44px; border: 0; border-radius: 4px; background: transparent; color: #FFFFFF; cursor: pointer; padding: 0"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 4 L16 16 M16 4 L4 16" fill="none" stroke="currentColor" stroke-width="2.4" />
              </svg>
            </button>
          </div>
          <div
            ref={v.msgRef}
            aria-live="polite"
            style="flex: 1 1 auto; min-height: 0; position: relative; overflow-y: auto; padding: 16px 18px; display: flex; flex-direction: column; gap: 14px"
          >
            {v.noMsgs && (
              <p style="margin: 0; font-size: 16px">
                Antworten kommen aus denselben Berechnungen wie der Bericht. Jede nennt ihre Grundlage und lässt sich im Bericht nachprüfen.
              </p>
            )}
            {v.msgs.map((m, i) => (
              <div key={i} style="display: flex; flex-direction: column; gap: 10px">
                <div
                  data-q="1"
                  style="align-self: flex-end; max-width: 85%; padding: 9px 14px; border-radius: 14px 14px 3px 14px; background: #E4E7F8; font-size: 16px; line-height: 1.4"
                >
                  {m.q}
                </div>
                <div style="font-size: 16px; line-height: 1.5">
                  {m.text}
                  {m.hasRows && (
                    <div style="margin-top: 10px; border-top: 1px solid #D5DDD9">
                      {m.rows.map((r, i) => (
                        <div
                          key={i}
                          style="display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 2px 12px; padding: 7px 0; border-bottom: 1px solid #D5DDD9; font-size: 15px; line-height: 1.35"
                        >
                          <span>{r.a}</span>
                          <strong style="text-align: right">{r.b}</strong>
                          <span style="grid-column: 1 / -1; font-size: 13px; color: #51635C; text-align: right">{r.c}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {m.hasBasis && <div style="margin-top: 8px; font-size: 14px; line-height: 1.4; color: #51635C">{m.basis}</div>}
                  {m.hasGo && (
                    <button
                      type="button"
                      onClick={m.go}
                      style="margin-top: 8px; min-height: 44px; padding: 0 14px; border: 1.5px solid #3B47A8; border-radius: 4px; background: transparent; color: #3B47A8; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer"
                    >
                      {m.label}
                    </button>
                  )}
                </div>
              </div>
            ))}
            <div>
              <div style="font-size: 14px; font-weight: 600; color: #51635C">Zum Ausprobieren</div>
              <div style="display: grid; gap: 6px; margin-top: 6px">
                {v.sugg.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={s.go}
                    style="min-height: 44px; padding: 8px 12px; border: 1.5px solid #C5CAE8; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 15px; line-height: 1.35; text-align: left; cursor: pointer"
                  >
                    {s.t}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <form onSubmit={v.send} style="display: flex; gap: 8px; padding: 12px 14px 8px; border-top: 1px solid #D5DDD9">
            <label for="frage" style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%)">
              Frage
            </label>
            <input
              id="frage"
              type="text"
              value={v.input}
              onInput={v.onInput}
              autocomplete="off"
              placeholder="Zum Beispiel: ACOS der Brotdose im Juli"
              style="flex: 1 1 auto; min-width: 0; min-height: 46px; box-sizing: border-box; padding: 0 12px; border: 1.5px solid #8A9B94; border-radius: 4px; background: #FFFFFF; color: #10261F; font: inherit; font-size: 16px"
            />
            <button
              type="submit"
              style="flex: none; min-height: 46px; padding: 0 16px; border: 0; border-radius: 4px; background: #3B47A8; color: #FFFFFF; font: inherit; font-size: 16px; font-weight: 700; cursor: pointer"
            >
              Fragen
            </button>
          </form>
          <p style="margin: 0; padding: 0 14px 12px; font-size: 13px; line-height: 1.4; color: #51635C">
            Der Chat erkennt Stichwörter und rechnet in diesem Browser. Es wird nichts verschickt.
          </p>
        </div>
      </div>
    )}
  </>
);
