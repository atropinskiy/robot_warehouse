import { createMockSource } from "../mocks/mock-source";
import type { StatisticsSource } from "./statistics-source";

// Точка замены на HTTP-адаптер. Компоненты и query options не импортируют фикстуры.
export const statisticsSource: StatisticsSource = createMockSource();
