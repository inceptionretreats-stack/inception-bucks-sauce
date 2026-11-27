import { useEffect, useRef, useState } from 'react';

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
    return saved.filter(line => (line.kind === 'single' || line.kind === 'pack') && Array.isArray(line.bottles) && line.bottles.every(id => getProduct(id)) && line.bottles.length === (line.kind === 'pack' ? 3 : 1) && Number.isInteger(line.quantity) && line.quantity > 0 && line.quantity <= 99).map(line => ({ ...line, key: `${line.kind}-${line.bottles.join('-')}` }));
  } catch { return []; }
}

function Arrow({ diagonal = false }) { return <span aria-hidden="true">{diagonal ? '↗' : '→'}</span>; }

function Modal({ title, onClose, children, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current.showModal();
    return () => {
      document.body.style.overflow = oldOverflow;
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={ref} className={`modal ${wide ? 'modal-wide' : ''}`} aria-labelledby="modal-title" onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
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
  const [openQuality, setOpenQuality] = useState(3);
  const [selected, setSelected] = useState([]);
  const [cart, setCart] = useState(readCart);
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState(null);
  const [email, setEmail] = useState('');
  const [clubSaved, setClubSaved] = useState(false);
  const [splash, setSplash] = useState(true);
  const count = cart.reduce((n, line) => n + line.quantity, 0);
  const total = cart.reduce((n, line) => n + (line.kind === 'pack' ? 24 : 12) * line.quantity, 0);

  useEffect(() => { try { localStorage.setItem('bucks-demo-cart', JSON.stringify(cart)); } catch { /* Cart still works for this visit. */ } }, [cart]);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(null), 3500); return () => clearTimeout(timer); }, [notice]);
  useEffect(() => { const timer = setTimeout(() => setSplash(false), 800); return () => clearTimeout(timer); }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const close = event => { if (event.key === 'Escape') { setMenuOpen(false); document.getElementById('menu-toggle')?.focus(); } };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menuOpen]);

  function announce(text) { setNotice({ text, time: Date.now() }); }
  function addToCart(kind, bottles) {
    const key = `${kind}-${bottles.join('-')}`;
    setCart(current => {
      const found = current.find(line => line.key === key);
      if (found) return current.map(line => line.key === key ? { ...line, quantity: Math.min(99, line.quantity + 1) } : line);
      return [...current, { key, kind, bottles: [...bottles], quantity: 1 }];
    });
    announce(`${kind === 'pack' ? 'Your three-pack' : getProduct(bottles[0]).name} added to your cart.`);
  }
  function changeQuantity(key, change) { setCart(current => current.map(line => line.key === key ? { ...line, quantity: Math.min(99, line.quantity + change) } : line).filter(line => line.quantity > 0)); }
  function openInfo(kind) { setMenuOpen(false); setDialog({ kind }); }
  function addPack() {
    if (selected.length !== 3) return;
    addToCart('pack', selected);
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
    {splash && <div className="intro-splash" aria-hidden="true"><div><div /></div></div>}
    <header className="site-header">
      <a className="brand" href="#top" aria-label="Bucks Sauce home" onClick={() => setMenuOpen(false)}><img src={`${A}logo.svg`} alt="Bucks Sauce" width="118" height="142" /></a>
      <nav id="main-navigation" className={`nav-links ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        <a href="#shop" onClick={() => setMenuOpen(false)}>Shop</a>
        <button onClick={() => openInfo('wholesale')}>Wholesale</button>
        <a href="#story" onClick={() => setMenuOpen(false)}>About</a>
        <button onClick={() => openInfo('stores')}>Stores</button>
        <button onClick={() => openInfo('contact')}>Contact</button>
      </nav>
      <button className="header-cart" onClick={() => { setMenuOpen(false); setDialog({ kind: 'cart' }); }} aria-label={`Open cart, ${count} ${count === 1 ? 'item' : 'items'}`}>Cart({count})</button>
      <button id="menu-toggle" className="menu-toggle" aria-controls="main-navigation" aria-expanded={menuOpen} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setMenuOpen(open => !open)}>{menuOpen ? 'Close −' : 'Menu +'}</button>
    </header>

    <main id="main">
      <section className="hero" id="top" aria-labelledby="hero-title">
        <img className="hero-peach floating" src={`${A}peach-2.webp`} alt="" width="650" height="650" />
        <img className="hero-garlic" src={`${A}garlic.webp`} alt="" width="220" height="220" />
        <h1 id="hero-title">Our BBQ sauces use real, natural stuff<br className="desktop-break" /> like it’s the 1800s<span className="sauce-splat" aria-hidden="true">✹</span>.</h1>
        <p className="hero-afterword">Slap it on anything you grill and act surprised when people think you can cook.</p>
        <a className="scroll-link" href="#ingredients" aria-label="Explore our ingredients">↓</a>
      </section>

      <section className="ingredients" id="ingredients" aria-label="The good stuff, nothing else">
        <img className="ingredient-fruit tomato floating" src={`${A}tomato.webp`} alt="" loading="lazy" />
        <img className="ingredient-fruit onion" src={`${A}onion.webp`} alt="" loading="lazy" />
        <img className="ingredient-fruit peach floating" src={`${A}fruit-peach.webp`} alt="" loading="lazy" />
        <img className="ingredient-fruit pineapple" src={`${A}fruit-pineapple.webp`} alt="" loading="lazy" />
        <div className="ingredient-accordion">
          {QUALITIES.map((quality, index) => <div className={`quality ${openQuality === index ? 'is-open' : ''}`} key={quality.title}>
            <h2><button aria-expanded={openQuality === index} aria-controls={`quality-panel-${index}`} onClick={() => setOpenQuality(openQuality === index ? null : index)}><span aria-hidden="true">•</span>{quality.title}<span aria-hidden="true">•</span></button></h2>
            <div className="quality-panel" id={`quality-panel-${index}`} hidden={openQuality !== index}>
              <img src={`${A}${quality.icon}`} alt="" width="90" height="90" loading="lazy" /><p>{quality.text}</p>
            </div>
          </div>)}
        </div>
      </section>

      <section className="shop" id="shop" aria-labelledby="shop-title">
        <h2 className="section-heading outline" id="shop-title">Choose your weapon</h2>
        <div className="product-grid">
          {PRODUCTS.map(product => <article className="product-card" key={product.id} style={{ '--product-color': product.color }}>
            <h3>{product.name}</h3>
            <div className="product-art"><img className="product-fruit" src={`${A}${product.fruit}`} alt="" loading="lazy" /><img className="product-bottle" src={`${A}${product.id}.webp`} alt={`${product.name} sauce bottle`} width="230" height="600" loading="lazy" /></div>
            <div className="product-actions"><button className="solid-button" aria-label={`Add ${product.name} to cart`} onClick={() => addToCart('single', [product.id])}><span>Add to cart</span><span>$12.00</span></button><button className="line-button" onClick={() => setDialog({ kind: 'product', product })} aria-label={`View ${product.name}`}><span>View product</span><Arrow diagonal /></button></div>
          </article>)}
        </div>
      </section>

      <section className="pack-section" id="build-pack" aria-labelledby="pack-title">
        <div className="pack-copy"><h2 id="pack-title">Build your<br />3 Pack &amp;<br /><span className="outline">Get 1 free</span></h2>
          <div className="pack-choices">{PRODUCTS.map(product => {
            const chosen = selected.filter(id => id === product.id).length;
            return <div className="pack-option" key={product.id}><h3>{product.short}</h3><button className="pack-choice" style={{ '--product-color': product.color }} onClick={() => setSelected(current => current.length < 3 ? [...current, product.id] : current)} disabled={selected.length >= 3} aria-label={`Add ${product.short} to three-pack`}><img src={`${A}${product.id}.webp`} alt="" width="80" height="200" loading="lazy" /><span className="pack-choice-count" aria-hidden="true">{chosen || '+'}</span></button></div>;
          })}</div>
          <p className="pack-help" role="status" aria-live="polite">{selected.length === 3 ? 'Your trio is ready. Add it to your cart.' : `Choose ${3 - selected.length} ${selected.length === 2 ? 'more bottle' : 'bottles'}. Mix, match, make it yours.`}</p>
        </div>
        <div className={`pack-preview ${selected.length === 3 ? 'is-full' : ''}`}>
          <div className="pack-bottles">{Array.from({ length: 3 }, (_, index) => {
            const product = getProduct(selected[index]);
            return <div key={index} className={`pack-slot pack-slot-${index} ${product ? 'is-selected' : ''}`}>{product ? <><img src={`${A}${product.id}.webp`} alt={`${product.short}, selected bottle ${index + 1}`} width="130" height="340" /><button className="remove-bottle" aria-label={`Remove ${product.short} from pack, slot ${index + 1}`} onClick={() => setSelected(current => current.filter((_, i) => i !== index))}>×</button></> : <BottleGhost />}</div>;
          })}</div>
          <button className="solid-button pack-add" disabled={selected.length !== 3} onClick={addPack}>{selected.length === 3 ? 'Add to cart $24.00' : `Add ${3 - selected.length} more`}</button>
        </div>
      </section>

      <section className="story" id="story" aria-labelledby="story-title">
        <div className="story-intro"><h2 id="story-title">Why Bucks Sauce</h2><p>We make small-batch BBQ sauce because big-batch tastes like sadness. We’re ending boring BBQ.</p></div>
        <div className="story-values">
          <article className="story-value"><span className="story-number outline" aria-hidden="true">01</span><img className="story-fruit" src={`${A}fruit-habanero.webp`} alt="" loading="lazy" /><h3>• Small batches •</h3><p>Small runs. Slow simmering. Constant taste checks. Every batch gets the attention good sauce deserves.</p></article>
          <article className="story-value"><span className="story-number outline" aria-hidden="true">02</span><img className="story-fruit garlic" src={`${A}garlic.webp`} alt="" loading="lazy" /><h3>• Real ingredients •</h3><p>Real fruit. Fresh peppers. No powders. No syrups. No shortcuts. Fruit gets chopped, peppers get sliced, spices get blended by hand.</p></article>
          <article className="story-value"><span className="story-number outline" aria-hidden="true">03</span><img className="story-fruit" src={`${A}fruit-cherry.webp`} alt="" loading="lazy" /><h3>• Big flavor •</h3><p>Sweet, smoky, tangy and just enough trouble. Four bold sauces. Plenty of ways to make dinner interesting.</p></article>
        </div>
      </section>

      <section className="recipes" id="recipes" aria-labelledby="recipes-title"><div className="recipes-heading"><h2 id="recipes-title">Good sauce.<br />Great company.</h2><p>A little inspiration for your next cookout.</p></div><div className="recipe-grid">{RECIPES.map((recipe, index) => <button className="recipe-tile" key={recipe.title} onClick={() => setDialog({ kind: 'recipe', recipe })} aria-label={`Open ${recipe.title} recipe`}><img src={`${A}${recipe.image}`} alt={index === 0 ? 'Cooking inspiration with Bucks Sauce' : index === 1 ? 'Barbecue chicken skewers on the grill' : 'Pineapple and vegetables served over rice'} loading="lazy" width="600" height="800" /><span className="recipe-play" aria-hidden="true">↗</span><span className="recipe-caption"><small>{recipe.tag}</small><strong>{recipe.title}</strong></span></button>)}</div></section>
    </main>

    <footer id="footer"><div className="footer-main"><a className="footer-brand" href="#top" aria-label="Bucks Sauce back to top"><img src={`${A}logo.svg`} alt="Bucks Sauce" width="118" height="142" loading="lazy" /></a><nav className="footer-nav" aria-label="Footer navigation"><a href="#shop">Shop <Arrow /></a><button onClick={() => openInfo('wholesale')}>Become a retailer <Arrow /></button><a href="#story">About <Arrow /></a><button onClick={() => setDialog({ kind: 'faq' })}>FAQ <Arrow /></button><button onClick={() => openInfo('contact')}>Contact <Arrow /></button></nav><div className="club"><h2>Join the Bucks Club</h2><p>New flavors. Restocks. Fire recipes. Merch drops.</p><form onSubmit={saveClub}><label className="sr-only" htmlFor="club-email">Your email address</label><input id="club-email" type="email" required value={email} onChange={event => { setEmail(event.target.value); setClubSaved(false); }} placeholder="Your email..." autoComplete="email" /><button aria-label="Save email for the Bucks Club demo"><Arrow /></button></form><p className="demo-note" role="status">{clubSaved ? 'Saved on this device. This demo does not send emails.' : 'Demo signup · saved on this device only.'}</p></div><div className="social-links"><button onClick={() => setDialog({ kind: 'social' })} aria-label="Instagram information">◎</button><button onClick={() => setDialog({ kind: 'social' })} aria-label="Facebook information">f</button></div></div><div className="footer-bottom"><span>© 2026. Bucks Sauce Co. All rights reserved.</span><span>Independent storefront recreation · Demo only</span></div></footer>

    {notice && <div className="toast" role="status"><span aria-hidden="true">✓</span>{notice.text}</div>}
    {dialog && <Modal key={dialog.kind} title={dialog.kind === 'cart' ? 'Your sauce stash' : dialog.kind === 'product' ? dialog.product.name : dialog.kind === 'recipe' ? dialog.recipe.title : dialog.kind === 'checkout' ? 'A taste of checkout' : dialog.kind === 'faq' ? 'Burning questions' : dialog.kind === 'wholesale' ? 'Sauce for your shelves' : dialog.kind === 'stores' ? 'Find your sauce' : dialog.kind === 'social' ? 'Keep it saucy' : 'Let’s talk sauce'} onClose={() => setDialog(null)} wide={dialog.kind === 'product' || dialog.kind === 'recipe'}>
      {dialog.kind === 'cart' && <div className="cart-content">{cart.length === 0 ? <div className="empty-cart"><BottleGhost /><h3>Your bottle is… empty.</h3><p>Good things come to those who sauce.</p><button className="solid-button" onClick={() => { setDialog(null); document.getElementById('shop').scrollIntoView(); }}>Add some sauce <Arrow /></button></div> : <><ul className="cart-lines">{cart.map(line => <li key={line.key} className="cart-line"><div className="cart-bottle-art">{line.bottles.map((id, i) => <img key={`${id}-${i}`} src={`${A}${id}.webp`} alt="" width="45" height="118" />)}</div><div className="cart-line-info"><h3>{line.kind === 'pack' ? 'Your custom 3-pack' : getProduct(line.bottles[0]).name}</h3>{line.kind === 'pack' && <p>{line.bottles.map(id => getProduct(id).short).join(' · ')}</p>}<strong>{money(line.kind === 'pack' ? 24 : 12)}</strong><div className="quantity-control"><button onClick={() => changeQuantity(line.key, -1)} aria-label={`Decrease ${line.kind === 'pack' ? 'three-pack' : getProduct(line.bottles[0]).short} quantity`}>−</button><span aria-label="Quantity">{line.quantity}</span><button onClick={() => changeQuantity(line.key, 1)} aria-label={`Increase ${line.kind === 'pack' ? 'three-pack' : getProduct(line.bottles[0]).short} quantity`} disabled={line.quantity >= 99}>+</button><button className="remove-line" onClick={() => setCart(current => current.filter(item => item.key !== line.key))}>Remove</button></div></div><span className="line-total">{money((line.kind === 'pack' ? 24 : 12) * line.quantity)}</span></li>)}</ul><div className="cart-total"><span>Subtotal</span><strong>{money(total)}</strong></div><p className="demo-note">Demo cart. No shipping, payment or order will be processed.</p><button className="solid-button checkout-button" onClick={() => setDialog({ kind: 'checkout' })}>Preview checkout <Arrow /></button></>}</div>}
      {dialog.kind === 'product' && <div className="product-detail"><div className="detail-art" style={{ background: dialog.product.color }}><img src={`${A}${dialog.product.id}.webp`} alt={`${dialog.product.name} bottle`} /></div><div><p className="eyebrow">Small batch. Big personality.</p><h3>{dialog.product.heat}</h3><p>{dialog.product.description}</p><p>One bottle · $12.00</p><button className="solid-button" onClick={() => { addToCart('single', [dialog.product.id]); setDialog({ kind: 'cart' }); }}>Add to cart <span>$12.00</span></button><button className="text-button" onClick={() => { setDialog(null); document.getElementById('build-pack').scrollIntoView(); }}>Or build your three-pack <Arrow /></button></div></div>}
      {dialog.kind === 'recipe' && <div className="recipe-detail"><img src={`${A}${dialog.recipe.image}`} alt={dialog.recipe.title} /><div><p className="eyebrow">Made for good sauce</p><h3>{dialog.recipe.sauce}</h3><ol>{dialog.recipe.steps.map(step => <li key={step}>{step}</li>)}</ol><p className="demo-note">A simple serving idea for this website demo.</p><button className="solid-button" onClick={() => { setDialog(null); document.getElementById('shop').scrollIntoView(); }}>Find your sauce <Arrow /></button></div></div>}
      {dialog.kind === 'checkout' && <div className="info-dialog"><p className="eyebrow">Local storefront demo</p><h3>All the flavor.<br />No actual checkout.</h3><p>Your cart stays on this device. This recreation does not collect payment, place orders or send your information.</p><p>Your demo subtotal: <strong>{money(total)}</strong></p><button className="solid-button" onClick={() => setDialog({ kind: 'cart' })}>Back to your cart <Arrow /></button></div>}
      {dialog.kind === 'faq' && <div className="faq-content"><details open><summary>Can I order from this website?</summary><p>This is an interactive storefront recreation. The cart and pack builder work locally, but no real orders or payments are processed.</p></details><details><summary>How does the three-pack work?</summary><p>Choose any three bottles, including repeats. The demo pack costs $24, with the third bottle free.</p></details><details><summary>Does the cart remember my choices?</summary><p>Yes, your cart is saved in this browser when local storage is available.</p></details></div>}
      {['wholesale', 'stores', 'contact', 'social'].includes(dialog.kind) && <div className="info-dialog"><img className="info-logo" src={`${A}logo.svg`} alt="" /><p>{dialog.kind === 'wholesale' ? 'Big flavor belongs on good shelves.' : dialog.kind === 'stores' ? 'Your next favorite sauce is worth finding.' : dialog.kind === 'social' ? 'Good food brings people together.' : 'Questions, ideas, or just here for the sauce?'}</p><p className="demo-note">This is a portfolio recreation. {dialog.kind === 'stores' ? 'A live store locator is not connected.' : dialog.kind === 'social' ? 'Social accounts are not connected in this preview.' : 'Contact and wholesale inquiries are not sent from this preview.'}</p><button className="solid-button" onClick={() => { setDialog(null); document.getElementById('shop').scrollIntoView(); }}>Back to the sauce <Arrow /></button></div>}
    </Modal>}
  </>;
}
