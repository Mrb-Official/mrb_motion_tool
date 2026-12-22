import path from "path";
import { Config } from "@remotion/cli/config";

const modules = [path.resolve(__dirname, "node_modules"), "node_modules"];

Config.overrideWebpackConfig((config) => ({
  ...config,
  resolve: { ...config.resolve, modules },
}));
Config.setVideoImageFormat("png");
Config.setOverwriteOutput(true);
