import type { ResourceType } from "../types";

export const resourceTypes: ResourceType[] = ["fruit", "meat", "fish"];

export const resourceLabels: Record<ResourceType, string> = {
  fruit: "果物",
  meat: "お肉",
  fish: "お魚",
};

/** 暗い背景の上で読める明るさにした資源の色 */
export const resourceColors: Record<ResourceType, string> = {
  fruit: "#4ade80",
  meat: "#fb8585",
  fish: "#6cb2ff",
};

export const thresholds = [
  { key: 1, label: "1枚以上" },
  { key: 2, label: "2枚以上" },
  { key: 3, label: "3枚以上" },
] as const;
