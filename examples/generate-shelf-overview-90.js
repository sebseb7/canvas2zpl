import { runShelfOverview } from "./lib/run-shelf-overview.js";

await runShelfOverview({
  rotate90: true,
  basenamePrefix: "shelf-57x32-90",
  overviewFilename: "shelf-overview-90.png",
});
