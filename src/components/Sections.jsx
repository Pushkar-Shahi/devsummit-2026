import { useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';
import { useStory } from './Chrome.jsx';
import { scrollToY, reducedMotion } from '../engine.js';
import {
  EVENT, ABOUT, THEMES, MERCH, TIMELINE, PRIZES, SPONSORS, PROGRAM_CHAIR, CONVENERS,
  MENTORS, JUDGES, CREW, FAQ, CONTACTS, QUICK_LINKS, SOCIALS,
  REGISTER_URL, MAP_URL, SPONSOR_FORM_URL, MERCH_FORM_URL,
} from '../data.js';

const Ext = (props) => <a target="_blank" rel="noopener noreferrer" {...props} />;

/* ───────────────────────── Hero ───────────────────────── */
export function Hero() {
  return (
    <section id="top" className="chapter hero" aria-labelledby="hero-title">
      <div className="hero__inner">
        <h1 id="hero-title" className="wordmark">
          <span className="wordmark__name" data-text="DEVSUMMIT">DEVSUMMIT</span>
          <span className="wordmark__year">2026</span>
        </h1>
        <p className="hero__tagline">{EVENT.tagline}</p>
        <dl className="hero__facts">
          <div>
            <dt><Icon name="calendar" size={16} /> Date</dt>
            <dd>{EVENT.date}</dd>
          </div>
          <div>
            <dt><Icon name="pin" size={16} /> Venue</dt>
            <dd><Ext href={MAP_URL}>{EVENT.venue}</Ext></dd>
          </div>
        </dl>
        <div className="hero__cta">
          <Ext className="btn btn--primary btn--lg" href={REGISTER_URL}>Register now</Ext>
          <p className="status">
            <span className="status__dot" aria-hidden="true" />
            {EVENT.registrationStatus} <span className="status__date">{EVENT.registrationDate}</span>
          </p>
        </div>
      </div>
      <p className="scroll-cue" aria-hidden="true"><span />Scroll to begin</p>
    </section>
  );
}

/* ───────────────────────── About ───────────────────────── */
export function About() {
  return (
    <section id="about" className="chapter about" aria-labelledby="about-title">
      <div className="panel panel--right">
        <h2 id="about-title" className="headline">The initiation</h2>
        {ABOUT.paragraphs.map((p) => <p key={p.slice(0, 20)} className="lede">{p}</p>)}
        <ul className="stats">
          {ABOUT.stats.map((s) => (
            <li key={s.label}>
              <Icon name={s.icon} size={22} />
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── Countdown ───────────────────────── */
function diff(target) {
  const d = Math.max(0, target - Date.now());
  return {
    days: Math.floor(d / 864e5),
    hours: Math.floor((d % 864e5) / 36e5),
    mins: Math.floor((d % 36e5) / 6e4),
    secs: Math.floor((d % 6e4) / 1e3),
    done: d === 0,
  };
}

export function Countdown() {
  const target = new Date(EVENT.startsAt).getTime();
  const [t, setT] = useState(() => diff(target));
  useEffect(() => {
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);
  const pad = (n) => String(n).padStart(2, '0');
  const units = [['Days', t.days], ['Hours', t.hours], ['Minutes', t.mins], ['Seconds', t.secs]];
  return (
    <section id="countdown" className="chapter countdown" aria-labelledby="countdown-title">
      <div className="countdown__inner">
        <h2 id="countdown-title" className="headline headline--center">The countdown begins</h2>
        <div className="clock" role="timer" aria-live="off">
          {units.map(([label, v], i) => (
            <div key={label} className="clock__unit">
              <span className="clock__num">{pad(v)}</span>
              <span className="clock__label">{label}</span>
              {i < 3 && <span className="clock__sep" aria-hidden="true">:</span>}
            </div>
          ))}
        </div>
        <p className="countdown__note">
          {t.done ? 'The clock reached zero when DevSummit 2026 opened on 1 May 2026.' : 'Until DevSummit 2026 opens its doors on 1 May.'}
        </p>
      </div>
    </section>
  );
}

/* ───────────────────────── Themes (pinned, scroll-scrubbed) ───────────────────────── */
export function Themes() {
  const { activeTheme: active } = useStory();
  const ref = useRef(null);
  const jump = (i) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const p = (i + 0.2) / THEMES.length;
    scrollToY(top + p * el.offsetHeight - window.innerHeight / 2);
  };
  const theme = THEMES[active];
  return (
    <section id="themes" ref={ref} className="chapter themes" aria-labelledby="themes-title">
      <div className="themes__sticky">
        <div className="panel themes__panel">
          <h2 id="themes-title" className="headline">Themes</h2>
          <p className="muted">Six fronts are failing. Pick the one your team will defend.</p>
          <ol className="themes__list">
            {THEMES.map((t, i) => (
              <li key={t.title}>
                <button type="button" className={i === active ? 'is-active' : ''} aria-current={i === active ? 'true' : undefined} onClick={() => jump(i)}>
                  <span className="themes__idx">{String(i + 1).padStart(2, '0')}</span>
                  <span>{t.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <article className="themes__detail" key={theme.title} aria-live="polite">
          <Icon name={theme.icon} size={44} stroke={1.2} />
          <h3>{theme.title}</h3>
          <p>{theme.desc}</p>
        </article>
      </div>
    </section>
  );
}

/* ───────────────────────── Merch ───────────────────────── */
export function Merch() {
  const [i, setI] = useState(0);
  const card = useRef(null);
  useEffect(() => {
    if (reducedMotion) return undefined;
    const id = setInterval(() => setI((n) => (n + 1) % MERCH.images.length), 3200);
    return () => clearInterval(id);
  }, []);
  const tilt = (e) => {
    if (reducedMotion || !card.current) return;
    const r = card.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.current.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
    card.current.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
  };
  const reset = () => { card.current?.style.setProperty('--rx', '0deg'); card.current?.style.setProperty('--ry', '0deg'); };
  return (
    <section id="merch" className="chapter merch" aria-labelledby="merch-title">
      <div className="merch__grid">
        <div className="panel">
          <h2 id="merch-title" className="headline">Our merch</h2>
          <p className="lede">{MERCH.intro}</p>
          <div className="merch__thumbs" role="tablist" aria-label="Merch views">
            {MERCH.images.map((img, n) => (
              <button key={img.src} type="button" role="tab" aria-selected={n === i} className={n === i ? 'is-active' : ''} onClick={() => setI(n)}>
                <img src={img.src} alt={img.alt} loading="lazy" />
              </button>
            ))}
          </div>
          <Ext className="btn btn--ghost" href={MERCH_FORM_URL}>How’s the merch?</Ext>
        </div>
        <div className="merch__stage" onPointerMove={tilt} onPointerLeave={reset}>
          <div className="merch__card" ref={card}>
            {MERCH.images.map((img, n) => (
              <img key={img.src} src={img.src} alt={n === i ? img.alt : ''} aria-hidden={n !== i} className={n === i ? 'is-active' : ''} loading="lazy" />
            ))}
            <span className="merch__scan" key={i} aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Timeline ───────────────────────── */
export function Timeline() {
  return (
    <section id="timeline" className="chapter timeline" aria-labelledby="timeline-title">
      <div className="timeline__col">
        <h2 id="timeline-title" className="headline">Timeline</h2>
        <p className="muted">From the first registration to the final pitch.</p>
        <div className="timeline__spine" aria-hidden="true"><span /></div>
        {TIMELINE.map((g) => (
          <div key={g.day} className="tl-group">
            <h3 className="tl-group__head"><span>{g.day}</span> <small>{g.date}</small></h3>
            <ol className="tl-list">
              {g.events.map((e) => (
                <li key={g.day + e.title} className="tl-item">
                  {e.time && <time className="tl-item__time">{e.time}</time>}
                  <div>
                    <p className="tl-item__title">{e.title}</p>
                    {e.description && <p className="tl-item__desc">{e.description}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ───────────────────────── Prizes ───────────────────────── */
export function Prizes() {
  return (
    <section id="prizes" className="chapter prizes" aria-labelledby="prizes-title">
      <div className="prizes__inner">
        <h2 id="prizes-title" className="headline headline--center">Prizes & rewards</h2>
        <p className="prizes__label">{PRIZES.totalLabel}</p>
        <p className="prizes__total">{PRIZES.total}</p>
        <p className="lede lede--center">{PRIZES.intro}</p>
        <ul className="prizes__list">
          {PRIZES.items.map((p) => (
            <li key={p.title} className="panel">
              <Icon name={p.icon} size={26} />
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
              {p.amount && <strong className="prizes__amount">{p.amount}</strong>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── Sponsors ───────────────────────── */
export function Sponsors() {
  return (
    <section id="sponsors" className="chapter sponsors" aria-labelledby="sponsors-title">
      <div className="panel sponsors__panel">
        <h2 id="sponsors-title" className="headline">The benefactors</h2>
        <p className="muted">{SPONSORS.intro}</p>
        <ul className="sponsors__featured">
          {SPONSORS.featured.map((s) => (
            <li key={s.name}>
              <p className="sponsors__tier">{s.tier}</p>
              <div className="logo-plate logo-plate--lg"><img src={s.logo} alt={s.name} loading="lazy" /></div>
              {s.note && <p className="sponsors__note">{s.note}</p>}
            </li>
          ))}
        </ul>
        <h3 className="subhead">Sponsors</h3>
        <ul className="sponsors__grid">
          {SPONSORS.others.map((s) => (
            <li key={s.name}>
              <div className="logo-plate"><img src={s.logo} alt={s.name} loading="lazy" /></div>
              <p>{s.role}</p>
            </li>
          ))}
        </ul>
        <Ext className="btn btn--ghost" href={SPONSOR_FORM_URL}><Icon name="mail" size={18} /> Join as a sponsor</Ext>
      </div>
    </section>
  );
}

/* ───────────────────────── People ───────────────────────── */
function Portrait({ src, name }) {
  return (
    <div className="portrait">
      {src ? <img src={src} alt={name} loading="lazy" /> : <span className="portrait__empty" aria-hidden="true" />}
    </div>
  );
}

function Roster({ id, title, subtitle, people }) {
  const pending = people.every((p) => !p.imageUrl && p.name === 'Coming Soon');
  return (
    <div id={id} className="roster">
      <h3 className="subhead subhead--lg">{title}</h3>
      <p className="muted">{subtitle}</p>
      {pending ? (
        <ul className="roster__pending" aria-label={`${title}: coming soon`}>
          {people.map((p) => (
            <li key={p.id}>
              <span className="portrait portrait--sm"><span className="portrait__empty" aria-hidden="true" /></span>
              <span>Coming soon</span>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="roster__grid">
          {people.map((p) => (
            <li key={p.name}>
              <Portrait src={p.imageUrl} name={p.name} />
              <p className="roster__name">{p.name}</p>
              <p className="roster__role">{p.role}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function People() {
  return (
    <section id="people" className="chapter people" aria-labelledby="people-title">
      <div className="panel people__panel">
        <h2 id="people-title" className="headline">The organizers</h2>
        <div id="faculty" className="chair">
          <Portrait src={PROGRAM_CHAIR.imageUrl} name={PROGRAM_CHAIR.name} />
          <div>
            <p className="chair__role">Program chair</p>
            <p className="chair__name">{PROGRAM_CHAIR.name}</p>
            <p className="chair__desc">{PROGRAM_CHAIR.description}</p>
          </div>
        </div>
        <h3 className="subhead">Conveners</h3>
        <ul className="conveners">
          {CONVENERS.map((c) => (
            <li key={c.name}>
              <Portrait src={c.imageUrl} name={c.name} />
              <div>
                <p className="roster__name">{c.name}</p>
                <p className="roster__role">{c.description}</p>
              </div>
            </li>
          ))}
        </ul>
        <Roster id="mentors" title="The masters" subtitle="Gurus who have survived the void" people={MENTORS} />
        <Roster id="judges" title="The jury" subtitle="The ones who decide your fate" people={JUDGES} />
        <Roster id="members" title="The crew" subtitle="The architects behind the madness" people={CREW} />
      </div>
    </section>
  );
}

/* ───────────────────────── FAQ ───────────────────────── */
export function Faq() {
  return (
    <section id="faq" className="chapter faq" aria-labelledby="faq-title">
      <div className="panel faq__panel">
        <h2 id="faq-title" className="headline">Questions</h2>
        <div className="faq__list">
          {FAQ.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>
                <span>{f.q}</span>
                <Icon name="chevron" size={18} />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── Footer / Contact ───────────────────────── */
function Contact({ name, phone }) {
  return (
    <li>
      <span>{name}</span>
      <a href={`tel:${phone.replace(/\s/g, '')}`}><Icon name="phone" size={14} /> {phone}</a>
    </li>
  );
}

export function Footer() {
  return (
    <footer id="contact" className="chapter footer" aria-labelledby="footer-title">
      <div className="footer__hero">
        <p className="footer__kicker">Signal restored</p>
        <h2 id="footer-title" className="headline headline--center">See you at the summit</h2>
        <Ext className="btn btn--primary btn--lg" href={REGISTER_URL}>Register now</Ext>
      </div>
      <div className="footer__grid panel">
        <div>
          <h3 className="subhead">Faculty contacts</h3>
          <ul className="contacts">{CONTACTS.faculties.map((c) => <Contact key={c.name} {...c} />)}</ul>
        </div>
        <div>
          <h3 className="subhead">Student contacts</h3>
          <ul className="contacts">{CONTACTS.students.map((c) => <Contact key={c.name} {...c} />)}</ul>
        </div>
        <div>
          <h3 className="subhead">Quick links</h3>
          <ul className="quick">
            {QUICK_LINKS.map((l) => <li key={l.href}><Ext href={l.href}><Icon name="doc" size={16} /> {l.label}</Ext></li>)}
            <li><Ext href={MAP_URL}><Icon name="pin" size={16} /> Venue on Google Maps</Ext></li>
          </ul>
          <ul className="socials" aria-label="DevSummit on social media">
            {SOCIALS.map((s) => (
              <li key={s.href}><Ext href={s.href} aria-label={s.label}><Icon name={s.icon} size={20} /></Ext></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="footer__base">
        <p>© 2026 DevSummit. All rights reserved.</p>
        <p>Made with ❤️ by DevSummit 2026 Team</p>
      </div>
    </footer>
  );
}
