"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { getCurrentUserProfile } from "@/lib/users/getCurrentUserProfile";
import type { CurrentUserProfile } from "@/types/users/profile";

type UseCurrentUserProfileOptions = {
  initialData?: CurrentUserProfile | null;
};

export function useCurrentUserProfile(options: UseCurrentUserProfileOptions = {}) {
  const queryClient = useQueryClient();
  const [userId, setUserId] = useState<string | null>(
    options.initialData?.id ?? null,
  );

  useEffect(() => {
    const supabase = createClient();
    let isMounted = true;

    const loadUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (isMounted) {
        setUserId(data.user?.id ?? null);
      }
    };

    loadUser();

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUserId(session?.user?.id ?? null);
        queryClient.removeQueries({ queryKey: ["current-user-profile"] });
      },
    );

    return () => {
      isMounted = false;
      subscription?.subscription.unsubscribe();
    };
  }, [queryClient]);

  const shouldUseInitialData =
    options.initialData && options.initialData.id === userId;

  return useQuery({
    queryKey: ["current-user-profile", userId ?? "anonymous"],
    queryFn: getCurrentUserProfile,
    staleTime: options.initialData ? Infinity : 300_000,
    refetchOnMount: options.initialData ? false : "always",
    enabled: userId !== null,
    initialData: shouldUseInitialData ? options.initialData : undefined,
  });
}
