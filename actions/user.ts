"use server";
import { auth } from "@/auth/auth";
import { db } from "@/database";
import { users } from "@/database/schema/users";
import { action } from "@/utils/safe-action";
import { eq, like, or, asc } from "drizzle-orm";
import { z } from "zod";

//======================
//==== Search User =====
//======================

const SearchUserSchema = z.object({
  query: z.string(),
});

type SearchUserSchema = z.infer<typeof SearchUserSchema>;

const _searchUser = async (params: SearchUserSchema) => {
  const q = params.query?.trim() ?? "";
  const pattern = `%${q}%`;

  if (q.length) {
    return await db
      .select()
      .from(users)
      .where(
        or(like(users.name, pattern), like(users.email, pattern))
      )
      .orderBy(asc(users.name), asc(users.email))
      .limit(100);
  }

  return await db
    .select()
    .from(users)
    .orderBy(asc(users.name), asc(users.email))
    .limit(100);
};

export const searchUser = action(SearchUserSchema, _searchUser);

//===========================
//==== Update User Data =====
//===========================

const UpdateUserSchema = z.object({
  bio: z.string(),
});

type UpdateUserSchema = z.infer<typeof UpdateUserSchema>;

const _updateUserData = async (params: UpdateUserSchema) => {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  };

  await db
    .update(users)
    .set({
      bio: params.bio,
    })
    .where(eq(users.id, session.user.id));
};

export const updateUserData = action(UpdateUserSchema, _updateUserData);
