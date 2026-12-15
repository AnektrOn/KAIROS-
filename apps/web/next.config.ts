import type { NextConfig } from "next";
import { join } from "path";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@kairos/bazi-profile",
    "@kairos/constellation-geo",
    "@kairos/narrative-engine",
    "@kairos/quiz-matrix",
    "@kairos/temporal-collision",
    "@kairos/yijing-core",
    "@kairos/yijing-contracts",
    "@kairos/yijing-ui-labels",
  ],
  outputFileTracingRoot: join(__dirname, "..", ".."),
};

export default nextConfig;