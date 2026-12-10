// Build the offline edition using only Node's standard library.
const fs = require("node:fs");
const path = require("node:path");
const root = __dirname;
const read = (name) => fs.readFileSync(path.join(root, name), "utf8");
const data = (name, mime) =>
  "data:" + mime + ";base64," + fs.readFileSync(path.join(root, name)).toString("base64");
const script = (source) => "<script>\n" + source.replace(/<\/script/gi, "<\\/script") + "\n</script>";

let html = read("index.html");
const mark = data("assets/mark.svg", "image/svg+xml");
html = html.replaceAll("assets/mark.svg", mark);
const css = read("src/studio.css").replace("../assets/Anton.ttf", data("assets/Anton.ttf", "font/ttf"));
html = html.replace(
  /<link\s+rel="stylesheet"\s+href="src\/studio\.css"\s*\/?>/,
  () => "<style>\n" + css + "\n</style>",
);
html = html.replace(/<script\s+src="([^"]+)"\s*>\s*<\/script>/g, (_, name) => {
  const vendors =
    name === "src/export.js"
      ? ["assets/encoder.js", "assets/mux.js", "assets/archive.js"].map((path) => script(read(path))).join("")
      : "";
  return vendors + script(read(name));
});
const notices = [
  "Anton — Google Fonts, SIL Open Font License",
  read("assets/Anton-LICENSE.txt"),
  "h264-mp4-encoder — https://github.com/TrevorSundberg/h264-mp4-encoder",
  read("assets/H264-LICENSE.txt"),
  "This encoder includes minih264 and libmp4v2. Source and component licenses are available through the upstream repository.",
  "Mediabunny — https://github.com/Vanilagy/mediabunny",
  read("assets/Mediabunny-LICENSE.txt"),
  read("assets/AAC-notices.txt"),
  "fflate — https://github.com/101arrowz/fflate",
  read("assets/fflate-LICENSE.txt"),
].join("\n\n");
html = html.replace(
  "</body>",
  () => '<script type="text/plain" id="third-party-notices">' + notices + "</script>\n</body>",
);
fs.writeFileSync(path.join(root, "Loopcut Studio.html"), html, "utf8");
