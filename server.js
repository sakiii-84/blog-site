const http = require("http");

const PORT = 3000;

// ─── Blog Data ──────────────────────────────────────────────
const posts = [
  {
    id: 1,
    title: "Getting Started with Node.js",
    date: "July 15, 2026",
    excerpt:
      "Learn the fundamentals of Node.js and build your first server from scratch.",
    body: "Node.js is a powerful JavaScript runtime built on Chrome's V8 engine. It allows developers to use JavaScript on the server side, enabling full-stack development with a single language. In this post, we explore the basics — from installing Node to creating your first HTTP server. Node's event-driven, non-blocking I/O model makes it lightweight and efficient, perfect for data-intensive real-time applications.",
  },
  {
    id: 2,
    title: "Why Containers Matter",
    date: "July 12, 2026",
    excerpt:
      "Docker and containerization have changed the way we ship software. Here's why.",
    body: "Containers package an application with all of its dependencies into a standardised unit for software development. Docker popularised this approach, making it easy to build, ship, and run applications consistently across environments. Whether you're deploying to a local machine or a cloud cluster, containers ensure your app behaves the same way everywhere.",
  },
  {
    id: 3,
    title: "Minimal Design Principles",
    date: "July 8, 2026",
    excerpt:
      "Less is more — how minimalism in design leads to better user experiences.",
    body: "Minimalist design strips away the unnecessary, leaving only the elements that serve a purpose. This approach reduces cognitive load, speeds up page loads, and keeps users focused on what matters. Key principles include generous whitespace, a limited colour palette, clean typography, and intentional hierarchy. When done right, minimalism feels effortless — which is precisely the point.",
  },
];

// ─── Shared Styles ──────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

  :root {
    --bg: #fafafa;
    --surface: #ffffff;
    --text: #1a1a1a;
    --text-muted: #6b7280;
    --accent: #2563eb;
    --accent-hover: #1d4ed8;
    --border: #e5e7eb;
    --radius: 12px;
    --shadow: 0 1px 3px rgba(0,0,0,.06), 0 1px 2px rgba(0,0,0,.04);
    --shadow-lg: 0 10px 25px rgba(0,0,0,.07);
    --max-w: 720px;
    --transition: .2s ease;
  }

  body {
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    background: var(--bg);
    color: var(--text);
    line-height: 1.7;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }

  a { color: var(--accent); text-decoration: none; transition: color var(--transition); }
  a:hover { color: var(--accent-hover); }

  /* ── Nav ─────────────────────────────── */
  nav {
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    position: sticky; top: 0; z-index: 10;
    backdrop-filter: blur(12px);
    background: rgba(255,255,255,.85);
  }
  .nav-inner {
    max-width: var(--max-w);
    margin: 0 auto;
    padding: 0 1.5rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 64px;
  }
  .logo {
    font-weight: 700;
    font-size: 1.2rem;
    color: var(--text);
    letter-spacing: -.02em;
  }
  .logo span { color: var(--accent); }
  .nav-links { display: flex; gap: 1.75rem; list-style: none; }
  .nav-links a {
    color: var(--text-muted);
    font-size: .9rem;
    font-weight: 500;
    position: relative;
    padding-bottom: 2px;
  }
  .nav-links a::after {
    content: '';
    position: absolute; left: 0; bottom: -2px;
    width: 0; height: 2px;
    background: var(--accent);
    transition: width var(--transition);
  }
  .nav-links a:hover { color: var(--text); }
  .nav-links a:hover::after { width: 100%; }
  .nav-links a.active { color: var(--accent); }
  .nav-links a.active::after { width: 100%; }

  /* ── Main ────────────────────────────── */
  main {
    max-width: var(--max-w);
    margin: 0 auto;
    padding: 3rem 1.5rem;
    flex: 1;
    width: 100%;
  }

  h1 {
    font-size: 2rem;
    font-weight: 700;
    letter-spacing: -.03em;
    margin-bottom: .5rem;
  }
  h2 {
    font-size: 1.35rem;
    font-weight: 600;
    letter-spacing: -.02em;
  }
  .subtitle {
    color: var(--text-muted);
    font-size: 1.05rem;
    margin-bottom: 2.5rem;
  }

  /* ── Cards ───────────────────────────── */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 1.75rem;
    margin-bottom: 1.25rem;
    box-shadow: var(--shadow);
    transition: box-shadow var(--transition), transform var(--transition);
  }
  .card:hover {
    box-shadow: var(--shadow-lg);
    transform: translateY(-2px);
  }
  .card h2 a { color: var(--text); }
  .card h2 a:hover { color: var(--accent); }
  .card .meta {
    font-size: .82rem;
    color: var(--text-muted);
    margin: .4rem 0 .75rem;
  }
  .card p { color: var(--text-muted); font-size: .95rem; }
  .read-more {
    display: inline-block;
    margin-top: .75rem;
    font-size: .88rem;
    font-weight: 500;
  }

  /* ── Post Detail ─────────────────────── */
  .post-detail .meta { color: var(--text-muted); font-size: .88rem; margin: .5rem 0 1.5rem; }
  .post-detail .body { font-size: 1.05rem; line-height: 1.85; color: #374151; }
  .back-link { display: inline-block; margin-bottom: 1.5rem; font-size: .9rem; font-weight: 500; }

  /* ── About / Contact ─────────────────── */
  .prose { font-size: 1.02rem; color: #374151; line-height: 1.85; }
  .prose p { margin-bottom: 1rem; }

  .form-group { margin-bottom: 1.25rem; }
  .form-group label { display: block; font-weight: 500; font-size: .9rem; margin-bottom: .35rem; }
  .form-group input,
  .form-group textarea {
    width: 100%;
    padding: .7rem .9rem;
    border: 1px solid var(--border);
    border-radius: 8px;
    font-family: inherit;
    font-size: .95rem;
    transition: border-color var(--transition), box-shadow var(--transition);
    outline: none;
    background: var(--bg);
  }
  .form-group input:focus,
  .form-group textarea:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(37,99,235,.12);
  }
  .form-group textarea { resize: vertical; min-height: 120px; }
  .btn {
    display: inline-block;
    padding: .7rem 1.6rem;
    background: var(--accent);
    color: #fff;
    border: none;
    border-radius: 8px;
    font-family: inherit;
    font-size: .95rem;
    font-weight: 500;
    cursor: pointer;
    transition: background var(--transition), transform var(--transition);
  }
  .btn:hover { background: var(--accent-hover); transform: translateY(-1px); }

  /* ── Footer ──────────────────────────── */
  footer {
    text-align: center;
    padding: 2rem 1.5rem;
    font-size: .82rem;
    color: var(--text-muted);
    border-top: 1px solid var(--border);
  }

  /* ── Responsive ──────────────────────── */
  @media (max-width: 600px) {
    h1 { font-size: 1.6rem; }
    .nav-links { gap: 1rem; }
  }
`;

// ─── Layout Helpers ─────────────────────────────────────────
function layout(title, activeNav, content) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="A minimal demo blog built with Node.js" />
  <title>${title} — Ink Blog</title>
  <style>${css}</style>
</head>
<body>
  <nav>
    <div class="nav-inner">
      <a href="/" class="logo">ink<span>.</span></a>
      <ul class="nav-links">
        <li><a href="/"${activeNav === "home" ? ' class="active"' : ""}>Home</a></li>
        <li><a href="/blog"${activeNav === "blog" ? ' class="active"' : ""}>Blog</a></li>
        <li><a href="/about"${activeNav === "about" ? ' class="active"' : ""}>About</a></li>
        <li><a href="/contact"${activeNav === "contact" ? ' class="active"' : ""}>Contact</a></li>
      </ul>
    </div>
  </nav>
  <main>${content}</main>
  <footer>&copy; 2026 Ink Blog. Built with Node.js &mdash; Demo Project.</footer>
</body>
</html>`;
}

// ─── Page Renderers ─────────────────────────────────────────
function homePage() {
  const cards = posts
    .map(
      (p) => `
    <article class="card">
      <h2><a href="/blog/${p.id}">${p.title}</a></h2>
      <div class="meta">${p.date}</div>
      <p>${p.excerpt}</p>
      <a href="/blog/${p.id}" class="read-more">Read more &rarr;</a>
    </article>`
    )
    .join("");

  return layout(
    "Home",
    "home",
    `<h1>Welcome to Ink</h1>
     <p class="subtitle">A minimal blog about code, containers &amp; clean design.</p>
     ${cards}`
  );
}

function blogPage() {
  const cards = posts
    .map(
      (p) => `
    <article class="card">
      <h2><a href="/blog/${p.id}">${p.title}</a></h2>
      <div class="meta">${p.date}</div>
      <p>${p.excerpt}</p>
      <a href="/blog/${p.id}" class="read-more">Read more &rarr;</a>
    </article>`
    )
    .join("");

  return layout(
    "Blog",
    "blog",
    `<h1>All Posts</h1>
     <p class="subtitle">Browse everything we've published so far.</p>
     ${cards}`
  );
}

function postPage(id) {
  const post = posts.find((p) => p.id === id);
  if (!post) return null;

  return layout(
    post.title,
    "blog",
    `<a href="/blog" class="back-link">&larr; Back to all posts</a>
     <article class="post-detail">
       <h1>${post.title}</h1>
       <div class="meta">${post.date}</div>
       <div class="body">${post.body}</div>
     </article>`
  );
}

function aboutPage() {
  return layout(
    "About",
    "about",
    `<h1>About Ink</h1>
     <p class="subtitle">A little context on this project.</p>
     <div class="prose">
       <p>Ink is a demo blog built entirely in a single Node.js file — no frameworks, no build tools, no dependencies. It's designed to showcase how far you can get with just the standard library.</p>
       <p>The goal is clarity: clean code, clean design, and a codebase anyone can read top-to-bottom in a few minutes. Every route is logged to the console so you can see exactly what's happening under the hood.</p>
       <p>Use it as a starting point, a learning resource, or a quick reference for spinning up lightweight Node servers.</p>
     </div>`
  );
}

function contactPage() {
  return layout(
    "Contact",
    "contact",
    `<h1>Get in Touch</h1>
     <p class="subtitle">Have a question or just want to say hello?</p>
     <form onsubmit="event.preventDefault(); alert('Thanks! This is a demo — no data was sent.');">
       <div class="form-group">
         <label for="name">Name</label>
         <input type="text" id="name" placeholder="Your name" required />
       </div>
       <div class="form-group">
         <label for="email">Email</label>
         <input type="email" id="email" placeholder="you@example.com" required />
       </div>
       <div class="form-group">
         <label for="message">Message</label>
         <textarea id="message" placeholder="Write your message..." required></textarea>
       </div>
       <button type="submit" class="btn">Send Message</button>
     </form>`
  );
}

function notFoundPage() {
  return layout(
    "404",
    "",
    `<h1>404 — Page Not Found</h1>
     <p class="subtitle">The page you're looking for doesn't exist.</p>
     <a href="/" class="read-more">&larr; Go back home</a>`
  );
}

// ─── Server ─────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  const url = req.url;
  const method = req.method;
  const timestamp = new Date().toISOString();

  console.log(`[${timestamp}]  ${method}  ${url}`);

  res.setHeader("Content-Type", "text/html; charset=utf-8");

  // Route matching
  if (url === "/" || url === "/index.html") {
    res.writeHead(200);
    res.end(homePage());
  } else if (url === "/blog") {
    res.writeHead(200);
    res.end(blogPage());
  } else if (url.startsWith("/blog/")) {
    const id = parseInt(url.split("/")[2], 10);
    const html = postPage(id);
    if (html) {
      res.writeHead(200);
      res.end(html);
    } else {
      res.writeHead(404);
      res.end(notFoundPage());
    }
  } else if (url === "/about") {
    res.writeHead(200);
    res.end(aboutPage());
  } else if (url === "/contact") {
    res.writeHead(200);
    res.end(contactPage());
  } else {
    res.writeHead(404);
    res.end(notFoundPage());
  }
});

server.listen(PORT, () => {
  console.log(`\n  ✦  Ink Blog is running at http://localhost:${PORT}\n`);
});
