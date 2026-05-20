const fs = require('fs');
const path = require('path');

const root = __dirname;
const resultPath = path.join(root, 'scrape-result.json');
const assetDir = path.join(root, 'assets', 'instagram');

if (!fs.existsSync(resultPath)) {
  console.error('No se encontró scrape-result.json. Ejecuta primero el scraper.');
  process.exit(1);
}

const result = JSON.parse(fs.readFileSync(resultPath, 'utf8'));
const handle = result.handle.replace(/^@/, '').toLowerCase();
const outputFile = path.join(root, `web-${handle}.html`);

const profilePicPath = path.join(assetDir, 'profile.jpg');
const profilePicture = fs.existsSync(profilePicPath) ? 'assets/instagram/profile.jpg' : null;

const galleryFiles = fs.existsSync(assetDir)
  ? fs.readdirSync(assetDir)
      .filter((file) => /^post-\d+\.(jpg|jpeg|png|webp)$/i.test(file))
      .map((file) => `assets/instagram/${file}`)
  : [];

const hasGallery = galleryFiles.length > 0;
const communityLabel = result.stats.followers ? `${result.stats.followers.toLocaleString()} seguidores en Instagram` : 'Seguidores no disponibles';
const summaryBio = result.bio || result.ogDescription || '';
const pageTitle = result.name || handle;
const category = result.category && result.category !== handle ? result.category : 'Perfil profesional';
const websiteLink = result.externalLink || `https://www.instagram.com/${handle}/`;

const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${pageTitle} · Web desde Instagram</title>
  <meta name="description" content="Web profesional generada a partir del perfil de Instagram ${handle}." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      color-scheme: dark;
      --bg: #090a0f;
      --surface: rgba(10, 12, 20, 0.92);
      --surface-strong: #11131f;
      --text: #f7f7fa;
      --muted: #9aa0b0;
      --accent: #70d6ff;
      --accent-soft: #1d354f;
      --border: rgba(255,255,255,.08);
      --shadow: 0 32px 120px rgba(0,0,0,.35);
      font-size: 16px;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    html {
      scroll-behavior: smooth;
    }

    body {
      min-height: 100vh;
      font-family: 'Inter', sans-serif;
      background: radial-gradient(circle at top, rgba(112, 214, 255, 0.12), transparent 28%),
                  linear-gradient(180deg, #090a0f 0%, #05060b 100%);
      color: var(--text);
      line-height: 1.65;
    }

    img {
      max-width: 100%;
      display: block;
    }

    .page {
      width: min(1200px, calc(100% - 32px));
      margin: 0 auto;
      padding: 32px 0 80px;
    }

    header {
      position: fixed;
      inset: 0 0 auto;
      z-index: 20;
      width: 100%;
      padding: 18px 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: rgba(10, 12, 20, 0.88);
      backdrop-filter: blur(16px);
      border-bottom: 1px solid rgba(255,255,255,.06);
    }

    .brand {
      font-family: 'Playfair Display', serif;
      font-size: 1.1rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text);
    }

    nav {
      display: flex;
      gap: 22px;
      flex-wrap: wrap;
      font-size: 0.92rem;
      color: var(--muted);
    }

    nav a {
      color: inherit;
      text-decoration: none;
      transition: color .2s ease;
    }

    nav a:hover {
      color: var(--accent);
    }

    .hero {
      display: grid;
      grid-template-columns: 1.1fr 0.9fr;
      gap: 32px;
      padding-top: 120px;
      align-items: start;
    }

    .hero-copy {
      max-width: 620px;
      align-self: center;
    }

    .eyebrow {
      display: inline-flex;
      gap: 10px;
      align-items: center;
      color: var(--accent);
      text-transform: uppercase;
      letter-spacing: 0.18em;
      font-size: 0.78rem;
      margin-bottom: 18px;
    }

    .eyebrow::before {
      content: '';
      width: 36px;
      height: 1px;
      background: var(--accent);
      display: inline-block;
    }

    .hero-copy h1 {
      font-size: clamp(3rem, 4vw, 4.4rem);
      line-height: 0.95;
      letter-spacing: -0.05em;
      margin-bottom: 20px;
    }

    .hero-copy p {
      color: var(--muted);
      font-size: 1.05rem;
      margin-bottom: 28px;
      max-width: 520px;
    }

    .hero-copy .highlight {
      color: var(--accent);
      font-weight: 700;
    }

    .hero-copy .buttons {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
    }

    .button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 14px 22px;
      border-radius: 999px;
      border: 1px solid rgba(255,255,255,.12);
      background: rgba(255,255,255,.06);
      color: var(--text);
      text-decoration: none;
      box-shadow: inset 0 0 0 0 rgba(112,214,255,.2);
      transition: transform .25s ease, box-shadow .25s ease, background .25s ease;
      font-weight: 600;
    }

    .button:hover {
      transform: translateY(-2px);
      box-shadow: inset 0 0 0 1px rgba(112,214,255,.33);
      background: rgba(112,214,255,.08);
    }

    .profile-card {
      position: relative;
      padding: 28px;
      border-radius: 32px;
      background: linear-gradient(180deg, rgba(255,255,255,.08) 0%, rgba(255,255,255,.02) 100%);
      border: 1px solid rgba(255,255,255,.08);
      box-shadow: var(--shadow);
      overflow: hidden;
    }

    .profile-card::before {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at top right, rgba(112, 214, 255, .16), transparent 24%);
      pointer-events: none;
    }

    .profile-card-top {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 20px;
      align-items: center;
    }

    .avatar-ring {
      position: relative;
      width: 118px;
      height: 118px;
      border-radius: 50%;
      padding: 6px;
      background: conic-gradient(from 180deg at 50% 50%, rgba(112,214,255,.72), rgba(112,214,255,0.16), rgba(112,214,255,.72));
      display: grid;
      place-items: center;
    }

    .avatar {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      overflow: hidden;
      border: 3px solid rgba(10,12,20,0.95);
      background: #11131f;
    }

    .avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .profile-info {
      display: grid;
      gap: 12px;
    }

    .name-row {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .name-row h2 {
      font-size: 1.9rem;
      margin: 0;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(112,214,255,.14);
      color: #d6f7ff;
      padding: 10px 14px;
      border-radius: 999px;
      font-size: 0.9rem;
      font-weight: 600;
    }

    .badge span {
      width: 14px;
      height: 14px;
      display: grid;
      place-items: center;
      border-radius: 50%;
      background: rgba(255,255,255,.16);
      color: var(--accent);
      font-size: 0.85rem;
    }

    .profile-meta {
      display: grid;
      gap: 8px;
      color: var(--muted);
      font-size: 0.98rem;
      line-height: 1.65;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      margin: 24px 0;
    }

    .stat-card {
      padding: 18px 16px;
      background: rgba(255,255,255,.05);
      border-radius: 22px;
      border: 1px solid rgba(255,255,255,.08);
      text-align: center;
    }

    .stat-card strong {
      display: block;
      font-size: 1.4rem;
      color: var(--text);
      margin-bottom: 6px;
    }

    .stat-card span {
      color: var(--muted);
      font-size: 0.95rem;
    }

    .mini-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
      margin-top: 18px;
    }

    .mini-grid img {
      width: 100%;
      height: 104px;
      object-fit: cover;
      border-radius: 18px;
      filter: saturate(1.05) contrast(1.05);
      background: #0d1020;
    }

    .section {
      margin-top: 72px;
      padding: 0 0 8px;
    }

    .section-title {
      font-size: 1.12rem;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 18px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      gap: 24px;
      align-items: flex-end;
      margin-bottom: 28px;
    }

    .section-header h2 {
      font-size: clamp(2rem, 3vw, 2.6rem);
      margin: 0;
    }

    .card {
      background: var(--surface);
      border: 1px solid rgba(255,255,255,.08);
      border-radius: 28px;
      padding: 28px;
      box-shadow: 0 18px 70px rgba(0,0,0,.18);
      overflow: hidden;
    }

    .content-grid {
      display: grid;
      gap: 24px;
    }

    .about-copy p,
    .contact-copy p {
      color: var(--muted);
    }

    .pill-list {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 20px;
    }

    .pill {
      display: inline-flex;
      padding: 12px 16px;
      border-radius: 999px;
      border: 1px solid rgba(255,255,255,.08);
      background: rgba(255,255,255,.04);
      color: var(--text);
      font-size: 0.95rem;
    }

    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
    }

    .gallery-card {
      position: relative;
      border-radius: 26px;
      overflow: hidden;
      min-height: 260px;
      background: linear-gradient(180deg, rgba(255,255,255,.03), rgba(255,255,255,.01));
      border: 1px solid rgba(255,255,255,.08);
      box-shadow: 0 26px 60px rgba(0,0,0,.18);
      transition: transform .25s ease, border-color .25s ease;
    }

    .gallery-card:hover {
      transform: translateY(-6px);
      border-color: rgba(112,214,255,.3);
    }

    .gallery-card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .stats-panel {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px;
    }

    .metric-card {
      padding: 28px;
      border-radius: 28px;
      background: rgba(255,255,255,.04);
      border: 1px solid rgba(255,255,255,.08);
      text-align: center;
      box-shadow: inset 0 0 0 1px rgba(255,255,255,.02);
    }

    .metric-card strong {
      display: block;
      font-size: 2.3rem;
      margin-bottom: 12px;
      color: var(--text);
    }

    .metric-card span {
      color: var(--muted);
      font-size: 0.95rem;
    }

    .contact-grid {
      display: grid;
      gap: 20px;
    }

    .contact-card {
      display: grid;
      gap: 16px;
      padding: 28px;
      background: rgba(255,255,255,.04);
      border: 1px solid rgba(255,255,255,.08);
      border-radius: 28px;
    }

    .contact-card a {
      color: var(--text);
      text-decoration: none;
      font-weight: 600;
    }

    .footer {
      margin-top: 64px;
      padding-top: 24px;
      border-top: 1px solid rgba(255,255,255,.08);
      color: var(--muted);
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 20px;
      font-size: 0.92rem;
    }

    .footer a {
      color: var(--accent);
    }

    .reveal {
      opacity: 0;
      transform: translateY(28px);
      transition: opacity .7s ease, transform .7s ease;
    }

    .reveal.visible {
      opacity: 1;
      transform: translateY(0);
    }

    .counter {
      color: var(--accent);
      font-size: 2.6rem;
      display: block;
      margin-bottom: 8px;
    }

    @media (max-width: 940px) {
      .hero { grid-template-columns: 1fr; }
      header { padding: 18px 22px; }
    }

    @media (max-width: 760px) {
      .stats-grid,
      .stats-panel,
      .gallery-grid { grid-template-columns: 1fr; }
      .hero { gap: 22px; }
      .hero-copy h1 { font-size: 2.8rem; }
      .section-header { flex-direction: column; align-items: flex-start; }
      .profile-card { padding: 24px; }
    }
  </style>
</head>
<body>
  <header>
    <div class="brand">${pageTitle}</div>
    <nav>
      <a href="#about">Sobre mí</a>
      <a href="#gallery">Galería</a>
      <a href="#metrics">Métricas</a>
      <a href="#contact">Contacto</a>
    </nav>
  </header>

  <main class="page">
    <section class="hero">
      <div class="hero-copy reveal">
        <div class="eyebrow">Instagram → Web</div>
        <h1>${pageTitle}</h1>
        <p>${summaryBio || 'Bio automática no disponible. Edita la descripción en scrape-result.json o agrega tu texto para completar esta sección.'}</p>
        <div class="hero-copy .buttons">
          <div class="buttons">
            <a class="button" href="${websiteLink}" target="_blank">Ver perfil en Instagram</a>
            <a class="button" href="#contact">Contacto</a>
          </div>
        </div>
        <p class="highlight">${communityLabel}</p>
      </div>

      <aside class="profile-card reveal">
        <div class="profile-card-top">
          <div class="avatar-ring">
            <div class="avatar">
              ${profilePicture ? `<img src="${profilePicture}" alt="Foto de perfil de ${pageTitle}" />` : '<div style="width:100%;height:100%;background:#151823;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#667088;font-size:0.95rem;">Sin foto</div>'}
            </div>
          </div>

          <div class="profile-info">
            <div class="name-row">
              <h2>${pageTitle}</h2>
              <span class="badge"><span>✓</span> Verificado</span>
            </div>
            <div class="profile-meta">
              <div><strong>@${handle}</strong></div>
              <div>${category}</div>
              <div><a href="${websiteLink}" target="_blank" style="color:inherit;">${websiteLink.replace(/^https?:\/\//, '')}</a></div>
            </div>
          </div>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <strong>${result.stats.posts ?? '—'}</strong>
            <span>Publicaciones</span>
          </div>
          <div class="stat-card">
            <strong>${result.stats.followers ?? '—'}</strong>
            <span>Seguidores</span>
          </div>
          <div class="stat-card">
            <strong>${result.stats.following ?? '—'}</strong>
            <span>Seguidos</span>
          </div>
        </div>

        <div class="mini-grid">
          ${hasGallery ? galleryFiles.slice(0,6).map((item) => `<img src="${item}" alt="Foto de Instagram" />`).join('') : '<div style="grid-column:1/-1;padding:28px;border-radius:22px;background:rgba(255,255,255,.06);color:var(--muted);text-align:center;">No hay fotos de posts descargadas. Coloca hasta 6 imágenes en assets/instagram/ con nombre post-1.jpg, post-2.jpg, etc.</div>'}
        </div>
      </aside>
    </section>

    <section id="about" class="section reveal">
      <div class="section-title">Sobre mí</div>
      <div class="section-header">
        <h2>Un perfil pensado para tu marca personal</h2>
      </div>
      <div class="card about-copy">
        <p>${summaryBio ? summaryBio : 'Aquí aparecerá tu biografía una vez completada. Si quieres, agrega tu descripción exacta y a qué te dedicas en el archivo de datos para que esta sección tenga tu voz real.'}</p>
        <div class="pill-list">
          <span class="pill">${category}</span>
          <span class="pill">${result.stats.followers ? `${result.stats.followers.toLocaleString()} seguidores` : 'Seguidores pendientes'}</span>
          <span class="pill">${result.stats.posts ? `${result.stats.posts} publicaciones` : 'Publicaciones pendientes'}</span>
        </div>
      </div>
    </section>

    <section class="section reveal">
      <div class="section-title">Servicios</div>
      <div class="section-header">
        <h2>Servicios visibles</h2>
      </div>
      <div class="content-grid">
        <div class="card">
          <h3>Datos reales del perfil</h3>
          <p>Este sitio se ha generado directamente desde tu perfil de Instagram. Si quieres agregar servicios, email, precios o testimonios, actualiza los datos manualmente y volveremos a generar la web.</p>
        </div>
        <div class="card">
          <h3>Link en bio</h3>
          <p><a href="${websiteLink}" target="_blank">${websiteLink}</a></p>
        </div>
      </div>
    </section>

    <section id="gallery" class="section reveal">
      <div class="section-title">Galería</div>
      <div class="section-header">
        <h2>Fotos reales de Instagram</h2>
      </div>
      ${hasGallery ? `<div class="gallery-grid">${galleryFiles.map((src) => `<div class="gallery-card"><img src="${src}" alt="Instagram photo" /></div>`).join('')}</div>` : '<div class=