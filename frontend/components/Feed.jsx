import React from "react";
import FeedFilters from "./FeedFilters.jsx";
import PostCard from "./PostCard.jsx";
import { jump } from "../utils/navigation.js";
import { filterPosts } from "../utils/filterPosts.js";
export default function Feed({
  following,
  feed,
  filter,
  query,
  name,
  choose,
  go,
  open,
  update,
}) {
  const { posts, cursor, loading, error, load } = feed;
  const results = filterPosts(
    filter === "Following"
      ? posts.filter((post) => following.names.includes(post.author))
      : posts,
    filter,
    query,
    name,
  );
  function refresh() {
    load();
    jump("feed");
  }
  return (
    <section id="feed" aria-label="Social feed">
      {following.error && (
        <div role="alert" className="card">
          {following.error}
          <button onClick={() => following.sync()}>
            Reload following list
          </button>
        </div>
      )}
      <FeedFilters
        filter={filter}
        choose={choose}
        loading={loading}
        refresh={refresh}
      />
      {(query.trim() || filter !== "All Posts") && (
        <div className="row summary">
          <small>
            {results.length} of {posts.length} loaded posts
          </small>
          <button onClick={() => go("All Posts")}>Reset</button>
        </div>
      )}
      {!results.length && posts.length > 0 && !loading && (
        <div className="card center">
          {filter === "Following" && !query.trim()
            ? "No followed posts on this page."
            : "No matching posts here."}
          {cursor && " Load more to keep looking."}
        </div>
      )}
      {results.map((p) => (
        <PostCard
          key={p._id}
          post={p}
          following={following}
          name={name}
          open={open}
          update={update}
        />
      ))}
      {loading ? (
        <div className="card center" role="status">
          Loading posts…
        </div>
      ) : error ? (
        <div role="alert" className="card center">
          {error}
          <button onClick={() => load(cursor)}>Retry</button>
        </div>
      ) : !posts.length ? (
        <div className="card center">
          {filter === "Following" ? (
            <>
              <h2>Follow someone to see their posts</h2>
              <button onClick={() => go("All Posts")}>Explore all posts</button>
            </>
          ) : (
            <>
              <h2>Start the conversation</h2>Share the first post above.
            </>
          )}
        </div>
      ) : (
        cursor && (
          <button className="more soft" onClick={() => load(cursor)}>
            Load more posts
          </button>
        )
      )}
    </section>
  );
}
