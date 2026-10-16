import React from 'react';
import { PRICE_GUIDE } from './seo';

const money = n => new Intl.NumberFormat('en-AU', {style: 'currency', currency: 'AUD', maximumFractionDigits: 2}).format(n);
// Source: owner-confirmed Studio Hire Guide 2026, checked 16 October 2026.
const rates = [
  ['Full studio', 352, 594, 1045, 176],
  ['Lifestyle studio', 275, 456.50, 797.50, 137.50],
  ['Cyclorama wall', 160, 320, 1000, 100],
  ['Upstairs room', 185, 262, 460, 100],
  ['Chroma / green screen', 132, 236.50, 407, 100],
];
const services = {
  'cyclorama-studio-hire-melbourne': {
    title: 'Cyclorama studio hire in Epping, Melbourne', image: '/images/studio-cyclorama.jpg', alt: 'White cyclorama at Nine Lives Studio in Epping',
    intro: 'Create a clean backdrop for fashion, product and campaign photography in our white cyclorama studio in Melbourne’s north.',
    heading: 'A seamless background for your shoot',
    details: ['A 4m × 4m white cyclorama with a continuous sweep.', 'Small props and chairs for styling your session.', 'Hire the cyclorama separately, or choose the full downstairs studio for exclusive access.'],
    planning: 'When hired separately, the lifestyle area may be used by another client. Separate hire is recommended for photography. Keep the cyclorama clean: remove shoes at reception or wear clean soles; soiling or damage incurs a cleaning or repair fee.',
    rate: 'Cyclorama hire starts at $160 + 10% GST for two hours.',
    other: '/green-screen-studio-hire-melbourne', otherLabel: 'Explore green screen studio hire',
  },
  'green-screen-studio-hire-melbourne': {
    title: 'Green screen studio hire in Epping, Melbourne', image: '/images/studio-chroma.jpg', alt: 'Green chroma room at Nine Lives Studio in Epping',
    intro: 'Bring your video, live streaming or virtual-set project to our dedicated green chroma room in Epping, Melbourne.',
    heading: 'Plan your green screen production',
    details: ['A dedicated 5m × 5m green chroma room.', 'A replaceable background for video production and live streaming.', 'Bring your own production equipment; lifestyle area access is excluded.'],
    planning: 'Tell us about your camera setup, lighting needs and crew before booking. Equipment, styling, makeup and catering can be requested with studio hire and are priced separately.',
    rate: 'Green screen hire starts at $132 + 10% GST for two hours.',
    other: '/cyclorama-studio-hire-melbourne', otherLabel: 'Explore cyclorama studio hire',
  },
};
const styles = <style>{`
  .studio-page { max-width:1120px; margin:0 auto; padding:112px 24px 72px; line-height:1.75; }
  .studio-page h1 { font-size:clamp(34px,5vw,60px); line-height:1.12; letter-spacing:-.035em; max-width:900px; margin:24px 0; }
  .studio-page h2 { font-size:28px; line-height:1.25; margin:36px 0 16px; }
  .studio-page p { max-width:780px; margin:16px 0; color:#5a6159; }
  .studio-page ul { padding-left:24px; }
  .studio-page a { text-decoration:underline; text-underline-offset:4px; }
  .studio-page .studio-action { display:inline-block; padding:12px 24px; margin:16px 16px 16px 0; background:#6e7b4d; color:#fff; border-radius:32px; text-decoration:none; }
  .studio-page img { width:100%; max-height:480px; object-fit:cover; border-radius:16px; margin:28px 0; }
  .price-scroll { overflow-x:auto; margin:24px 0; }
  .price-scroll table { width:100%; min-width:620px; border-collapse:collapse; text-align:left; font-variant-numeric:tabular-nums; }
  .price-scroll th,.price-scroll td { padding:16px 12px; border-bottom:1px solid #d6d3c4; white-space:nowrap; }
  .price-scroll thead { background:#e9e7de; }
`}</style>;
export function StudioPage({type}) {
  const service = services[type];
  return <main className="studio-page">{styles}
    <a href="/">Home</a> / Studio hire
    <h1>{service.title}</h1><p>{service.intro}</p>
    <a className="studio-action" href="/#book">Enquire about this space</a><a href="/pricing">View hire prices</a>
    <img src={service.image} alt={service.alt} />
    <h2>{service.heading}</h2><ul>{service.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
    <p>{service.planning}</p><h2>Hire prices and booking</h2><p>{service.rate} Studio hire does not include photography services.</p>
    <p>A $100 booking deposit is required. It is non-refundable if you cancel less than 12 hours before your scheduled booking. Hire time runs from entry until departure.</p>
    <h2>Visit our studio in Melbourne’s north</h2><p>Find us at Unit 12, 30 Willandra Drive, Epping VIC 3076. Two free on-site parking spaces are available. Contact us to discuss access and the requirements of your shoot.</p>
    <a className="studio-action" href="https://wa.me/61468704268">Enquire on WhatsApp</a><a href={service.other}>{service.otherLabel}</a>
  </main>;
}
export function PricingPage() {
  return <main className="studio-page">{styles}<a href="/">Home</a> / Prices
    <h1>Studio hire prices in Epping</h1><p>Compare the spaces at Nine Lives Studio and plan your session in Melbourne’s north. These are studio hire rates; photography is quoted separately.</p>
    <p><strong>All prices are in AUD, plus 10% GST.</strong></p>
    <div className="price-scroll" role="region" aria-label="Studio hire price comparison" tabIndex={0}><table>
      <caption style={{textAlign:'left',paddingBottom:12}}>Studio Hire Guide 2026</caption>
      <thead><tr>{['Space','2 hours','4 hours','8 hours','Extra hour'].map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rates.map(([name,...amounts]) => <tr key={name}><th scope="row">{name}</th>{amounts.map((amount,i) => <td key={i}>{money(amount)}</td>)}</tr>)}</tbody>
    </table></div>
    <h2>What each space includes</h2><ul>
      <li>Full studio: exclusive downstairs access, including the U-shaped cyclorama, paper roll setup, props and styling pieces. Upstairs room excluded.</li>
      <li>Lifestyle studio: natural light, furniture and styling props. Cyclorama excluded.</li>
      <li><a href="/cyclorama-studio-hire-melbourne">Cyclorama wall</a>: white sweep, small props and chairs.</li>
      <li>Upstairs room: natural light, blackout, Wi-Fi, heating, cooling and a table. Podcast facilities are coming soon.</li>
      <li><a href="/green-screen-studio-hire-melbourne">Green screen</a>: bring your own equipment. Lifestyle area excluded.</li>
    </ul>
    <h2>Add-ons and production services</h2><p>Coloured backdrops are $90 per hour + 10% GST as an add-on to studio hire. Seven colours are offered; ask about availability. Equipment, styling, makeup and catering are quoted on request.</p>
    <h2>Deposit and hire time</h2><p>A $100 deposit is required. It is non-refundable if you cancel less than 12 hours before your scheduled booking. Hire time is calculated from entry until departure.</p>
    <p>When the lifestyle area or cyclorama is hired separately, another client may use the other zone. Choose the full downstairs studio for exclusive access.</p>
    <a className="studio-action" href="https://wa.me/61468704268">Enquire about your session</a><a href={PRICE_GUIDE} target="_blank" rel="noopener noreferrer">View the full hire guide (PDF)</a>
  </main>;
}
