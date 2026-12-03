import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ServerHealthView } from "./server-health-view";

const meta = {
  title: "Widgets/ServerHealth",
  component: ServerHealthView,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof ServerHealthView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    metrics: {
      cpuUsagePercent: 38,
      memoryUsagePercent: 64,
      memoryUsedGb: 10.2,
      memoryTotalGb: 16,
      activeUsers: 12,
      updatedAt: "2026-12-02T14:02:41.000Z",
    },
  },
};

export const HighLoad: Story = {
  args: {
    metrics: {
      cpuUsagePercent: 78,
      memoryUsagePercent: 93,
      memoryUsedGb: 14.9,
      memoryTotalGb: 16,
      activeUsers: 47,
      updatedAt: "2026-12-02T14:05:10.000Z",
    },
  },
};

export const Loading: Story = {
  args: {
    isLoading: true,
  },
};

export const WithError: Story = {
  args: {
    isError: true,
    onRetry: () => {},
  },
};

export const StaleWithError: Story = {
  args: {
    isError: true,
    metrics: {
      cpuUsagePercent: 42,
      memoryUsagePercent: 68,
      memoryUsedGb: 10.9,
      memoryTotalGb: 16,
      activeUsers: 14,
      updatedAt: "2026-12-02T14:02:41.000Z",
    },
    onRetry: () => {},
  },
};
