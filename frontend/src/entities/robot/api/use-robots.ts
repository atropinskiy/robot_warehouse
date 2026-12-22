import { getRobots } from "@/shared/api";
import { useQuery } from "@tanstack/react-query";

export const robotsQueryKey = ["robots"] as const;

export const useRobots = () =>
  useQuery({
    queryKey: robotsQueryKey,
    queryFn: () => getRobots(),
  });
