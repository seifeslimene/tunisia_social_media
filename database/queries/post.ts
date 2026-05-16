import { db } from '@/database';
import { posts } from '@/database/schema/posts';
import { eq, desc, and, sql } from 'drizzle-orm';
import { users } from '@/database/schema/users';
import { likes } from '@/database/schema/likes';
import { PostDataType } from '@/types/interafce';

function likeCountSubquery() {
  return sql<number>`(select count(*) from ${likes} where ${likes.postId} = ${posts.id})`.as(
    'likes'
  );
}

/** Correlated count of comment rows; use SQL `posts AS c` — Drizzle `alias()` in fragments can emit a bogus table name. */
function commentCountSubquery() {
  return sql<number>`(select count(*) from "posts" as "c" where "c"."parentId" = ${posts.id} and "c"."type" = 'comment')`.as(
    'comments'
  );
}

const postSelect = {
  id: posts.id,
  body: posts.body,
  createdOn: posts.createdOn,
  userId: posts.userId,
  parentId: posts.parentId,
  type: posts.type,
  user: users,
  likes: likeCountSubquery(),
  comments: commentCountSubquery(),
} as const;

export const fetchTopPosts = async (): Promise<PostDataType[]> => {
  return await db
    .select(postSelect)
    .from(posts)
    .innerJoin(users, eq(users.id, posts.userId))
    .where(eq(posts.type, 'post'))
    .orderBy(desc(posts.createdOn));
};

export const fetchUserPosts = async (
  userId: string
): Promise<PostDataType[]> => {
  return await db
    .select(postSelect)
    .from(posts)
    .innerJoin(users, eq(users.id, posts.userId))
    .where(and(eq(posts.userId, userId), eq(posts.type, 'post')))
    .orderBy(desc(posts.createdOn));
};

export const fetchPost = async (postId: number): Promise<PostDataType[]> => {
  return await db
    .select(postSelect)
    .from(posts)
    .innerJoin(users, eq(users.id, posts.userId))
    .where(eq(posts.id, postId))
    .limit(1);
};

export const fetchCommentsByPostId = async (
  postId: number
): Promise<PostDataType[]> => {
  return await db
    .select({
      id: posts.id,
      userId: posts.userId,
      parentId: posts.parentId,
      type: posts.type,
      body: posts.body,
      likes: likeCountSubquery(),
      comments: commentCountSubquery(),
      createdOn: posts.createdOn,
      user: users,
    })
    .from(posts)
    .innerJoin(users, eq(users.id, posts.userId))
    .where(and(eq(posts.parentId, postId), eq(posts.type, 'comment')))
    .orderBy(desc(posts.createdOn));
};
