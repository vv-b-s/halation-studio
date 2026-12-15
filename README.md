# Halation Optical Studio

A responsive desktop and mobile web application that simulates **physically-based photographic film halation** (modeling the real multi-layer emulsion stack, clear film base refraction, Fresnel Total Internal Reflection, Carey Lea yellow filter, and Kodak sensitometric H&D shoulder response) using a WebGL2 `RGBA16F` half-float linear optical pipeline, exporting at **full native resolution without losing quality**.

## Features

- **Physically-Based Multi-Layer Film Emulsion Engine (WebGL2 `RGBA16F` Linear HDR)**:
  - **Scene-Referred Linear Light & Reversible Filmic Shoulder**: Applies exact IEC sRGB EOTF + analytically invertible highlight headroom recovery (`compressShoulder(expandShoulder(y)) === y`) so unaffected areas stay bit-accurate while clipped highlights carry realistic multi-stop linear radiance.
  - **Downward & Upward 3-Layer Stack Transport**: Models incident light traveling top-to-bottom through **Blue-sensitive layer → Carey Lea Yellow Filter → Green-sensitive layer → Red-sensitive layer → Anti-Halation/Remjet → Clear Film Base ($n = 1.50$)**, reflecting off the base–air interface, and re-exposing back-to-front with oblique-path Beer-Lambert attenuation (producing natural amber-orange inner cores and deep crimson outer halos around white lamps, pure crimson around red beacons, and virtually zero red halation around pure blue light).
  - **4-Octave Exponential Base-Transport Pyramid + 12-Tap Fresnel TIR Ring**: Models in-emulsion Mie turbidity, critical-angle Total Internal Reflection ($\theta_c = \arcsin(1/n) \approx 41.8^\circ$), multi-bounce base scatter, and diffuse camera pressure-plate backscatter.
  - **Physical Film Gauge Scaling (`Super 8`, `16mm`, `35mm`, `6×7`)**: Scales relative halation spread and silver halide dye-cloud granularity from real film gate widths (`5.79 mm`, `10.26 mm`, `36.0 mm`, `69.5 mm`).
  - **6 Calibrated Film Stock Profiles**: **CineStill 800T**, **Vision3 500T (Remjet)**, **Super 8 500T**, **CineStill 400D**, **Pro-Mist 1/4 + 800T**, and **Double-X 5222 (Panchromatic B&W)**.
  - **Exposure-Dependent Silver Halide Dye-Cloud Grain** & **Pre-Emulsion Lens Veiling Glare (Pro-Mist)** physically separated from film halation.
- **Exact Image Metadata & Filename/Title Preservation**:
  - Preserves original binary image metadata chunks (**EXIF**, **XMP**, **ICC Color Profile**, **IPTC**, **PNG `eXIf`/`tEXt`/`iTXt`/`zTXt`/`pHYs`/`tIME`**, and **WebP `EXIF`/`XMP `/`ICCP`**) and exports with the **exact same filename and title** as the uploaded image by default.
  - Includes a **Strip Image Metadata** slide toggle (`#toggle-stripMetadata`) to optionally remove all camera/location/EXIF/XMP metadata on export.
- **Automatic Session & Uploaded Photo Caching**:
  - Automatically caches the last uploaded image (raw binary bytes + metadata + filename) and current studio slider/toggle state in **IndexedDB** (with `localStorage` fallback), so an accidental page refresh restores your exact photo and settings right where you left off.
- **Built-in Reference Test Scenes**:
  - Includes **Example 1 (Night Kiosk)** and **Example 2 (Cobblestone Streetlamp)** with interactive **Split vs Input** and **Split vs Expected Target** comparison modes.
- **Zero-Quality-Loss Native Export**:
  - Renders and exports directly at the photo's original pixel dimensions (`naturalWidth × naturalHeight`) in **Lossless PNG**, **100% JPEG**, or **100% WebP**.

## Running Automated Whole-Project Tests & Coverage

The project includes comprehensive unit and end-to-end headless Chromium tests covering the entire codebase (`halation-engine.js`, `app.js`, `metadata-utils.js`, `session-cache.js`, `index.html`, and `styles.css`) with Node.js and Browser V8 code coverage enforcement:

- [`tests/engine.test.js`](./tests/engine.test.js): Tests `FILM_FORMATS`, `DEFAULT_PARAMS`, all 6 `PRESETS`, `HalationEngine` WebGL2 `RGBA16F` half-float & `RGBA8` HDR-packed multi-pass rendering (12 passes), FBO allocation/resizing, `maxTexSize` clamping, `exportFullResolution`, `destroy()`, and Canvas2D fallback.
- [`tests/cache.test.js`](./tests/cache.test.js): Tests `session-cache.js` uploaded photo and studio state persistence across both primary `IndexedDB` storage and `localStorage` fallback.
- [`tests/metadata.test.js`](./tests/metadata.test.js): Tests `metadata-utils.js` lossless metadata extraction and injection across JPEG (`APP1` EXIF, `APP1` XMP, `APP2` ICC, `APP13` IPTC, `COM`), PNG (`eXIf`, `tEXt`, `iTXt`, `pHYs`, `tIME`), and WebP (`VP8`, `VP8L`, `VP8X`, `EXIF`, `XMP `, `ICCP`), cross-format conversions, and Little/Big-Endian TIFF EXIF titles.
- [`tests/ui.test.js`](./tests/ui.test.js): Full headless Chromium E2E test suite verifying UI layout, physical optical engine spectral & gauge accuracy (including Carey Lea yellow filter blue blocking, red/white halation, TIR ring, identity at 0 strength, and Super 8 > 35mm > 6×7 scaling), all 10 sliders, all 10 slide toggles, all 4 film formats, all 6 presets, reset button, Hold Original, Split Curtain, zoom/pan, mobile tabs, uploads, >2048px native export, metadata preservation/stripping, refresh recovery, PWA support, and whole-project Browser V8 line coverage (`>= 88%` overall).

```bash
npm test
```

## Hosting on GitHub Pages

This project is 100% static client-side HTML/CSS/ES-Modules with zero build dependencies and includes `.nojekyll` and `.github/workflows/deploy.yml` (which runs `npm test` automatically before deploying to GitHub Pages).
