"use client";

import React, { useEffect } from "react";
import { Input } from "@nextui-org/react";
import { useAction } from "next-safe-action/hooks";
import { searchUser } from "@/actions/user";
import PeopleItem from "./PeopleItem";
import { debounce } from "@/utils/helper";
import NoData from "@/components/common/NoData";

const SearchContainer = () => {
  const { execute, result, status } = useAction(searchUser);

  useEffect(() => {
    const getInitialUsersList = async () => {
      await execute({ query: "" });
    };
    getInitialUsersList();
  }, [execute]);

  const onChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    await execute({ query: event.target.value });
  };

  const usersList = result?.data;
  const hasUsers = Array.isArray(usersList) && usersList.length > 0;
  const showEmpty =
    status === "hasSucceeded" && Array.isArray(usersList) && usersList.length === 0;

  return (
    <div className="p-4 mx-auto">
      <Input
        placeholder="Search for someone"
        name="search-user"
        size="sm"
        radius="sm"
        className="mb-4"
        onChange={debounce(onChange, 500, false)}
      />
      {status === "executing" ? (
        <p className="text-center text-secondary text-sm mt-4">Loading…</p>
      ) : hasUsers ? (
        usersList.map((user) => {
          return <PeopleItem key={user.id} user={user} />;
        })
      ) : showEmpty ? (
        <NoData message="No users found!" />
      ) : null}
    </div>
  );
};

export default SearchContainer;
