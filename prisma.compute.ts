import { defineComputeConfig } from "@prisma/compute-sdk/config";

export default defineComputeConfig({
  app: {
    name: "Demo",
    region: "eu-central-1",
    framework: "custom",
    httpPort: 3000,
    build: {
      command: "npm run build:compute",
      outputDirectory: ".compute-output",
      entrypoint: "dist/src/main.js",
    },
  },
});
