export const giftArt = '<span class="gift-art" aria-hidden="true"><span class="gift-box"></span><span class="gift-paper"></span><span class="gift-ribbon"></span><span class="gift-bow"><i></i><i></i></span><span class="gift-tag">25</span></span>';

// Catalonia uses CET on 25 December (UTC+01:00).
const christmasOpening = Date.parse('2026-12-25T16:00:00+01:00');
export const christmasReleased = (now = new Date()) => now >= christmasOpening;

export function giftCard({released, opened, solved}) {
  const action = solved ? 'Torna a veure el regal' : opened ? 'Reprèn el cas de Nadal' :
    released ? 'Desembolica el regal' : 'Disponible el 25 de desembre a les 16 h';
  return `<section class="christmas-card" aria-labelledby="gift-heading">
    ${giftArt}
    <div><p class="eyebrow">25 DE DESEMBRE · CAPELLADES</p>
    <h2 id="gift-heading">Un últim regal</h2>
    <p>El Puig i el tió</p>
    <button class="primary" data-action="christmas-gift" ${released?'':'disabled'}>${action}</button></div>
  </section>`;
}
