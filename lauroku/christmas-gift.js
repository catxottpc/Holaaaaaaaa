export const giftArt = '<span class="gift-art" aria-hidden="true"><span class="gift-box"></span><span class="gift-paper"></span><span class="gift-ribbon"></span><span class="gift-bow"><i></i><i></i></span><span class="gift-tag">25</span></span>';

export const christmasReleased = date => date >= 20261225;

export function giftCard({released, opened, solved}) {
  const action = solved ? 'Torna a veure el regal' : opened ? 'Reprèn el cas de Nadal' :
    released ? 'Desembolica el regal' : 'Disponible el 25 de desembre';
  return `<section class="christmas-card" aria-labelledby="gift-heading">
    ${giftArt}
    <div><p class="eyebrow">25 DE DESEMBRE · CAPELLADES</p>
    <h2 id="gift-heading">Un últim regal</h2>
    <p>En Catxott et necessita. En Puig ha fet de les seves.</p>
    <button class="primary" data-action="christmas-gift" ${released?'':'disabled'}>${action}</button></div>
  </section>`;
}
