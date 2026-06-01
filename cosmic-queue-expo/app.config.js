module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...(config.extra ?? {}),
    hfModel: process.env.HF_MODEL,
    hfToken: process.env.HF_TOKEN
  }
});
