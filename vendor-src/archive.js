import { zipSync } from "fflate";

// MP4s are already compressed. Store each file with its UTF-8 name.
window.LoopcutZip = (files) => zipSync(files, { level: 0 });
