import React, { useState } from "react";
import AuthDialog from "./components/AuthDialog.jsx";
import Header from "./components/Header.jsx";
import SearchBar from "./components/SearchBar.jsx";

import Composer from "./components/Composer.jsx";
import Feed from "./components/Feed.jsx";
import BottomNav from "./components/BottomNav.jsx";
import useFeed from "./hooks/useFeed.js";
import useAuth from "./hooks/useAuth.js";
import useFollowing from "./hooks/useFollowing.js";
import { jump } from "./utils/navigation.js";

export default function App() {
  const { user, modal, open, login, close } = useAuth();

  const [filter, setFilter] = useState("All Posts"),
    [query, setQuery] = useState("");
  const name = user?.username;

  const following = useFollowing(name, open);
  const feed = useFeed(filter === "Following" && name ? name : null);
  function choose(value) {
    if (!name && ["Liked", "My Posts", "Following"].includes(value))
      return open();
    setFilter(value);
  }
  function go(value) {
    setQuery("");
    choose(value);
    jump("feed");
  }

  function onAccount() {
    if (!user) return open();
    setFilter("All Posts");
    login(null);
  }
  function onHome() {
    setFilter("All Posts");
    setQuery("");
    window.scrollTo(0, 0);
  }
  function addPost(post) {
    feed.prepend(post);
    go("All Posts");
  }
  return (
    <>
      <Header user={user} onAccount={onAccount} />
      <main>
        <SearchBar query={query} search={setQuery} name={name} />

        <Composer name={name} open={open} add={addPost} />
        <Feed
          feed={feed}
          filter={filter}
          query={query}
          name={name}
          choose={choose}
          go={go}
          open={open}
          update={feed.replace}
          following={following}
        />
      </main>
      <BottomNav filter={filter} go={go} onHome={onHome} />
      {modal && <AuthDialog close={close} login={login} />}
    </>
  );
}
