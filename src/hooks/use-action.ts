"use client";

import { useMutation, useQueryClient, type UseMutationOptions } from "@tanstack/react-query";

/** A write to the server. When it succeeds, everything on screen is fetched again. */
export function useAction<Input = void, Output = unknown>(
  run: (input: Input) => Promise<Output>,
  options: Omit<UseMutationOptions<Output, Error, Input>, "mutationFn"> = {},
) {
  const client = useQueryClient();
  return useMutation({
    ...options,
    mutationFn: run,
    onSettled: () => client.invalidateQueries(),
  });
}
