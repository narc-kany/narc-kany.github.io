// Blogs: search, filter by tag, read the excerpt, open the article. The list comes from data/blogs.js.
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, LibraryBig, Search } from "lucide-react";
import { Shell, Out } from "../components/appKit";
import { loadBlogs } from "../data/blogs";
import { exitToSection } from "../exit";
import "./blog-reader.css";

const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const readLabel = (blog) => (new URL(blog.url).hostname === "medium.com" ? "Read on Medium" : "Open Article");

function Byline({ blog }) {
  return (
    <p className="blogs-byline">
      {blog.isNew && <span className="blogs-new">New</span>}
      {blog.publication} · <time dateTime={blog.date}>{day(blog.date)}</time>
    </p>
  );
}

export default function BlogReader({ windowId }) {
  const [blogs, setBlogs] = useState(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("All");
  const [openId, setOpenId] = useState(null);
  const listRef = useRef(null);
  const backRef = useRef(null);
  const lastRead = useRef(null);

  const load = useCallback(() => loadBlogs().then(setBlogs, () => setFailed(true)), []);
  useEffect(() => { load(); }, [load]);
  const retry = () => {
    setFailed(false);
    load();
  };

  // The keyboard goes into the article with the reader, and back to its card afterwards.
  useEffect(() => {
    if (openId) backRef.current?.focus();
    else if (lastRead.current) listRef.current?.querySelector(`[data-blog="${lastRead.current}"]`)?.focus();
    lastRead.current = openId;
  }, [openId]);

  const q = query.trim().toLowerCase();
  const tags = blogs ? ["All", ...new Set(blogs.map((b) => b.tag))] : [];
  const shown = (blogs || []).filter(
    (b) => (tag === "All" || b.tag === tag) && (!q || `${b.title} ${b.tag} ${b.publication} ${b.description}`.toLowerCase().includes(q))
  );
  const open = blogs?.find((b) => b.id === openId);

  let body;
  if (failed) {
    body = (
      <div className="blogs-note" role="alert">
        <p>The articles could not be loaded.</p>
        <button type="button" className="blogs-chip" onClick={retry}>Try again</button>
      </div>
    );
  } else if (!blogs) {
    body = <p className="blogs-note">Loading articles…</p>;
  } else {
    body = (
      <>
        {/* Stays mounted under an open article, so the search and the scroll position are kept. */}
        <div className="blogs-browse" hidden={Boolean(open)}>
          <div className="blogs-tools">
            <label className="blogs-search">
              <Search size={14} aria-hidden="true" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search articles" aria-label="Search articles" data-blogs-search />
            </label>
            <div className="blogs-tags" role="group" aria-label="Filter by tag">
              {tags.map((t) => (
                <button key={t} type="button" className="blogs-chip" aria-pressed={t === tag} onClick={() => setTag(t)} data-blogs-tag={t}>{t}</button>
              ))}
            </div>
          </div>
          <div className="blogs-scroll">
            <ul className="blogs-grid" ref={listRef}>
              {shown.map((b) => (
                <li key={b.id}>
                  <button type="button" className="blogs-card" onClick={() => setOpenId(b.id)} data-blog={b.id}>
                    <img src={`../${b.image}`} alt="" loading="lazy" decoding="async" draggable={false} />
                    <span className="blogs-card-text">
                      <span className="blogs-tag">{b.tag}</span>
                      <span className="blogs-title">{b.title}</span>
                      <Byline blog={b} />
                      <span className="blogs-excerpt">{b.description}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="blogs-note" role="status">{shown.length ? "" : "No matching articles"}</p>
          </div>
        </div>

        {open && (
          <article key={open.id} className="blogs-article" data-blog-article={open.id} onKeyDown={(e) => e.key === "Escape" && setOpenId(null)}>
            <div className="blogs-bar">
              <button ref={backRef} type="button" className="blogs-chip" onClick={() => setOpenId(null)} data-blogs-back>
                <ChevronLeft size={14} aria-hidden="true" /> All articles
              </button>
              <Out href={open.url} className="blogs-read" data-blog-link>{readLabel(open)} ↗</Out>
            </div>
            <img className="blogs-cover" src={`../${open.image}`} alt="" draggable={false} />
            <span className="blogs-tag">{open.tag}</span>
            <h1>{open.title}</h1>
            <Byline blog={open} />
            <p className="blogs-body">{open.description}</p>
          </article>
        )}
      </>
    );
  }

  return (
    <Shell
      windowId={windowId}
      title="Blogs"
      data-blogs
      toolbar={
        <button type="button" className="blogs-chip" onClick={() => exitToSection("blogs")} title="Leave the desktop and open the 3D bookshelf" aria-label="Open the 3D bookshelf on the portfolio">
          <LibraryBig size={14} aria-hidden="true" /> <span className="hidden sm:inline">Bookshelf</span>
        </button>
      }
    >
      <div className="blogs">{body}</div>
    </Shell>
  );
}
