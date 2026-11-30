import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  StatisticsDashboard,
  createStatisticsDemoSource,
  parseStatisticsFilters,
  type DemoScenario,
} from "@/_pages/statistics";

function StatisticsPreview({ scenario }: { scenario: DemoScenario }) {
  const [client] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: false } } }),
  );
  const [state, setState] = useState(() =>
    parseStatisticsFilters(new URLSearchParams()),
  );
  const [source] = useState(() => createStatisticsDemoSource(scenario));
  return (
    <QueryClientProvider client={client}>
      <StatisticsDashboard state={state} onChange={setState} source={source} />
    </QueryClientProvider>
  );
}

const meta = {
  title: "Pages/Statistics",
  component: StatisticsPreview,
  args: { scenario: "default" },
  render: (args) => <StatisticsPreview key={args.scenario} {...args} />,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof StatisticsPreview>;

export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Empty: Story = { args: { scenario: "empty" } };
export const Loading: Story = { args: { scenario: "loading" } };
export const Error: Story = { args: { scenario: "error" } };
