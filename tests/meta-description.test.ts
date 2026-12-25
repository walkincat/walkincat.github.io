import { describe, expect, test } from "bun:test";
import { getPost, metaDescription } from "../lib/posts";

describe("metaDescription", () => {
  const post = getPost("celo")!;
  test("is the summary when no other indexable post has it", () => expect(metaDescription(post)).toBe(post.summary!));
  test("falls back to the post title without a summary", () => {
    expect(metaDescription({ ...post, summary: undefined })).toBe(post.title);
  });
});
