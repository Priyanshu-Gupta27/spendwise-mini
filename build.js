const fs = require("node:fs");
const path = require("node:path");

const output = path.join(__dirname, "dist");
const files = ["index.html", "style.css", "app.js"];

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const file of files) {
  const source = path.join(__dirname, file);

  if (!fs.existsSync(source)) {
    throw new Error(`Required file missing: ${file}`);
  }

  fs.copyFileSync(source, path.join(output, file));
}

console.log("Static site copied to dist/");
