const fs = require("node:fs");
const crypto = require("node:crypto");
const { defineConfig } = require("@playwright/test");

const cert = new crypto.X509Certificate(fs.readFileSync(process.env.BNB_LOOPBACK_CERT));
const key = cert.publicKey.export({type: "spki",format:"der"});
const pin = crypto.createHash("sha256").update(key).digest("base64");

module.exports = defineConfig({
  workers: 1,
  timeout: 90000,
  expect: { timeout: 12000 },
  use: {
    baseURL: process.env.BNB_BASE_URL,
    channel: process.env.BNB_BROWSER || "chrome",
    launchOptions: {args: ["--ignore-certificate-errors-spki-list="+pin]},
  },
});
