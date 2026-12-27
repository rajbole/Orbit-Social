export function filterPosts(posts, filter, query, name) {
  const results = posts.filter((p) => {
    if (filter === "My Posts" && p.author !== name) return false;
    if (filter === "Liked" && !p.likes.includes(name)) return false;
    return (p.author + " @" + p.author + " " + p.text)
      .toLowerCase()
      .includes(query.trim().toLowerCase());
  });
  if (filter === "Most Liked")
    results.sort((a, b) => b.likes.length - a.likes.length);
  if (filter === "Most Commented")
    results.sort((a, b) => b.comments.length - a.comments.length);
  return results;
}
