import { Fragment } from 'preact';

export const Produkte = ({ v }) => (
  <>
    <section id="produkte" style="padding: 36px clamp(16px, 5%, 64px) 80px">
      <div style="max-width: 1232px; margin: 0 auto">
        <h1 style="margin: 0; font-weight: 700; font-size: clamp(28px, 2.6vw, 36px); line-height: 1.12; letter-spacing: -0.024em">Produkte</h1>
        <p style="margin: 8px 0 0; max-width: 42em; font-size: clamp(19px, 1.7vw, 23px); line-height: 1.3; font-weight: 600; letter-spacing: -0.01em; text-wrap: pretty">
          {v.prHead}
        </p>
        <p style="margin: 12px 0 0; max-width: 48em">
          {v.prevName} Rote Pfeile stehen für eine Verschlechterung, grüne für eine Verbesserung. Der Strich im ACOS-Balken ist der Break-even. Ein
          Klick auf den Namen filtert den ganzen Bericht.
        </p>
        <div style="overflow-x: auto; margin-top: 22px">
          <table class="t" style="width: 100%; min-width: 940px; font-size: 16px; line-height: 22px">
            <thead>
              <tr>
                <th scope="col" style="width: 20%; text-align: left; font-size: 14px; font-weight: 600; color: #51635C">
                  Produkt
                </th>
                <th scope="col" style="width: 12%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                  Umsatz netto
                </th>
                <th scope="col" style="width: 12%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                  Werbekosten
                </th>
                <th scope="col" style="width: 15%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                  ACOS
                </th>
                <th scope="col" style="width: 10%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                  Break-even
                </th>
                <th scope="col" style="width: 9%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                  ROAS
                </th>
                <th scope="col" style="width: 9%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                  TACOS
                </th>
                <th scope="col" style="width: 13%; text-align: right; font-size: 14px; font-weight: 600; color: #51635C">
                  {v.colRes}
                </th>
              </tr>
            </thead>
            <tbody>
              {v.pr.map((r, i) => (
                <tr key={i}>
                  <th scope="row" style="text-align: left; font-weight: 600">
                    <button
                      type="button"
                      onClick={r.pick}
                      style="padding: 0; border: 0; background: transparent; color: #10261F; font: inherit; font-weight: 700; text-align: left; cursor: pointer"
                    >
                      {r.n}
                    </button>
                    <span style="display: block; font-size: 13px; line-height: 17px; font-weight: 400; color: #51635C">{r.asin}</span>
                  </th>
                  <td style="text-align: right">
                    <span aria-hidden="true" style={r.rev.us}>
                      {r.rev.up}
                    </span>
                    {r.rev.a}
                    <span style={r.rev.bs}>{r.rev.b}</span>
                  </td>
                  <td style="text-align: right">
                    {r.ad.a}
                    <span style={r.ad.bs}>{r.ad.b}</span>
                  </td>
                  <td style="text-align: right">
                    <span aria-hidden="true" style={r.acos.us}>
                      {r.acos.up}
                    </span>
                    <span style={r.acosS}>{r.acos.a}</span>
                    <span style="display: flex; align-items: center; gap: 8px">
                      <span aria-hidden="true" style={r.bar}>
                        <span style={r.fill}></span>
                        <span style={r.tick}></span>
                      </span>
                      <span style={r.acos.bs}>{r.acos.b}</span>
                    </span>
                  </td>
                  <td style="text-align: right">{r.be}</td>
                  <td style="text-align: right">
                    <span aria-hidden="true" style={r.roas.us}>
                      {r.roas.up}
                    </span>
                    {r.roas.a}
                    <span style={r.roas.bs}>{r.roas.b}</span>
                  </td>
                  <td style="text-align: right">
                    <span aria-hidden="true" style={r.tacos.us}>
                      {r.tacos.up}
                    </span>
                    {r.tacos.a}
                    <span style={r.tacos.bs}>{r.tacos.b}</span>
                  </td>
                  <td style="text-align: right">
                    <span aria-hidden="true" style={r.res.us}>
                      {r.res.up}
                    </span>
                    <span style={r.resS}>{r.res.a}</span>
                    <span style={r.res.bs}>{r.res.b}</span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" style="text-align: left; font-weight: 700">
                  Gesamt
                </th>
                <td style="text-align: right; font-weight: 700">
                  <span aria-hidden="true" style={v.tot.rev.us}>
                    {v.tot.rev.up}
                  </span>
                  {v.tot.rev.a}
                  <span style={v.tot.rev.bs}>{v.tot.rev.b}</span>
                </td>
                <td style="text-align: right; font-weight: 700">
                  {v.tot.ad.a}
                  <span style={v.tot.ad.bs}>{v.tot.ad.b}</span>
                </td>
                <td style="text-align: right">
                  <span aria-hidden="true" style={v.tot.acos.us}>
                    {v.tot.acos.up}
                  </span>
                  <span style={v.tot.acosS}>{v.tot.acos.a}</span>
                  <span style={v.tot.acos.bs}>{v.tot.acos.b}</span>
                </td>
                <td style="text-align: right; font-weight: 700">{v.tot.be}</td>
                <td style="text-align: right; font-weight: 700">
                  <span aria-hidden="true" style={v.tot.roas.us}>
                    {v.tot.roas.up}
                  </span>
                  {v.tot.roas.a}
                  <span style={v.tot.roas.bs}>{v.tot.roas.b}</span>
                </td>
                <td style="text-align: right; font-weight: 700">
                  <span aria-hidden="true" style={v.tot.tacos.us}>
                    {v.tot.tacos.up}
                  </span>
                  {v.tot.tacos.a}
                  <span style={v.tot.tacos.bs}>{v.tot.tacos.b}</span>
                </td>
                <td style="text-align: right">
                  <span aria-hidden="true" style={v.tot.res.us}>
                    {v.tot.res.up}
                  </span>
                  <span style={v.tot.resS}>{v.tot.res.a}</span>
                  <span style={v.tot.res.bs}>{v.tot.res.b}</span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  </>
);

export const Kampagnen = ({ v }) => (
  <>
    <section id="kampagnen" style="padding: 36px clamp(16px, 5%, 64px) 80px">
      <div style="max-width: 1232px; margin: 0 auto">
        <h1 style="margin: 0; font-weight: 700; font-size: clamp(28px, 2.6vw, 36px); line-height: 1.12; letter-spacing: -0.024em">Kampagnen</h1>
        <p style="margin: 8px 0 0; max-width: 42em; font-size: clamp(19px, 1.7vw, 23px); line-height: 1.3; font-weight: 600; letter-spacing: -0.01em; text-wrap: pretty">
          {v.crHead}
        </p>
        <p style="margin: 12px 0 0; max-width: 48em">
          {v.prevName} Umsatz zählt nur Verkäufe über Anzeigen, Rest ist deren Deckungsbeitrag minus Werbekosten. Ein Klick auf den Spaltenkopf
          sortiert.
        </p>
        <div role="group" aria-label="Gruppieren nach" style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 18px">
          <span style="font-size: 15px; font-weight: 600; margin-right: 6px">Gruppieren nach</span>
          {v.groups.map((g, i) => (
            <button key={i} type="button" onClick={g.pick} aria-pressed={g.on} style={g.s}>
              {g.t}
            </button>
          ))}
        </div>
        {v.noCamps && <p style="margin: 24px 0 0; font-weight: 600">In dieser Auswahl läuft keine Kampagne.</p>}
        <div style="overflow-x: auto; margin-top: 18px">
          <table class="t" style="width: 100%; min-width: 1120px; font-size: 15px; line-height: 21px">
            <thead>
              <tr>
                <th scope="col" aria-sort={v.H.n.aria} style="width: 24%; text-align: left">
                  <button
                    type="button"
                    onClick={v.H.n.sort}
                    style="min-height: 32px; padding: 0; border: 0; background: transparent; font: inherit; font-size: 14px; font-weight: 600; color: #51635C; cursor: pointer"
                  >
                    {v.H.n.t} {v.H.n.arrow}
                  </button>
                </th>
                <th scope="col" aria-sort={v.H.imp.aria} style="width: 8%; text-align: right">
                  <button
                    type="button"
                    onClick={v.H.imp.sort}
                    style="min-height: 32px; padding: 0; border: 0; background: transparent; font: inherit; font-size: 14px; font-weight: 600; color: #51635C; cursor: pointer"
                  >
                    {v.H.imp.t} {v.H.imp.arrow}
                  </button>
                </th>
                <th scope="col" aria-sort={v.H.clk.aria} style="width: 6%; text-align: right">
                  <button
                    type="button"
                    onClick={v.H.clk.sort}
                    style="min-height: 32px; padding: 0; border: 0; background: transparent; font: inherit; font-size: 14px; font-weight: 600; color: #51635C; cursor: pointer"
                  >
                    {v.H.clk.t} {v.H.clk.arrow}
                  </button>
                </th>
                <th scope="col" aria-sort={v.H.ctr.aria} style="width: 7%; text-align: right">
                  <button
                    type="button"
                    onClick={v.H.ctr.sort}
                    style="min-height: 32px; padding: 0; border: 0; background: transparent; font: inherit; font-size: 14px; font-weight: 600; color: #51635C; cursor: pointer"
                  >
                    {v.H.ctr.t} {v.H.ctr.arrow}
                  </button>
                </th>
                <th scope="col" aria-sort={v.H.cpc.aria} style="width: 7%; text-align: right">
                  <button
                    type="button"
                    onClick={v.H.cpc.sort}
                    style="min-height: 32px; padding: 0; border: 0; background: transparent; font: inherit; font-size: 14px; font-weight: 600; color: #51635C; cursor: pointer"
                  >
                    {v.H.cpc.t} {v.H.cpc.arrow}
                  </button>
                </th>
                <th scope="col" aria-sort={v.H.cvr.aria} style="width: 7%; text-align: right">
                  <button
                    type="button"
                    onClick={v.H.cvr.sort}
                    style="min-height: 32px; padding: 0; border: 0; background: transparent; font: inherit; font-size: 14px; font-weight: 600; color: #51635C; cursor: pointer"
                  >
                    {v.H.cvr.t} {v.H.cvr.arrow}
                  </button>
                </th>
                <th scope="col" aria-sort={v.H.ad.aria} style="width: 8%; text-align: right">
                  <button
                    type="button"
                    onClick={v.H.ad.sort}
                    style="min-height: 32px; padding: 0; border: 0; background: transparent; font: inherit; font-size: 14px; font-weight: 600; color: #51635C; cursor: pointer"
                  >
                    {v.H.ad.t} {v.H.ad.arrow}
                  </button>
                </th>
                <th scope="col" aria-sort={v.H.adrev.aria} style="width: 8%; text-align: right">
                  <button
                    type="button"
                    onClick={v.H.adrev.sort}
                    style="min-height: 32px; padding: 0; border: 0; background: transparent; font: inherit; font-size: 14px; font-weight: 600; color: #51635C; cursor: pointer"
                  >
                    {v.H.adrev.t} {v.H.adrev.arrow}
                  </button>
                </th>
                <th scope="col" aria-sort={v.H.acos.aria} style="width: 11%; text-align: right">
                  <button
                    type="button"
                    onClick={v.H.acos.sort}
                    style="min-height: 32px; padding: 0; border: 0; background: transparent; font: inherit; font-size: 14px; font-weight: 600; color: #51635C; cursor: pointer"
                  >
                    {v.H.acos.t} {v.H.acos.arrow}
                  </button>
                </th>
                <th scope="col" aria-sort={v.H.roas.aria} style="width: 6%; text-align: right">
                  <button
                    type="button"
                    onClick={v.H.roas.sort}
                    style="min-height: 32px; padding: 0; border: 0; background: transparent; font: inherit; font-size: 14px; font-weight: 600; color: #51635C; cursor: pointer"
                  >
                    {v.H.roas.t} {v.H.roas.arrow}
                  </button>
                </th>
                <th scope="col" aria-sort={v.H.res.aria} style="width: 8%; text-align: right">
                  <button
                    type="button"
                    onClick={v.H.res.sort}
                    style="min-height: 32px; padding: 0; border: 0; background: transparent; font: inherit; font-size: 14px; font-weight: 600; color: #51635C; cursor: pointer"
                  >
                    {v.H.res.t} {v.H.res.arrow}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {v.cr.map((r, i) => (
                <tr key={i}>
                  <th scope="row" style="text-align: left; font-weight: 600">
                    {r.n}
                    <span style="display: block; font-size: 13px; line-height: 17px; font-weight: 400; color: #51635C">{r.sub}</span>
                  </th>
                  <td style="text-align: right">
                    {r.imp.a}
                    <span style={r.imp.bs}>{r.imp.b}</span>
                  </td>
                  <td style="text-align: right">
                    {r.clk.a}
                    <span style={r.clk.bs}>{r.clk.b}</span>
                  </td>
                  <td style="text-align: right">
                    {r.ctr.a}
                    <span style={r.ctr.bs}>{r.ctr.b}</span>
                  </td>
                  <td style="text-align: right">
                    {r.cpc.a}
                    <span style={r.cpc.bs}>{r.cpc.b}</span>
                  </td>
                  <td style="text-align: right">
                    {r.cvr.a}
                    <span style={r.cvr.bs}>{r.cvr.b}</span>
                  </td>
                  <td style="text-align: right">
                    {r.ad.a}
                    <span style={r.ad.bs}>{r.ad.b}</span>
                  </td>
                  <td style="text-align: right">
                    {r.adrev.a}
                    <span style={r.adrev.bs}>{r.adrev.b}</span>
                  </td>
                  <td style="text-align: right">
                    <span aria-hidden="true" style={r.acos.us}>
                      {r.acos.up}
                    </span>
                    <span style={r.acosS}>{r.acos.a}</span>
                    <span style="display: flex; align-items: center; gap: 8px">
                      <span aria-hidden="true" style={r.bar}>
                        <span style={r.fill}></span>
                        <span style={r.tick}></span>
                      </span>
                      <span style={r.acos.bs}>{r.acos.b}</span>
                    </span>
                  </td>
                  <td style="text-align: right">
                    <span aria-hidden="true" style={r.roas.us}>
                      {r.roas.up}
                    </span>
                    {r.roas.a}
                    <span style={r.roas.bs}>{r.roas.b}</span>
                  </td>
                  <td style="text-align: right">
                    <span aria-hidden="true" style={r.res.us}>
                      {r.res.up}
                    </span>
                    <span style={r.resS}>{r.res.a}</span>
                    <span style={r.res.bs}>{r.res.b}</span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" style="text-align: left; font-weight: 700">
                  Gesamt
                </th>
                <td style="text-align: right">
                  {v.ct.imp.a}
                  <span style={v.ct.imp.bs}>{v.ct.imp.b}</span>
                </td>
                <td style="text-align: right">
                  {v.ct.clk.a}
                  <span style={v.ct.clk.bs}>{v.ct.clk.b}</span>
                </td>
                <td style="text-align: right">
                  {v.ct.ctr.a}
                  <span style={v.ct.ctr.bs}>{v.ct.ctr.b}</span>
                </td>
                <td style="text-align: right">
                  {v.ct.cpc.a}
                  <span style={v.ct.cpc.bs}>{v.ct.cpc.b}</span>
                </td>
                <td style="text-align: right">
                  {v.ct.cvr.a}
                  <span style={v.ct.cvr.bs}>{v.ct.cvr.b}</span>
                </td>
                <td style="text-align: right">
                  {v.ct.ad.a}
                  <span style={v.ct.ad.bs}>{v.ct.ad.b}</span>
                </td>
                <td style="text-align: right">
                  {v.ct.adrev.a}
                  <span style={v.ct.adrev.bs}>{v.ct.adrev.b}</span>
                </td>
                <td style="text-align: right">
                  <span aria-hidden="true" style={v.ct.acos.us}>
                    {v.ct.acos.up}
                  </span>
                  <span style={v.ct.acosS}>{v.ct.acos.a}</span>
                  <span style={v.ct.acos.bs}>{v.ct.acos.b}</span>
                </td>
                <td style="text-align: right">
                  <span aria-hidden="true" style={v.ct.roas.us}>
                    {v.ct.roas.up}
                  </span>
                  {v.ct.roas.a}
                  <span style={v.ct.roas.bs}>{v.ct.roas.b}</span>
                </td>
                <td style="text-align: right">
                  <span aria-hidden="true" style={v.ct.res.us}>
                    {v.ct.res.up}
                  </span>
                  <span style={v.ct.resS}>{v.ct.res.a}</span>
                  <span style={v.ct.res.bs}>{v.ct.res.b}</span>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  </>
);
