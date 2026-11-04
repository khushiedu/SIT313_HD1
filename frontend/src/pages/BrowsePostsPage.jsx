
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../api.js";

const emptyFilters = { type: "all", plan: "all", tag: "", from: "", to: "" };

// Keep previews short while showing the full text when a post is expanded.
function makePreview(text) {
    return text.length > 140 ? `${text.slice(0, 140).trimEnd()}…` : text;
}

// Convert the server's ISO date into a readable date for each post.
function formatDate(isoString) {
    return new Date(isoString).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function BrowsePostsPage() {
    const { user, token } = useAuth();
    const [posts, setPosts] = useState([]);
    const [status, setStatus] = useState("loading");
    const [errorMessage, setErrorMessage] = useState("");
    const [filters, setFilters] = useState(emptyFilters);
    const [hiddenIds, setHiddenIds] = useState([]);
    const [openId, setOpenId] = useState(null);

    const isPaid = Boolean(user) && user.plan === "paid";

    // Load posts whenever the user's login or plan status changes.
    useEffect(() => {
        let ignore = false;
        setStatus("loading");

        // Ignore an old response if the page unmounts or the account changes.
        apiRequest("/posts", { token }).then((result) => {
            if (ignore) return;
            if (result.ok) {
                setPosts(result.data.posts);
                setStatus("ready");
            } else {
                setErrorMessage(result.data.message);
                setStatus("error");
            }
        });

        return () => {
            ignore = true;
        };
    }, [token, user && user.plan]);

    function updateFilter(name, value) {
        setFilters((current) => ({ ...current, [name]: value }));
    }

    // Hiding only affects this page, it does not delete the post.
    function hidePost(id) {
        setHiddenIds((current) => [...current, id]);
        if (openId === id) setOpenId(null);
    }

    function resetPage() {
        setFilters(emptyFilters);
        setHiddenIds([]);
        setOpenId(null);
    }
    // Include the whole selected end date when filtering posts by date.
    const from = filters.from ? new Date(`${filters.from}T00:00:00`) : null;
    const to = filters.to ? new Date(`${filters.to}T23:59:59.999`) : null;
    const tagSearch = filters.tag.trim().toLowerCase();
    // Apply filters and page-only hidden state before showing the post list.
    const visiblePosts = posts
        .filter((post) => !hiddenIds.includes(post.id))
        .filter((post) => filters.type === "all" || post.type === filters.type)
        .filter((post) => filters.plan === "all" || post.plan === filters.plan)
        .filter((post) => !tagSearch || post.tags.some((tag) => tag.toLowerCase().includes(tagSearch)))
        .filter((post) => {
            const created = new Date(post.createdAt);
            return (!from || created >= from) && (!to || created <= to);
        });

    // The reset button is used when filters or hidden posts need clearing.
    const filtersActive =
        JSON.stringify(filters) !== JSON.stringify(emptyFilters) || hiddenIds.length > 0;
    return (
        <section className="browse-page">
            <div className="browse-header">
                <h1>Browse Posts</h1>
                <p>Questions and articles shared by the DEV@Deakin community.</p>
            </div>

            {!isPaid && (
                <p className="browse-notice">
                    You can read free posts and preview paid posts.{" "}
                    <Link to="/pricing">Upgrade to Paid</Link> to unlock the full content.
                </p>
            )}
            <div className="filter-bar">
                <label>
                    Type
                    <select value={filters.type} onChange={(e) => updateFilter("type", e.target.value)}>
                        <option value="all">All types</option>
                        <option value="question">Questions</option>
                        <option value="article">Articles</option>
                    </select>
                </label>

                {isPaid && (
                    <label>
                        Plan
                        <select value={filters.plan} onChange={(e) => updateFilter("plan", e.target.value)}>
                            <option value="all">Free and Paid</option>
                            <option value="free">Free</option>
                            <option value="paid">Paid</option>
                        </select>
                    </label>
                )}
                <label>
                    Tag
                    <input
                        type="text"
                        value={filters.tag}
                        onChange={(e) => updateFilter("tag", e.target.value)}
                        placeholder="e.g. react"
                    />
                </label>

                <label>
                    From
                    <input
                        type="date"
                        value={filters.from}
                        onChange={(e) => updateFilter("from", e.target.value)}
                    />
                </label>
                <label>
                    To
                    <input
                        type="date"
                        value={filters.to}
                        onChange={(e) => updateFilter("to", e.target.value)}
                    />
                </label>

                <button
                    type="button"
                    className="reset-button"
                    onClick={resetPage}
                    disabled={!filtersActive && openId === null}
                >
                    Reset
                </button>
            </div>

            {status === "ready" && (
                <p className="browse-count">
                    Showing {visiblePosts.length} of {posts.length} posts
                    {hiddenIds.length > 0 && ` · ${hiddenIds.length} hidden`}
                </p>
            )}
            {status === "loading" && <p className="browse-message">Loading posts...</p>}
            {status === "error" && (
                <p className="browse-message error" role="alert">
                    {errorMessage}
                </p>
            )}
            {status === "ready" && posts.length === 0 && (
                <p className="browse-message">No posts have been shared yet.</p>
            )}
            {status === "ready" && posts.length > 0 && visiblePosts.length === 0 && (
                <p className="browse-message">
                    No posts match your filters.{" "}
                    <button type="button" className="link-button" onClick={resetPage}>
                        Reset the page
                    </button>
                </p>
            )}
            <div className="post-list">
                {visiblePosts.map((post) => {
                    const isOpen = openId === post.id;
                    const isLocked = post.locked === true;
                    const summary = post.type === "question" ? post.description : post.abstract;

                    return (
                        <article key={post.id} className={`post-card${isOpen ? " open" : ""}`}>
                            <div className="post-card-top">
                                <div className="post-badges">
                                    <span className={`type-badge ${post.type}`}>
                                        {post.type === "question" ? "Question" : "Article"}
                                    </span>
                                    <span className={`plan-badge ${post.plan}`}>
                                        {post.plan === "paid" ? "Paid" : "Free"}
                                    </span>
                                    {isLocked && <span className="lock-badge">Locked</span>}
                                </div>

                                <button type="button" className="hide-button" onClick={() => hidePost(post.id)}>
                                    Hide
                                </button>
                            </div>

                            {/* Locked posts link to the upgrade page instead of expanding. */}
                            {isLocked ? (
                                <Link to="/pricing" className="post-toggle locked-post-toggle">
                                    <h3>{post.title}</h3>
                                    <p className="post-preview">
                                        Upgrade to Paid to read this post.
                                    </p>
                                </Link>
                            ) : (
                                <button
                                    type="button"
                                    className="post-toggle"
                                    aria-expanded={isOpen}
                                    onClick={() => setOpenId(isOpen ? null : post.id)}
                                >
                                    <h3>{post.title}</h3>
                                    {!isOpen && <p className="post-preview">{makePreview(summary)}</p>}
                                </button>
                            )}

                            {!isLocked && isOpen && (
                                <div className="post-full">
                                    {post.type === "article" && <p className="post-abstract">{post.abstract}</p>}
                                    <p className="post-body">
                                        {post.type === "question" ? post.description : post.articleText}
                                    </p>
                                </div>
                            )}

                            <div className="post-tags">
                                {post.tags.map((tag) => (
                                    <button
                                        key={tag}
                                        type="button"
                                        className="tag-chip"
                                        onClick={() => updateFilter("tag", tag)}
                                    >
                                        {tag}
                                    </button>
                                ))}
                            </div>

                            <p className="post-meta">
                                By {post.authorName} &middot; {formatDate(post.createdAt)}
                                <span className="expand-hint">
                                    {isLocked
                                        ? "Upgrade to read"
                                        : isOpen
                                            ? "Click the title to collapse"
                                            : "Click to expand"}
                                </span>
                            </p>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
export default BrowsePostsPage;
