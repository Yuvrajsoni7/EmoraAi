export default {
  distDir: process.env.EMORA_BUILD_DIR || (process.env.NODE_ENV === "development"
    ? (process.env.EMORA_DEV_DIR || ".next-preview")
    : ".next"),
  agentRules: false,
  experimental: { agentUpgrade: false },
};
