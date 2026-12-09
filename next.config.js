const path = require('node:path');

/** @type {import('next').NextConfig} */
module.exports = {
  output: 'export',
  experimental: { useTypeScriptCli: true },
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  webpack(config) {
    // Treat interface icons as React components and diagram outputs as file URLs.
    const nextImageRule = config.module.rules.find((rule) => rule.test?.test?.('.svg'));
    nextImageRule.exclude = /\.svg$/i;
    config.module.rules.push(
      {
        test: /\.svg$/i,
        include: path.resolve(__dirname, 'public/svg'),
        issuer: /\.[jt]sx?$/,
        use: [{ loader: '@svgr/webpack', options: { icon: true } }],
      },
      {
        test: /\.svg$/i,
        include: path.resolve(__dirname, 'src/examples'),
        type: 'asset/resource',
        generator: { filename: 'static/media/[name].[contenthash:8][ext]' },
      },
    );
    return config;
  },
};
