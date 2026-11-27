import { useEffect, useRef, useState } from 'react';
import Hero, { IntroLoader, NaturalIntro, FruitCharacter, RollText } from './Hero.jsx';
import useScrollChoreography from './motion.js';

const A = '/assets/';
const PRODUCTS = [
  { id: 'pineapple', name: 'Crushed Pineapple Sriracha', short: 'Pineapple Sriracha', color: '#b88b3f', fruit: 'fruit-pineapple.webp', heat: 'Sweet heat', description: 'Bright pineapple meets a sriracha kick. Sweet, tangy and ready for whatever’s on the grill.' },
  { id: 'habanero', name: 'Crushed Habanero Garlic', short: 'Habanero Garlic', color: '#e74625', fruit: 'fruit-habanero.webp', heat: 'Bold heat', description: 'A big garlic punch with the bright heat of habanero. A little fire goes a long way.' },
  { id: 'cherry', name: 'Crushed Cherry Garlic', short: 'Cherry Garlic', color: '#ca0033', fruit: 'fruit-cherry.webp', heat: 'Sweet & savory', description: 'Rich cherry flavor and savory garlic. The sweet-and-bold companion your barbecue has been waiting for.' },
  { id: 'peach', name: 'Smoked Peach Chipotle', short: 'Peach Chipotle', color: '#e98a48', fruit: 'fruit-peach.webp', heat: 'Smoky heat', description: 'Juicy peach, smoky chipotle and a whole lot of personality. Slather generously and fire up the grill.' },
];

const QUALITIES = [
  { title: 'No corn syrup', icon: 'no-hfc.svg', text: 'Fruit-forward sweetness. No high fructose corn syrup getting between you and a good sauce.' },
  { title: 'No seed oils', icon: 'no-seed-oils.svg', text: 'Good food starts with good ingredients. We leave the unnecessary oils out and keep the flavor in.' },
  { title: 'No additives', icon: 'no-additives.svg', text: 'No artificial extras. Just the ingredients you came for, cooked into a seriously good sauce.' },
  { title: 'Gluten free', icon: 'gluten-free.svg', text: 'No gluten. No thickening tricks. No drama. Just sauce that plays nice with your diet and acts up on the grill.' },
];

const RECIPES = [
  { title: 'Sauce it your way', image: 'recipe-1.webp', tag: 'A little kitchen inspiration', sauce: 'Crushed Cherry Garlic', steps: ['Start with your favorite grilled vegetables or protein.', 'Brush on Cherry Garlic sauce during the last few minutes of cooking.', 'Serve hot with a little extra sauce on the side.'] },
  { title: 'BBQ chicken skewers', image: 'recipe-2.webp', tag: 'Fire up the grill', sauce: 'Crushed Habanero Garlic', steps: ['Thread bite-sized chicken and vegetables onto skewers.', 'Grill until the chicken is fully cooked, turning regularly.', 'Brush with Habanero Garlic sauce near the end, then rest before serving.'] },
  { title: 'Pineapple rice bowls', image: 'recipe-3.webp', tag: 'Sweet, savory, saucy', sauce: 'Crushed Pineapple Sriracha', steps: ['Cook a bowl of rice and set it aside.', 'Sauté your favorite vegetables with pineapple and a protein of your choice.', 'Toss with Pineapple Sriracha sauce and serve over the rice.'] },
];

const money = n => `$${n.toFixed(2)}`;
const getProduct = id => PRODUCTS.find(p => p.id === id);

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem('bucks-demo-cart') || '[]');
    if (!Array.isArray(saved)) return [];
    const lines = new Map();
    for (const line of saved) {
      if (!line || typeof line !== 'object' || !['single', 'pack'].includes(line.kind) || !Array.isArray(line.bottles) || line.bottles.length !== (line.kind === 'pack' ? 3 : 1) || !line.bottles.every(id => getProduct(id)) || !Number.isInteger(line.quantity) || line.quantity < 1) continue;
      const key = `${line.kind}-${line.bottles.join('-')}`;
      const quantity = Math.min(99, (lines.get(key)?.quantity || 0) + line.quantity);
      lines.set(key, { key, kind: line.kind, bottles: [...line.bottles], quantity });
    }
    return [...lines.values()];
  } catch { return []; }
}

function Arrow({ diagonal = false }) { return <span aria-hidden="true">{diagonal ? '↗' : '→'}</span>; }

function Modal({ title, onClose, children, wide = false, restoreFocusRef }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = restoreFocusRef.current || document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current.showModal();
    ref.current.querySelector('.round-button')?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = oldOverflow;
      const target = [previous, document.querySelector('.header-cart'), document.getElementById('menu-toggle'), document.querySelector('.brand')].find(element => element instanceof HTMLElement && element.isConnected && element.getClientRects().length && !element.matches(':disabled, [inert]'));
      target?.focus({ preventScroll: true });
    };
  }, []);
  function containFocus(event) {
    if (event.key !== 'Tab') return;
    const controls = [...ref.current.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(element => element.getClientRects().length);
    const first = controls[0], last = controls.at(-1);
    if (!first) { event.preventDefault(); return; }
    if (event.shiftKey && (document.activeElement === first || !ref.current.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !ref.current.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
  }
  return <dialog ref={ref} className={`modal ${wide ? 'modal-wide' : ''}`} aria-labelledby="modal-title" onKeyDown={containFocus} onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="modal-inner">
      <div className="modal-heading"><h2 id="modal-title">{title}</h2><button className="round-button" aria-label="Close dialog" onClick={onClose} autoFocus>×</button></div>
      {children}
    </div>
  </dialog>;
}

function BottleGhost() {
  return <svg viewBox="0 0 90 240" aria-hidden="true"><path d="M31 6h28v17l-4 5v30c0 10 21 16 22 34l4 130c0 9-7 12-36 12s-36-3-36-12l4-130c1-18 22-24 22-34V28l-4-5z" /></svg>;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openQuality, setOpenQuality] = useState(0);
  const [selected, setSelected] = useState([]);
  const selectionId = useRef(0);
  const dialogTrigger = useRef(null);
  useScrollChoreography(setOpenQuality);
  const [cart, setCart] = useState(readCart);
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState(null);
  const [email, setEmail] = useState('');
  const [clubSaved, setClubSaved] = useState(false);
  const [splash, setSplash] = useState(true);
  const count = cart.reduce((n, line) => n + line.quantity, 0);
  const total = cart.reduce((n, line) => n + (line.kind === 'pack' ? 24 : 12) * line.quantity, 0);

  useEffect(() => {
    // Safari does not focus buttons on pointer clicks. Remember the opening
    // control explicitly, without replacing it during a dialog's own steps.
    const remember = event => {
      const control = event.target.closest('button, a[href], input, select, textarea, [tabindex]');
      if (control && !control.closest('dialog')) dialogTrigger.current = control;
    };
    const keyboard = event => { if (!event.target.closest('dialog')) dialogTrigger.current = null; };
    document.addEventListener('pointerdown', remember, true);
    document.addEventListener('keydown', keyboard, true);
    return () => { document.removeEventListener('pointerdown', remember, true); document.removeEventListener('keydown', keyboard, true); };
  }, []);

  useEffect(() => { try { localStorage.setItem('bucks-demo-cart', JSON.stringify(cart)); } catch { /* Cart still works for this visit. */ } }, [cart]);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(null), 3500); return () => clearTimeout(timer); }, [notice]);
  useEffect(() => { const timer = setTimeout(() => setSplash(false), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1900); return () => clearTimeout(timer); }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const close = event => { if (event.key === 'Escape') { setMenuOpen(false); document.getElementById('menu-toggle')?.focus(); } };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menuOpen]);

  function announce(text) { setNotice({ text, time: Date.now() }); }
  function addToCart(kind, bottles) {
    const key = `${kind}-${bottles.join('-')}`;
    if (cart.some(line => line.key === key && line.quantity >= 99)) {
      announce('You already have the maximum of 99 of this item in your cart.');
      return;
    }
    setCart(current => {
      const found = current.find(line => line.key === key);
      if (found) return current.map(line => line.key === key ? { ...line, quantity: Math.min(99, line.quantity + 1) } : line);
      return [...current, { key, kind, bottles: [...bottles], quantity: 1 }];
    });
    announce(`${kind === 'pack' ? 'Your three-pack' : getProduct(bottles[0]).name} added to your cart.`);
  }
  function changeQuantity(key, change) { setCart(current => current.map(line => line.key === key ? { ...line, quantity: Math.min(99, line.quantity + change) } : line).filter(line => line.quantity > 0)); }
  function openInfo(kind) { setMenuOpen(false); setDialog({ kind }); }
  function chooseBottle(id) {
    const choice = { id, key: ++selectionId.current };
    setSelected(current => current.length < 3 ? [...current, choice] : current);
  }
  function addPack() {
    if (selected.length !== 3) return;
    addToCart('pack', selected.map(item => item.id));
    setSelected([]);
    setDialog({ kind: 'cart' });
  }
  function saveClub(event) {
    event.preventDefault();
    try {
      localStorage.setItem('bucks-demo-club-email', email);
      setClubSaved(true);
    } catch {
      setClubSaved(false);
      announce('Your browser could not save this address. Nothing was sent.');
    }
  }

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    {splash && <IntroLoader />}
    <header className="site-header" data-ready={!splash}>
      <a className="brand" href="#top" aria-label="Bucks Sauce home" onClick={() => setMenuOpen(false)}><span className="brand-full"><img src={`${A}logo.svg`} alt="Bucks Sauce" width="118" height="142" /></span><span className="brand-antlers" aria-hidden="true"><img src={`${A}antlers.svg`} alt="" width="118" height="142" /></span></a>
      <nav id="main-navigation" className={`nav-links ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        <a href="#shop" onClick={() => setMenuOpen(false)}><RollText>Shop</RollText></a>
        <button onClick={() => openInfo('wholesale')}><RollText>Wholesale</RollText></button>
        <a href="#story" onClick={() => setMenuOpen(false)}><RollText>About</RollText></a>
        <button onClick={() => openInfo('stores')}><RollText>Stores</RollText></button>
        <button onClick={() => openInfo('contact')}><RollText>Contact</RollText></button>
      </nav>
      <a className="header-shop solid-button" href="#shop" onClick={() => setMenuOpen(false)}>Get sauce</a>
      <button className="header-cart" onClick={() => { setMenuOpen(false); setDialog({ kind: 'cart' }); }} aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`}><span className="cart-label">Cart({count})</span><svg className="cart-icon" viewBox="0 0 28 28" aria-hidden="true"><path d="M4 10h20l-3 14H7zM9 11l5-9 5 9M11 14v7M17 14v7" /></svg><span className="cart-badge" aria-hidden="true">{count || ''}</span></button>
      <button id="menu-toggle" className="menu-toggle" aria-controls="main-navigation" aria-expanded={menuOpen} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setMenuOpen(open => !open)}>{menuOpen ? 'Close −' : 'Menu +'}</button>
    </header>

    <main id="main" tabIndex="-1">
      <Hero products={PRODUCTS} ready={!splash} />
      <NaturalIntro />

      <section className="ingredients motion-scene" id="ingredients" aria-label="The good stuff, nothing else"><div className="ingredients-sticky">
        <img className="ingredient-fruit tomato floating" src={`${A}tomato.webp`} alt="" loading="lazy" />
        <img className="ingredient-fruit onion" src={`${A}onion.webp`} alt="" loading="lazy" />
        <img className="ingredient-fruit peach floating" src={`${A}fruit-peach.webp`} alt="" loading="lazy" />
        <img className="ingredient-fruit pineapple" src={`${A}fruit-pineapple.webp`} alt="" loading="lazy" />
        <img className="ingredient-fruit ingredient-cherry" src={`${A}fruit-cherry.webp`} alt="" loading="lazy" /><img className="ingredient-fruit ingredient-pepper" src={`${A}fruit-habanero.webp`} alt="" loading="lazy" />
        <div className="ingredient-accordion">
          {QUALITIES.map((quality, index) => <div className={`quality ${openQuality === index ? 'is-open' : ''}`} key={quality.title}>
            <h2><button aria-expanded={openQuality === index} aria-controls={`quality-panel-${index}`} onClick={() => setOpenQuality(openQuality === index ? null : index)}><span aria-hidden="true">•</span>{quality.title}<span aria-hidden="true">•</span></button></h2>
            <div className="quality-panel" id={`quality-panel-${index}`} aria-hidden={openQuality !== index}><div className="quality-panel-content">
              <img src={`${A}${quality.icon}`} alt="" width="90" height="90" loading="lazy" /><p>{quality.text}</p></div>
            </div>
          </div>)}
        </div>
      </div></section>

      <section className="shop motion-scene" id="shop" aria-labelledby="shop-title">
        <h2 className="section-heading" id="shop-title"><span>Choose your</span><span className="outline">Weapon</span></h2>
        <div className="product-grid">
          {PRODUCTS.map(product => <article className="product-card" key={product.id} style={{ '--product-color': product.color }}>
            <h3>{product.name}</h3>
            <div className="product-art"><img className="product-fruit" src={`${A}${product.fruit}`} alt="" loading="lazy" /><img className="product-bottle" src={`${A}${product.id}.webp`} alt={`${product.name} sauce bottle`} width="230" height="600" loading="lazy" /></div>
            <div className="product-actions"><button className="solid-button" aria-label={`Add ${product.name} to cart`} onClick={() => addToCart('single', [product.id])}><span>Add to cart</span><span>$12.00</span></button><button className="line-button" onClick={() => setDialog({ kind: 'product', product })} aria-label={`View ${product.name}`}><span>View product</span><Arrow diagonal /></button></div>
          </article>)}
        </div>
      </section>

      <section className="pack-section motion-scene" id="build-pack" aria-labelledby="pack-title">
        <div className="pack-copy"><h2 id="pack-title">Build your<br />3 Pack &amp;<br /><span className="outline">Get 1 free</span></h2>
          <div className="pack-choices">{PRODUCTS.map(product => {
            const chosen = selected.filter(item => item.id === product.id).length;
            return <div className="pack-option" key={product.id}><h3>{product.short}</h3><button className="pack-choice" style={{ '--product-color': product.color }} onClick={() => chooseBottle(product.id)} disabled={selected.length >= 3} aria-label={`Add ${product.short} to three-pack`}><img src={`${A}${product.id}.webp`} alt="" width="80" height="200" loading="lazy" /><span className="pack-choice-count" aria-hidden="true">{chosen || '+'}</span></button></div>;
          })}</div>
          <p className="pack-help" role="status" aria-live="polite">{selected.length === 3 ? 'Your trio is ready. Add it to your cart.' : `Choose ${3 - selected.length} ${selected.length === 2 ? 'more bottle' : 'bottles'}. Mix, match, make it yours.`}</p>
        </div>
        <div className={`pack-preview ${selected.length === 3 ? 'is-full' : ''}`}>
          <div className="pack-bottles">{Array.from({ length: 3 }, (_, index) => {
            const product = getProduct(selected[index]?.id);
            return <div key={selected[index]?.key || `empty-${index}`} className={`pack-slot pack-slot-${index} ${product ? 'is-selected' : ''}`}>{product ? <><img src={`${A}${product.id}.webp`} alt={`${product.short}, selected bottle ${index + 1}`} width="130" height="340" /><button className="remove-bottle" aria-label={`Remove ${product.short} from pack, slot ${index + 1}`} onClick={() => setSelected(current => current.filter((_, i) => i !== index))}>×</button></> : <BottleGhost />}</div>;
          })}</div>
          <button className="solid-button pack-add" disabled={selected.length !== 3} onClick={addPack}>{selected.length === 3 ? 'Add to cart $24.00' : `Add ${3 - selected.length} more`}</button>
        </div>
      </section>

      <section className="story motion-scene" id="story" aria-labelledby="story-title">
        <div className="story-intro"><h2 id="story-title" aria-label="Why Bucks Sauce">{'Why Bucks Sauce'.split('').map((letter,index)=><span key={index} aria-hidden="true" style={{transform:`translateY(${(index-7)*(index-7)*.75}px) rotate(${(index-7)*2.5}deg)`}}>{letter}</span>)}</h2><p>We make small-batch BBQ sauce because big-batch tastes like sadness. We’re ending boring BBQ.</p></div>
        <div className="story-motion" id="story-motion"><div className="story-values motion-scene"><FruitCharacter kind="garlic" className="story-mascot" />
          <article className="story-value"><span className="story-number outline" aria-hidden="true">01</span><h3>• Small batches •</h3><p>Small runs. Slow simmering. Constant taste checks. Every batch gets the attention good sauce deserves.</p></article>
          <article className="story-value"><span className="story-number outline" aria-hidden="true">02</span><h3>• Real ingredients •</h3><p>Real fruit. Fresh peppers. No powders. No syrups. No shortcuts. Fruit gets chopped, peppers get sliced, spices get blended by hand.</p></article>
          <article className="story-value"><span className="story-number outline" aria-hidden="true">03</span><h3>• Oh, this? •</h3><p>Philly Hot Sauce Fest 2026 — “Best Sauce on a Philly Cheesesteak” (2nd Place). Not bad for our first event.</p></article>
        </div>
      </div></section>

      <section className="recipes motion-scene" id="recipes" aria-labelledby="recipes-title"><div className="recipes-heading"><h2 id="recipes-title"><span className="outline">Reviews</span></h2><p>A little inspiration for your next cookout.</p></div><div className="recipe-grid">{RECIPES.map((recipe, index) => <button className="recipe-tile" key={recipe.title} onClick={() => setDialog({ kind: 'recipe', recipe })} onPointerEnter={() => { document.querySelector('.recipe-cursor').dataset.active = 'true'; }} onPointerLeave={() => { document.querySelector('.recipe-cursor').dataset.active = 'false'; }} aria-label={`Open ${recipe.title} recipe`}><video data-src={`${A}recipe-${index + 1}.mp4`} poster={`${A}${recipe.image}`} muted loop playsInline preload="none" aria-label={recipe.title} width="600" height="800" /><span className="recipe-play" aria-hidden="true">↗</span><span className="recipe-caption"><small>{recipe.tag}</small><strong>{recipe.title}</strong></span></button>)}</div></section>
    </main>

    <footer id="footer"><div className="footer-main"><a className="footer-brand" href="#top" aria-label="Bucks Sauce back to top"><img src={`${A}logo.svg`} alt="Bucks Sauce" width="118" height="142" loading="lazy" /></a><nav className="footer-nav" aria-label="Footer navigation"><a href="#shop">Shop <Arrow /></a><button onClick={() => openInfo('wholesale')}>Become a retailer <Arrow /></button><a href="#story">About <Arrow /></a><button onClick={() => setDialog({ kind: 'faq' })}>FAQ <Arrow /></button><button onClick={() => openInfo('contact')}>Contact <Arrow /></button></nav><div className="club"><h2>Join the Bucks Club</h2><p>New flavors. Restocks. Fire recipes. Merch drops.</p><form onSubmit={saveClub}><label className="sr-only" htmlFor="club-email">Your email address</label><input id="club-email" type="email" required value={email} onChange={event => { setEmail(event.target.value); setClubSaved(false); }} placeholder="Your email..." autoComplete="email" /><button aria-label="Save email for the Bucks Club demo"><Arrow /></button></form><p className="demo-note" role="status">{clubSaved ? 'Saved on this device. This demo does not send emails.' : 'Demo signup · saved on this device only.'}</p></div><div className="social-links"><button onClick={() => setDialog({ kind: 'social' })} aria-label="Instagram information">◎</button><button onClick={() => setDialog({ kind: 'social' })} aria-label="Facebook information">f</button></div></div><div className="footer-bottom"><span>© 2026. Bucks Sauce Co. All rights reserved.</span><span>Independent storefront recreation · Demo only</span></div></footer>

    <div className="recipe-cursor" aria-hidden="true">View ↗</div>
    {notice && <div className="toast" role="status"><span aria-hidden="true">✓</span>{notice.text}</div>}
    {dialog && <Modal key={dialog.kind} restoreFocusRef={dialogTrigger} title={dialog.kind === 'cart' ? 'Your sauce stash' : dialog.kind === 'product' ? dialog.product.name : dialog.kind === 'recipe' ? dialog.recipe.title : dialog.kind === 'checkout' ? 'A taste of checkout' : dialog.kind === 'faq' ? 'Burning questions' : dialog.kind === 'wholesale' ? 'Sauce for your shelves' : dialog.kind === 'stores' ? 'Find your sauce' : dialog.kind === 'social' ? 'Keep it saucy' : 'Let’s talk sauce'} onClose={() => setDialog(null)} wide={dialog.kind === 'product' || dialog.kind === 'recipe'}>
      {dialog.kind === 'cart' && <div className="cart-content">{cart.length === 0 ? <div className="empty-cart"><BottleGhost /><h3>Your bottle is… empty.</h3><p>Good things come to those who sauce.</p><button className="solid-button" onClick={() => { setDialog(null); document.getElementById('shop').scrollIntoView(); }}>Add some sauce <Arrow /></button></div> : <><ul className="cart-lines">{cart.map(line => <li key={line.key} className="cart-line"><div className="cart-bottle-art">{line.bottles.map((id, i) => <img key={`${id}-${i}`} src={`${A}${id}.webp`} alt="" width="45" height="118" />)}</div><div className="cart-line-info"><h3>{line.kind === 'pack' ? 'Your custom 3-pack' : getProduct(line.bottles[0]).name}</h3>{line.kind === 'pack' && <p>{line.bottles.map(id => getProduct(id).short).join(' · ')}</p>}<strong>{money(line.kind === 'pack' ? 24 : 12)}</strong><div className="quantity-control"><button onClick={() => changeQuantity(line.key, -1)} aria-label={`Decrease ${line.kind === 'pack' ? 'three-pack' : getProduct(line.bottles[0]).short} quantity`}>−</button><span aria-label="Quantity">{line.quantity}</span><button onClick={() => changeQuantity(line.key, 1)} aria-label={`Increase ${line.kind === 'pack' ? 'three-pack' : getProduct(line.bottles[0]).short} quantity`} disabled={line.quantity >= 99}>+</button><button className="remove-line" onClick={() => setCart(current => current.filter(item => item.key !== line.key))}>Remove</button></div></div><span className="line-total">{money((line.kind === 'pack' ? 24 : 12) * line.quantity)}</span></li>)}</ul><div className="cart-total"><span>Subtotal</span><strong>{money(total)}</strong></div><p className="demo-note">Demo cart. No shipping, payment or order will be processed.</p><button className="solid-button checkout-button" onClick={() => setDialog({ kind: 'checkout' })}>Preview checkout <Arrow /></button></>}</div>}
      {dialog.kind === 'product' && <div className="product-detail"><div className="detail-art" style={{ background: dialog.product.color }}><img src={`${A}${dialog.product.id}.webp`} alt={`${dialog.product.name} bottle`} /></div><div><p className="eyebrow">Small batch. Big personality.</p><h3>{dialog.product.heat}</h3><p>{dialog.product.description}</p><p>One bottle · $12.00</p><button className="solid-button" onClick={() => { addToCart('single', [dialog.product.id]); setDialog({ kind: 'cart' }); }}>Add to cart <span>$12.00</span></button><button className="text-button" onClick={() => { setDialog(null); document.getElementById('build-pack').scrollIntoView(); }}>Or build your three-pack <Arrow /></button></div></div>}
      {dialog.kind === 'recipe' && <div className="recipe-detail"><img src={`${A}${dialog.recipe.image}`} alt={dialog.recipe.title} /><div><p className="eyebrow">Made for good sauce</p><h3>{dialog.recipe.sauce}</h3><ol>{dialog.recipe.steps.map(step => <li key={step}>{step}</li>)}</ol><p className="demo-note">A simple serving idea for this website demo.</p><button className="solid-button" onClick={() => { setDialog(null); document.getElementById('shop').scrollIntoView(); }}>Find your sauce <Arrow /></button></div></div>}
      {dialog.kind === 'checkout' && <div className="info-dialog"><p className="eyebrow">Local storefront demo</p><h3>All the flavor.<br />No actual checkout.</h3><p>Your cart stays on this device. This recreation does not collect payment, place orders or send your information.</p><p>Your demo subtotal: <strong>{money(total)}</strong></p><button className="solid-button" onClick={() => setDialog({ kind: 'cart' })}>Back to your cart <Arrow /></button></div>}
      {dialog.kind === 'faq' && <div className="faq-content"><details open><summary>Can I order from this website?</summary><p>This is an interactive storefront recreation. The cart and pack builder work locally, but no real orders or payments are processed.</p></details><details><summary>How does the three-pack work?</summary><p>Choose any three bottles, including repeats. The demo pack costs $24, with the third bottle free.</p></details><details><summary>Does the cart remember my choices?</summary><p>Yes, your cart is saved in this browser when local storage is available.</p></details></div>}
      {['wholesale', 'stores', 'contact', 'social'].includes(dialog.kind) && <div className="info-dialog"><img className="info-logo" src={`${A}logo.svg`} alt="" /><p>{dialog.kind === 'wholesale' ? 'Big flavor belongs on good shelves.' : dialog.kind === 'stores' ? 'Your next favorite sauce is worth finding.' : dialog.kind === 'social' ? 'Good food brings people together.' : 'Questions, ideas, or just here for the sauce?'}</p><p className="demo-note">This is a portfolio recreation. {dialog.kind === 'stores' ? 'A live store locator is not connected.' : dialog.kind === 'social' ? 'Social accounts are not connected in this preview.' : 'Contact and wholesale inquiries are not sent from this preview.'}</p><button className="solid-button" onClick={() => { setDialog(null); document.getElementById('shop').scrollIntoView(); }}>Back to the sauce <Arrow /></button></div>}
    </Modal>}
  </>;
}
