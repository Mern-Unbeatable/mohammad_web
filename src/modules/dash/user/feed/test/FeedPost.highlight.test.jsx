import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { configureStore } from "@reduxjs/toolkit";
import FeedPost from "../components/post/FeedPost";
import { toFeedPostModel, userFeedReducer } from "@/features/dash/user/feed";
import { userProfileReducer } from "@/features/dash/user/profile";
import { anna, originalPost } from "@/features/dash/user/feed/feedRepostFixtures";

const renderPost = (props = {}) =>
  renderToStaticMarkup(
    <Provider
      store={configureStore({
        reducer: { userFeed: userFeedReducer, userProfile: userProfileReducer },
        preloadedState: {
          userProfile: {
            ...userProfileReducer(undefined, { type: "@@init" }),
            user: anna,
          },
        },
      })}
    >
      <MemoryRouter>
        <FeedPost post={toFeedPostModel(originalPost())} {...props} />
      </MemoryRouter>
    </Provider>,
  );

describe("FeedPost shared-link highlight", () => {
  it("marks the shared post so the feed can scroll to it", () => {
    const html = renderPost({ highlighted: true });
    expect(html).toContain('id="feed-post-orig"');
    expect(html).toContain("Shared post");
    expect(html).toContain('aria-current="true"');
    expect(html).toContain("border-primary");
  });

  it("leaves a normal feed card unmarked", () => {
    const html = renderPost();
    expect(html).toContain('id="feed-post-orig"');
    expect(html).not.toContain("Shared post");
    expect(html).not.toContain("aria-current");
  });
});
