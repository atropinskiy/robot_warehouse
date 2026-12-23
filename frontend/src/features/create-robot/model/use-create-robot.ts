import { useMutation, useQueryClient } from "@tanstack/react-query";
import { robotsQueryKey } from "@/entities/robot";
import { createRobot } from "@/shared/api";

export function useCreateRobot() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRobot,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: robotsQueryKey }),
  });
}
