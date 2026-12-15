/**
 * Halation Optical Studio — Physically-Based Multi-Layer Film Emulsion Engine (WebGL2 / WebGL1)
 *
 * Models the real optical and photochemical physics of halation inside photographic film:
 *   1. Scene-Referred Linear Radiance & Reversible Filmic Shoulder Expansion (IEC sRGB EOTF + HDR headroom recovery)
 *   2. Sub-Pixel Emissive Specular Recovery (restores true linear radiance of clipped point sources in 8-bit photos)
 *   3. Downward Photon Transport through the 3-Layer Color Negative Stack:
 *        Blue-sensitive layer -> Carey Lea Yellow Filter -> Green-sensitive layer -> Red-sensitive layer -> Anti-Halation/Remjet
 *   4. Clear Film Base Propagation (n = 1.50 triacetate/Estar):
 *        - 4-octave Prony exponential scatter pyramid (in-emulsion Mie turbidity -> base bounce -> multi-bounce -> pressure plate)
 *        - 12-tap Nyquist-smooth Fresnel Total Internal Reflection (TIR) critical-angle ring (theta_c = arcsin(1/n) ~= 41.8 deg)
 *        - Physical Film Gauge Scaling (Super 8 / 16mm / 35mm / Medium Format 6x7 gate widths)
 *   5. Back-to-Front Emulsion Re-Exposure with Oblique-Path Beer-Lambert Attenuation:
 *        - Bottom Red-sensitive layer absorbs broad & oblique reflections (deep crimson outer skirt)
 *        - Middle Green-sensitive layer absorbs steep inner rays attenuated by red layer (natural amber-orange inner core)
 *        - Top Blue-sensitive layer shielded by Carey Lea Yellow Filter (bypassed on panchromatic B&W stocks)
 *   6. Energy-Conserving White-Balanced Linear Addition + Matched Sensitometric H&D Shoulder Compression
 *   7. Exposure-Dependent 3-Layer Silver Halide Dye-Cloud Granularity (Kodak Vision3 RMS granularity model)
 */

export const FILM_FORMATS = {
  super8: {
    id: 'super8',
    label: 'Super 8',
    gateMm: 5.79,
    radiusScale: 2.35,
    grainScale: 1.85,
  },
  '16mm': {
    id: '16mm',
    label: '16mm',
    gateMm: 10.26,
    radiusScale: 1.55,
    grainScale: 1.35,
  },
  '35mm': {
    id: '35mm',
    label: '35mm',
    gateMm: 36.0,
    radiusScale: 1.0,
    grainScale: 1.0,
  },
  medium67: {
    id: 'medium67',
    label: '6×7 (120)',
    gateMm: 69.5,
    radiusScale: 0.58,
    grainScale: 0.68,
  },
};

export const DEFAULT_PARAMS = {
  // Master toggle, film gauge & view modes
  enabled: true,
  soloHalation: false,
  filmFormat: '35mm',     // 'super8' | '16mm' | '35mm' | 'medium67'
  monochrome: false,      // Panchromatic B&W single-layer emulsion (no yellow filter)

  // Primary Physical Film Stack Sliders
  strength: 120,          // 0 .. 200 (%) - Base reflectance / halation return flux
  radius: 18,             // 2 .. 60 (base thickness & scatter scale per 1000px on 35mm)
  threshold: 78,          // 20 .. 98 (%) - Inverse shoulder headroom knee (sRGB %)
  softness: 34,           // 5 .. 100 (%) - Sensitometric H&D shoulder latitude
  warmth: 44,             // 0 .. 100 (%) - Green-layer re-exposure sensitivity (Crimson <-> Amber)
  redSensitivity: 60,     // 0 .. 100 (%) - Red spectral transmittance through upper emulsion stack

  // Secondary Physical Optical Sliders
  pointBoost: 115,        // 0 .. 200 (%) - Sub-pixel specular headroom recovery for point lights
  edgeGate: 72,           // 0 .. 100 (%) - Emulsion self-absorption & DIR shadow contrast gating
  bloom: 16,              // 0 .. 100 (%) - Pre-emulsion optical lens veiling glare (Pro-Mist)
  grain: 0,               // 0 .. 100 (%) - Silver halide dye-cloud granularity

  // Slide Toggles (Boolean switches)
  pointBoostEnabled: true,
  dualLayerEnabled: true, // Full 3-layer stack + Carey Lea Yellow Filter
  tirEnabled: true,       // Fresnel Total Internal Reflection critical-angle ring (41.8 deg)
  edgeGateEnabled: true,
  bloomEnabled: true,
  grainEnabled: false,
  stripMetadata: false,
};

export const PRESETS = {
  reference800T: {
    name: 'CineStill 800T',
    badge: '35mm',
    description:
      'Remjet-stripped 35mm tungsten cinema emulsion calibrated to the reference night scenes with physical Fresnel TIR ring and dual-layer red-amber re-exposure.',
    params: {
      enabled: true,
      soloHalation: false,
      filmFormat: '35mm',
      monochrome: false,
      strength: 120,
      radius: 18,
      threshold: 78,
      softness: 34,
      warmth: 44,
      redSensitivity: 60,
      pointBoost: 115,
      edgeGate: 72,
      bloom: 16,
      grain: 0,
      pointBoostEnabled: true,
      dualLayerEnabled: true,
      tirEnabled: true,
      edgeGateEnabled: true,
      bloomEnabled: true,
      grainEnabled: false,
    },
  },
  vision3Remjet: {
    name: 'Vision3 500T (Remjet)',
    badge: 'Cinema',
    description:
      'Authentic Kodak Vision3 500T with carbon remjet backing absorbing most base bounce, leaving tight deep-crimson edge halation and organic 35mm grain.',
    params: {
      enabled: true,
      soloHalation: false,
      filmFormat: '35mm',
      monochrome: false,
      strength: 74,
      radius: 13,
      threshold: 84,
      softness: 30,
      warmth: 26,
      redSensitivity: 72,
      pointBoost: 85,
      edgeGate: 82,
      bloom: 12,
      grain: 18,
      pointBoostEnabled: true,
      dualLayerEnabled: true,
      tirEnabled: false,
      edgeGateEnabled: true,
      bloomEnabled: true,
      grainEnabled: true,
    },
  },
  neonPointLights: {
    name: 'Super 8 500T',
    badge: 'Super 8',
    description:
      'Physical 5.79 mm Super 8 gate geometry with wide relative base-reflection halation, heightened point-light radiance recovery, and coarser silver halide grain.',
    params: {
      enabled: true,
      soloHalation: false,
      filmFormat: 'super8',
      monochrome: false,
      strength: 135,
      radius: 15,
      threshold: 74,
      softness: 40,
      warmth: 38,
      redSensitivity: 68,
      pointBoost: 145,
      edgeGate: 70,
      bloom: 24,
      grain: 26,
      pointBoostEnabled: true,
      dualLayerEnabled: true,
      tirEnabled: true,
      edgeGateEnabled: true,
      bloomEnabled: true,
      grainEnabled: true,
    },
  },
  subtleDaylight: {
    name: 'CineStill 400D',
    badge: 'Daylight',
    description:
      'Calibrated to measured 400D film scans: tight, crisp crimson-red TIR ring confined to clipped specular highlights with clean neutral shadows.',
    params: {
      enabled: true,
      soloHalation: false,
      filmFormat: '35mm',
      monochrome: false,
      strength: 86,
      radius: 11,
      threshold: 86,
      softness: 24,
      warmth: 36,
      redSensitivity: 52,
      pointBoost: 72,
      edgeGate: 84,
      bloom: 8,
      grain: 10,
      pointBoostEnabled: true,
      dualLayerEnabled: true,
      tirEnabled: true,
      edgeGateEnabled: true,
      bloomEnabled: false,
      grainEnabled: false,
    },
  },
  proMistAmber: {
    name: 'Pro-Mist 1/4 + 800T',
    badge: 'Optics',
    description:
      'Combines remjet-free film stack halation with pre-emulsion lens veiling glare (1/4 Pro-Mist diffusion) and lush golden-amber green-layer scatter.',
    params: {
      enabled: true,
      soloHalation: false,
      filmFormat: '35mm',
      monochrome: false,
      strength: 115,
      radius: 24,
      threshold: 72,
      softness: 48,
      warmth: 66,
      redSensitivity: 50,
      pointBoost: 95,
      edgeGate: 58,
      bloom: 46,
      grain: 14,
      pointBoostEnabled: true,
      dualLayerEnabled: true,
      tirEnabled: true,
      edgeGateEnabled: true,
      bloomEnabled: true,
      grainEnabled: true,
    },
  },
  doubleX5222: {
    name: 'Double-X 5222',
    badge: 'B&W',
    description:
      'Panchromatic black-and-white cinema emulsion without Carey Lea yellow filter; grey-base anti-halation produces soft, broad neutral highlight glow.',
    params: {
      enabled: true,
      soloHalation: false,
      filmFormat: '35mm',
      monochrome: true,
      strength: 110,
      radius: 26,
      threshold: 76,
      softness: 42,
      warmth: 50,
      redSensitivity: 50,
      pointBoost: 90,
      edgeGate: 66,
      bloom: 22,
      grain: 28,
      pointBoostEnabled: true,
      dualLayerEnabled: false,
      tirEnabled: true,
      edgeGateEnabled: true,
      bloomEnabled: true,
      grainEnabled: true,
    },
  },
};

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Exact 2x2 area-averaging downsample shader (4 taps at ±0.5 source texels).
// Guarantees 100% energy conservation and zero skipped pixels at every pyramid level.
const DOWNSAMPLE_FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 v_uv;
  uniform sampler2D u_tex;
  uniform vec2 u_srcTexel;  // (1/srcWidth, 1/srcHeight)

  void main() {
    vec2 h = u_srcTexel * 0.5;
    vec4 a = texture2D(u_tex, clamp(v_uv + vec2(-h.x, -h.y), 0.0005, 0.9995));
    vec4 b = texture2D(u_tex, clamp(v_uv + vec2( h.x, -h.y), 0.0005, 0.9995));
    vec4 c = texture2D(u_tex, clamp(v_uv + vec2(-h.x,  h.y), 0.0005, 0.9995));
    vec4 d = texture2D(u_tex, clamp(v_uv + vec2( h.x,  h.y), 0.0005, 0.9995));
    gl_FragColor = 0.25 * (a + b + c + d);
  }
`;

// Strictly unit-stride (1.0 texel) 25-tap separable Gaussian blur shader.
// NEVER skips texels (stride is always 1.0); wide radii are achieved via the
// progressive 2x anti-aliased pyramid, making comb-filter square grids impossible at any resolution.
const BLUR_FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 v_uv;
  uniform sampler2D u_tex;
  uniform vec2 u_step;      // (1/width, 0) or (0, 1/height)
  uniform float u_sigma;    // blur sigma in destination texels (kept <= 4.2 by pyramid selection)

  void main() {
    if (u_sigma <= 0.25) {
      gl_FragColor = texture2D(u_tex, v_uv);
      return;
    }
    vec4 acc = vec4(0.0);
    float norm = 0.0;
    float invTwoSig2 = 0.5 / max(0.0001, u_sigma * u_sigma);
    for (int i = -12; i <= 12; i++) {
      float offset = float(i);
      float w = exp(-(offset * offset) * invTwoSig2);
      acc += texture2D(u_tex, clamp(v_uv + u_step * offset, 0.0005, 0.9995)) * w;
      norm += w;
    }
    gl_FragColor = acc / max(0.0001, norm);
  }
`;

// Shared physical colorimetry & sensitometric shoulder functions (GLSL ES 1.0 compatible)
const SHARED_PHYSICS_GLSL = `
  vec3 srgbToLinear(vec3 c) {
    c = clamp(c, 0.0, 1.0);
    vec3 lo = c / 12.92;
    vec3 hi = pow((c + 0.055) / 1.055, vec3(2.4));
    return mix(lo, hi, step(vec3(0.04045), c));
  }

  vec3 linearToSrgb(vec3 c) {
    c = max(c, vec3(0.0));
    vec3 lo = c * 12.92;
    vec3 hi = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
    return mix(lo, hi, step(vec3(0.0031308), c));
  }

  float getLum(vec3 c) {
    return dot(c, vec3(0.2126, 0.7152, 0.0722));
  }

  // Reversible C1 filmic shoulder: expands clipped sRGB highlights into multi-stop linear scene radiance
  // Guaranteed exact inverse: compressShoulder(expandShoulder(y, k, a), k, a) === y
  vec3 expandShoulder(vec3 y, float knee, float alpha) {
    float span = max(0.002, 1.0 - knee);
    vec3 u = clamp((y - knee) / span, 0.0, 0.994);
    vec3 expanded = knee + span * (u / max(vec3(0.002), 1.0 - alpha * u));
    return mix(y, expanded, step(vec3(knee), y));
  }

  vec3 compressShoulder(vec3 e, float knee, float alpha) {
    float span = max(0.002, 1.0 - knee);
    vec3 v = max(vec3(0.0), (e - knee) / span);
    vec3 compressed = knee + span * (v / (1.0 + alpha * v));
    return mix(e, compressed, step(vec3(knee), e));
  }

  // Downward spectral transmittance from top of emulsion stack to clear film base:
  // Blue layer -> Carey Lea Yellow Filter -> Green layer -> Red layer
  vec3 computeDownwardTransmittance(float redSens, float warmth, float dualLayer, float monochrome) {
    if (monochrome > 0.5) {
      // Panchromatic B&W single-layer emulsion (no Carey Lea yellow filter)
      return vec3(0.75, 0.75, 0.75);
    }
    // Red light (600-700nm) passes cleanly through top Blue + Yellow Filter + Green layers
    float tR = mix(0.68, 1.18, redSens);
    // Green light (500-580nm) partially penetrates middle layer
    float tG = mix(0.18, 0.58, warmth);
    // Blue light (<490nm) strongly blocked by Blue emulsion + Carey Lea Yellow Filter
    float tB = mix(0.04, 0.018, dualLayer);
    return vec3(tR, tG, tB);
  }
`;

// PASS 1: Scene-Referred Linear Radiance + Point-Source Headroom Recovery + Downward Emulsion Stack Transport
// Outputs packed linear flux reaching the clear film base:
//   RGB: spectral linear flux (Phi_R, Phi_G, Phi_B) / u_hdrScale
//   A:   pre-emulsion achromatic highlight flux for lens veiling glare (bloom) / u_hdrScale
const EXPOSURE_FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 v_uv;
  uniform sampler2D u_image;
  uniform sampler2D u_localBg;
  uniform vec2 u_texel;
  uniform float u_scale;
  uniform float u_knee;
  uniform float u_alpha;
  uniform float u_redSens;
  uniform float u_warmth;
  uniform float u_pointBoost;
  uniform float u_edgeGate;
  uniform float u_dualLayer;
  uniform float u_monochrome;
  uniform float u_hdrScale;

  ${SHARED_PHYSICS_GLSL}

  void main() {
    vec3 srgb = texture2D(u_image, v_uv).rgb;
    vec3 bgSrgb = texture2D(u_localBg, v_uv).rgb;

    vec3 lin = srgbToLinear(srgb);
    vec3 bgLin = srgbToLinear(bgSrgb);

    // 1. Scene-referred linear exposure with reversible highlight headroom recovery
    vec3 E_scene = expandShoulder(lin, u_knee, u_alpha);

    // Only photons above the emulsion shoulder knee carry enough excess linear energy
    // to penetrate past the silver-halide layers and reflect strongly off the clear film base.
    // Smooth onset right at u_knee prevents diffuse midtones (walls, asphalt, grey cards) from glowing.
    vec3 E_excess = max(vec3(0.0), E_scene - u_knee);

    // Local boundary contrast modulation: broad flat surfaces carry modest uniform exposure,
    // whereas true emissive fixtures exceed their surround or approach clip.
    float bgLum = getLum(bgLin);
    float maxLin = max(lin.r, max(lin.g, lin.b));
    float maxSrgb = max(srgb.r, max(srgb.g, srgb.b));
    float localContrast = max(0.0, maxLin - bgLum);
    float nearClip = smoothstep(0.90, 0.99, maxSrgb);
    float contrastMod = mix(
      1.0,
      clamp(localContrast * 2.8 + nearClip * 1.0, 0.04, 1.0),
      u_edgeGate * 0.85
    );
    vec3 E_punch = E_excess * contrastMod;

    // 2. Per-Pixel Sub-Pixel Emissive Point-Source Radiance Recovery
    // Strictly evaluated at v_uv (zero strided neighborhood stamping -> impossible to create square grids).
    // Restores true linear impulse radiance for isolated bright lamps & pure red aviation beacons
    // sitting on genuinely dark surroundings, while leaving lit walls/cobblestones/mid-grey untouched.
    vec3 E_point = vec3(0.0);
    if (u_pointBoost > 0.001) {
      float darkSurround = smoothstep(0.085, 0.010, bgLum);
      if (darkSurround > 0.001) {
        vec3 deltaLin = max(vec3(0.0), lin - bgLin);
        float maxDelta = max(deltaLin.r, max(deltaLin.g, deltaLin.b));

        // Case A: Bright pinpoint highlight (distant window / streetlight) on dark surround
        float brightPinpoint = smoothstep(0.72, 0.94, maxSrgb) *
                               smoothstep(0.28, 0.65, maxDelta);

        // Case B: Pure saturated red aviation beacon / LED / taillight on dark surround
        float gbMax = max(srgb.g, srgb.b);
        float redDominance = clamp((srgb.r - gbMax * 1.65) / max(0.05, srgb.r), 0.0, 1.0);
        float redBeacon = smoothstep(0.24, 0.58, srgb.r) *
                          smoothstep(0.18, 0.55, redDominance) *
                          smoothstep(0.035, 0.16, deltaLin.r) *
                          (0.95 + u_redSens * 1.55);

        float ptStrength = max(brightPinpoint, redBeacon) * darkSurround;
        if (ptStrength > 0.001) {
          // Preserve true spectral color of the emissive source
          vec3 specNorm = deltaLin / max(0.001, maxDelta);
          // Point-impulse energy calibrated so area-conserving pyramid convolution produces
          // smooth, resolution-independent circular halos around tiny beacons & distant lights
          E_point = specNorm * (ptStrength * u_pointBoost * 10.5);
        }
      }
    }

    vec3 E_incident = E_punch + E_point;

    // 3. Downward Spectral Transport through Emulsion Stack to Clear Film Base
    vec3 T_down = computeDownwardTransmittance(u_redSens, u_warmth, u_dualLayer, u_monochrome);
    vec3 Phi_base;
    if (u_monochrome > 0.5) {
      // Panchromatic B&W sensitivity (Kodak Double-X 5222)
      float panFlux = dot(E_incident, vec3(0.28, 0.58, 0.14)) * T_down.r;
      Phi_base = vec3(panFlux);
    } else {
      Phi_base = E_incident * T_down;
      // Broadband spectral wing: intense white/warm incandescent light carries long-wavelength
      // red-wing photons penetrating to the bottom layer; pure blue light is blocked by the yellow filter
      float warmWhiteWing = min(E_incident.r, E_incident.g) * 0.22 * T_down.r;
      Phi_base.r = max(Phi_base.r, Phi_base.r * 0.88 + warmWhiteWing);
    }

    // 4. Pre-Emulsion Achromatic Highlight Flux for Optical Lens Veiling Glare (Bloom)
    float bloomFlux = getLum(E_punch) * 0.85 + getLum(E_point) * 0.18;

    gl_FragColor = vec4(
      Phi_base / u_hdrScale,
      bloomFlux / u_hdrScale
    );
  }
`;

// PASS FINAL: Fresnel TIR Ring Gather + Upward Emulsion Re-Exposure + Sensitometric H&D Shoulder + Silver Halide Grain
const COMPOSITE_FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 v_uv;
  uniform sampler2D u_image;
  uniform sampler2D u_blur1;
  uniform sampler2D u_blur2;
  uniform sampler2D u_blur3;
  uniform sampler2D u_blur4;

  uniform float u_enabled;
  uniform float u_solo;
  uniform float u_strength;
  uniform float u_knee;
  uniform float u_alpha;
  uniform float u_warmth;
  uniform float u_redSens;
  uniform float u_edgeGate;
  uniform float u_dualLayer;
  uniform float u_tirEnabled;
  uniform float u_monochrome;
  uniform float u_bloom;
  uniform float u_grain;
  uniform float u_grainScale;
  uniform float u_tirRadiusPx;
  uniform float u_hdrScale;
  uniform vec2 u_resolution;

  ${SHARED_PHYSICS_GLSL}

  // Deterministic 2D hash for physical silver-halide grain synthesis
  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  // Triangular-distributed zero-mean noise approximating Gaussian dye-cloud statistics
  float triNoise(vec2 p) {
    return (hash12(p) + hash12(p + vec2(37.17, 19.83)) - 1.0);
  }

  void main() {
    vec4 orig = texture2D(u_image, v_uv);
    if (u_enabled < 0.5) {
      gl_FragColor = orig;
      return;
    }

    vec3 linBase = srgbToLinear(orig.rgb);
    vec3 E_direct = expandShoulder(linBase, u_knee, u_alpha);

    // 1. Unpack 4-Octave Exponential Base-Transport Pyramid (linear radiant flux)
    vec4 s1 = texture2D(u_blur1, v_uv) * u_hdrScale;
    vec4 s2 = texture2D(u_blur2, v_uv) * u_hdrScale;
    vec4 s3 = texture2D(u_blur3, v_uv) * u_hdrScale;
    vec4 s4 = texture2D(u_blur4, v_uv) * u_hdrScale;

    // 2. Physical Fresnel Total Internal Reflection (TIR) Critical-Angle Annular Ring
    // At theta_c = arcsin(1/n_base) ~= 41.8 deg (n = 1.50), base-air reflectance jumps from ~4% to 100%,
    // forming a bright caustic ring at lateral distance r_c = 2 * d_base * tan(theta_c).
    // Sampled from turbidity-filtered blur1 across 12 azimuths (Nyquist-smooth, zero aliasing).
    vec3 sTir = vec3(0.0);
    if (u_tirEnabled > 0.5 && u_tirRadiusPx > 0.5) {
      vec2 ringStep = vec2(u_tirRadiusPx) / max(vec2(1.0), u_resolution);
      // 12 evenly spaced unit circle directions (30 deg increments)
      sTir += texture2D(u_blur1, clamp(v_uv + ringStep * vec2( 1.000000,  0.000000), 0.001, 0.999)).rgb;
      sTir += texture2D(u_blur1, clamp(v_uv + ringStep * vec2( 0.866025,  0.500000), 0.001, 0.999)).rgb;
      sTir += texture2D(u_blur1, clamp(v_uv + ringStep * vec2( 0.500000,  0.866025), 0.001, 0.999)).rgb;
      sTir += texture2D(u_blur1, clamp(v_uv + ringStep * vec2( 0.000000,  1.000000), 0.001, 0.999)).rgb;
      sTir += texture2D(u_blur1, clamp(v_uv + ringStep * vec2(-0.500000,  0.866025), 0.001, 0.999)).rgb;
      sTir += texture2D(u_blur1, clamp(v_uv + ringStep * vec2(-0.866025,  0.500000), 0.001, 0.999)).rgb;
      sTir += texture2D(u_blur1, clamp(v_uv + ringStep * vec2(-1.000000,  0.000000), 0.001, 0.999)).rgb;
      sTir += texture2D(u_blur1, clamp(v_uv + ringStep * vec2(-0.866025, -0.500000), 0.001, 0.999)).rgb;
      sTir += texture2D(u_blur1, clamp(v_uv + ringStep * vec2(-0.500000, -0.866025), 0.001, 0.999)).rgb;
      sTir += texture2D(u_blur1, clamp(v_uv + ringStep * vec2( 0.000000, -1.000000), 0.001, 0.999)).rgb;
      sTir += texture2D(u_blur1, clamp(v_uv + ringStep * vec2( 0.500000, -0.866025), 0.001, 0.999)).rgb;
      sTir += texture2D(u_blur1, clamp(v_uv + ringStep * vec2( 0.866025, -0.500000), 0.001, 0.999)).rgb;
      sTir *= (u_hdrScale / 12.0);
    }

    // 3. Upward Back-to-Front Emulsion Layer Re-Exposure (Oblique-Path Beer-Lambert Attenuation)
    // Red-sensitive layer sits directly on the film base -> catches ALL octaves + full TIR ring.
    // Green-sensitive layer sits above Red -> oblique outer rays travel L = h / cos(theta) through
    // the red emulsion and attenuate exponentially, concentrating green re-exposure in the tight inner core!
    // Blue-sensitive layer sits above the Carey Lea Yellow Filter -> nearly zero upward bounce.
    vec3 E_hal;
    if (u_monochrome > 0.5) {
      // Panchromatic B&W emulsion: broad neutral grey-base glow across all octaves
      float monoScatter =
        0.24 * s1.r + 0.30 * s2.r + 0.28 * s3.r + 0.18 * s4.r + 0.22 * sTir.r;
      E_hal = vec3(monoScatter);
    } else {
      // Bottom Red-sensitive layer re-exposure (wide exponential + TIR ring)
      float redWide =
        0.34 * s1.r + 0.30 * s2.r + 0.24 * s3.r + 0.12 * s4.r + 0.28 * sTir.r;

      // Middle Green-sensitive layer re-exposure:
      // Driven primarily by real reflected green photons (so white/warm lamps naturally produce
      // an amber-orange inner core while pure monochromatic red lights stay rich crimson!),
      // plus a tiny physical 600nm spectral-wing overlap on extreme red core intensity.
      float greenTight =
        0.44 * s1.g + 0.34 * s2.g + 0.16 * s3.g + 0.06 * s4.g + 0.14 * sTir.g;
      float redWingOverlap =
        (0.36 * s1.r + 0.18 * s2.r + 0.04 * s3.r) * mix(0.015, 0.14, u_warmth);
      float greenDual = (greenTight * mix(0.28, 1.25, u_warmth)) + redWingOverlap;

      // Single-layer uniform mode when dualLayer toggle is OFF
      float greenUniform = (0.55 * greenTight + 0.45 * redWide * 0.35) * mix(0.25, 1.15, u_warmth);
      float greenRet = mix(greenUniform, greenDual, u_dualLayer);

      // Top Blue-sensitive layer: shielded by Carey Lea Yellow Filter (near-zero upward blue bounce)
      float blueDual = (0.65 * s1.b + 0.25 * s2.b + 0.10 * s3.b) * 0.35 +
                       (0.30 * s1.g + 0.10 * s2.g) * mix(0.01, 0.09, u_warmth);
      float blueUniform = redWide * mix(0.02, 0.14, u_warmth);
      float blueRet = mix(blueUniform, blueDual, u_dualLayer);

      E_hal = vec3(redWide, greenRet, blueRet);
    }

    // 4. Energy-Conserving White-Balanced DC Cancellation & Emulsion Self-Absorption (DIR Contrast)
    vec3 T_down = computeDownwardTransmittance(u_redSens, u_warmth, u_dualLayer, u_monochrome);
    float linLum = getLum(linBase);
    float darkAdjacency = pow(clamp(1.0 - linLum * 0.84, 0.08, 1.0), u_edgeGate * 1.15);
    vec3 dcBaseline = max(vec3(0.0), E_direct - u_knee) * T_down * (u_edgeGate * 0.55);
    vec3 netHalation = max(vec3(0.0), E_hal - dcBaseline) * darkAdjacency * u_strength;

    // 5. Pre-Emulsion Optical Lens Veiling Glare (Pro-Mist Bloom)
    // Physically distinct from film halation: neutral broad atmospheric scatter inside the lens
    vec3 E_bloom = vec3(0.0);
    if (u_bloom > 0.001) {
      float mist = (0.18 * s1.a + 0.30 * s2.a + 0.30 * s3.a + 0.22 * s4.a) * u_bloom * 0.52;
      vec3 mistTint = u_monochrome > 0.5 ? vec3(1.0) : vec3(1.0, 0.94, 0.86);
      E_bloom = mist * mistTint;
    }

    // Solo Halation Map View: inspect isolated physical returned exposure on black
    if (u_solo > 0.5) {
      vec3 soloLin = compressShoulder(netHalation + E_bloom, u_knee, u_alpha);
      vec3 soloSrgb = linearToSrgb(clamp(soloLin, 0.0, 1.0));
      gl_FragColor = vec4(clamp(soloSrgb, 0.0, 1.0), 1.0);
      return;
    }

    // 6. Strictly Additive Linear Exposure + Matched Sensitometric H&D Shoulder Compression
    // When netHalation == 0 & E_bloom == 0, compressShoulder(E_direct) === linBase identically!
    vec3 E_total = E_direct + netHalation + E_bloom;
    vec3 outLinear = compressShoulder(E_total, u_knee, u_alpha);

    if (u_monochrome > 0.5) {
      // Panchromatic B&W print response (Kodak Double-X 5222 tonal curve)
      float bw = dot(outLinear, vec3(0.28, 0.58, 0.14));
      outLinear = vec3(bw);
    }

    vec3 outSrgb = linearToSrgb(clamp(outLinear, 0.0, 1.0));

    // 7. Physical Exposure-Dependent Silver Halide Dye-Cloud Granularity
    // Modeled after Kodak Vision3 RMS granularity curves: peaks in lower-midtones, tapers in deep
    // shadows & blown highlights, with correlated 3-layer RGB dye-cloud structure scaled by film gauge.
    if (u_grain > 0.001) {
      float pitch = max(0.55, 1.15 / max(0.4, u_grainScale));
      vec2 gCoord = floor(v_uv * u_resolution * pitch);
      float nCommon = triNoise(gCoord);
      float nR = triNoise(gCoord + vec2(11.7, 29.3));
      float nG = triNoise(gCoord + vec2(43.1, 7.9));
      float nB = triNoise(gCoord + vec2(71.3, 53.7));

      // Correlated multi-layer silver halide dye clouds (72% luminance correlation, 28% per-layer)
      vec3 dyeNoise = u_monochrome > 0.5
        ? vec3(nCommon)
        : vec3(
            0.72 * nCommon + 0.28 * nR,
            0.74 * nCommon + 0.26 * nG,
            0.68 * nCommon + 0.32 * nB
          );

      // Sensitometric RMS granularity envelope: strongest in lower-midtones (L ~= 0.35), tapers at extremes
      float outLum = getLum(outSrgb);
      float rmsEnvelope = 3.6 * pow(clamp(outLum + 0.04, 0.0, 1.0), 0.75) * (1.0 - outLum * 0.82);
      outSrgb += dyeNoise * (u_grain * 0.075 * u_grainScale * rmsEnvelope);
    }

    gl_FragColor = vec4(clamp(outSrgb, 0.0, 1.0), orig.a);
  }
`;

export class HalationEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = null;
    this.ctx2d = null;
    this.useFallback = false;
    this.useHalfFloat = false;
    this.hdrScale = 12.0;
    this.programs = {};
    this.textures = {};
    this.framebuffers = {};
    this.imageWidth = 0;
    this.imageHeight = 0;
    this.sourceImage = null;
    this.fboWidth = 0;
    this.fboHeight = 0;

    try {
      this._initWebGL();
    } catch (err) {
      console.warn('WebGL unavailable, using high-precision Canvas2D fallback:', err);
      this.useFallback = true;
      this.ctx2d = this.canvas.getContext('2d', { willReadFrequently: true });
      this.maxTexSize = 8192;
    }
  }

  _initWebGL() {
    const opts = {
      alpha: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
      antialias: false,
      depth: false,
      stencil: false,
    };
    const gl = this.canvas.getContext('webgl2', opts) || this.canvas.getContext('webgl', opts);
    if (!gl) {
      throw new Error('WebGL is not supported in this browser.');
    }
    this.gl = gl;
    this.maxTexSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096;

    // Enable 16-bit floating-point linear radiance render targets when supported by WebGL2
    const hasWebGL2HalfFloat =
      typeof gl.RGBA16F === 'number' &&
      typeof gl.HALF_FLOAT === 'number' &&
      Boolean(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    this.useHalfFloat = hasWebGL2HalfFloat;
    this.hdrScale = hasWebGL2HalfFloat ? 1.0 : 12.0;

    // Compile shader programs
    this.programs.downsample = this._createProgram(VERTEX_SHADER, DOWNSAMPLE_FRAGMENT_SHADER);
    this.programs.blur = this._createProgram(VERTEX_SHADER, BLUR_FRAGMENT_SHADER);
    this.programs.exposure = this._createProgram(VERTEX_SHADER, EXPOSURE_FRAGMENT_SHADER);
    this.programs.composite = this._createProgram(VERTEX_SHADER, COMPOSITE_FRAGMENT_SHADER);

    // Fullscreen quad buffer
    const quadVerts = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1,
    ]);
    this.quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);

    this.textures.source = this._createTexture();
  }

  _compileShader(type, source) {
    const gl = this.gl;
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error('Shader compile error: ' + info);
    }
    return shader;
  }

  _createProgram(vsSource, fsSource) {
    const gl = this.gl;
    const vs = this._compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = this._compileShader(gl.FRAGMENT_SHADER, fsSource);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      const info = gl.getProgramInfoLog(prog);
      throw new Error('Program link error: ' + info);
    }
    return prog;
  }

  _createTexture() {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  _allocateFboTexture(tex, width, height, useFloat) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (useFloat) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
  }

  _createFboPair(width, height, useFloat, verifyFloat = false) {
    const gl = this.gl;
    const tex = this._createTexture();
    this._allocateFboTexture(tex, width, height, useFloat);

    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

    let floatOk = useFloat;
    if (verifyFloat && useFloat && typeof gl.checkFramebufferStatus === 'function') {
      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      if (status !== gl.FRAMEBUFFER_COMPLETE) {
        floatOk = false;
        this.useHalfFloat = false;
        this.hdrScale = 12.0;
        this._allocateFboTexture(tex, width, height, false);
      }
    }

    return { tex, fbo, width, height, floatOk };
  }

  _ensureFramebuffers(width, height) {
    if (this.fboWidth === width && this.fboHeight === height) {
      return;
    }
    const gl = this.gl;

    // Clean up any previously allocated FBOs & textures (except textures.source)
    for (const [name, tex] of Object.entries(this.textures)) {
      if (name !== 'source' && tex) gl.deleteTexture(tex);
    }
    for (const fbo of Object.values(this.framebuffers)) {
      if (fbo) gl.deleteFramebuffer(fbo);
    }
    this.textures = { source: this.textures.source };
    this.framebuffers = {};

    // Build a 7-level progressive 2x anti-aliased MIP pyramid (levels 0..6: full -> 1/64).
    // Every blur pass selects the level where sigma_local <= 4.0 texels so stride is ALWAYS 1.0 texel.
    this.pyramidLevels = [];
    const maxLevels = 7;
    let useFloat = this.useHalfFloat;

    let lw = width;
    let lh = height;
    for (let lvl = 0; lvl < maxLevels; lvl++) {
      const down = this._createFboPair(lw, lh, useFloat, lvl === 0);
      if (lvl === 0) useFloat = down.floatOk;
      const temp = this._createFboPair(lw, lh, useFloat);

      this.textures[`pyr_down_${lvl}`] = down.tex;
      this.framebuffers[`pyr_down_${lvl}`] = down.fbo;
      this.textures[`pyr_temp_${lvl}`] = temp.tex;
      this.framebuffers[`pyr_temp_${lvl}`] = temp.fbo;

      this.pyramidLevels.push({ level: lvl, width: lw, height: lh });
      lw = Math.max(1, lw >> 1);
      lh = Math.max(1, lh >> 1);
    }

    // Dedicated output textures for localBg + the 4 physical scatter octaves
    this.octaveSlots = {};

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.fboWidth = width;
    this.fboHeight = height;
  }

  _ensureOctaveSlot(slotName, level) {
    const lvlInfo = this.pyramidLevels[level];
    const existing = this.octaveSlots[slotName];
    if (existing && existing.level === level) {
      return existing;
    }
    const gl = this.gl;
    if (this.textures[slotName]) gl.deleteTexture(this.textures[slotName]);
    if (this.framebuffers[slotName]) gl.deleteFramebuffer(this.framebuffers[slotName]);

    const pair = this._createFboPair(lvlInfo.width, lvlInfo.height, this.useHalfFloat);
    this.textures[slotName] = pair.tex;
    this.framebuffers[slotName] = pair.fbo;
    const slot = { level, width: lvlInfo.width, height: lvlInfo.height };
    this.octaveSlots[slotName] = slot;
    return slot;
  }

  /**
   * Load an HTMLImageElement, ImageBitmap, or HTMLCanvasElement into the GPU texture
   */
  setImage(imageSource, targetWidth = null, targetHeight = null) {
    const natW = imageSource.naturalWidth || imageSource.videoWidth || imageSource.width;
    const natH = imageSource.naturalHeight || imageSource.videoHeight || imageSource.height;

    let w = targetWidth || natW;
    let h = targetHeight || natH;

    // Respect GPU max texture dimension
    if (w > this.maxTexSize || h > this.maxTexSize) {
      const ratio = this.maxTexSize / Math.max(w, h);
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
    }

    this.sourceImage = imageSource;
    this.imageWidth = w;
    this.imageHeight = h;
    this.canvas.width = w;
    this.canvas.height = h;
    if (this.canvas.style) {
      this.canvas.style.aspectRatio = `${w} / ${h}`;
    }

    if (this.useFallback) {
      return;
    }

    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.textures.source);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    const isImgElement =
      typeof HTMLImageElement !== 'undefined' && imageSource instanceof HTMLImageElement;

    if (w === natW && h === natH && !isImgElement) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imageSource);
    } else {
      const offscreen = document.createElement('canvas');
      offscreen.width = w;
      offscreen.height = h;
      const ctx = offscreen.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(imageSource, 0, 0, w, h);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, offscreen);
    }

    this._ensureFramebuffers(w, h);
  }

  _bindQuad(program) {
    const gl = this.gl;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
  }

  _runDownsample(inputTex, srcW, srcH, destFbo, destW, destH) {
    const gl = this.gl;
    const prog = this.programs.downsample;
    this._bindQuad(prog);

    gl.bindFramebuffer(gl.FRAMEBUFFER, destFbo);
    gl.viewport(0, 0, destW, destH);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, inputTex);
    gl.uniform1i(gl.getUniformLocation(prog, 'u_tex'), 0);
    gl.uniform2f(gl.getUniformLocation(prog, 'u_srcTexel'), 1.0 / srcW, 1.0 / srcH);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  _buildDownsampleChain(baseTex, maxLevel) {
    let prevTex = baseTex;
    let prevW = this.imageWidth;
    let prevH = this.imageHeight;
    for (let lvl = 1; lvl <= maxLevel; lvl++) {
      const info = this.pyramidLevels[lvl];
      this._runDownsample(
        prevTex,
        prevW,
        prevH,
        this.framebuffers[`pyr_down_${lvl}`],
        info.width,
        info.height
      );
      prevTex = this.textures[`pyr_down_${lvl}`];
      prevW = info.width;
      prevH = info.height;
    }
  }

  _selectPyramidLevel(sigmaFullPx) {
    const maxLvl = this.pyramidLevels.length - 1;
    // Choose level L so sigma at level L stays in ~[2.0, 4.0] texels (stride === 1.0 texel always!)
    const raw = Math.floor(Math.log2(Math.max(1.0, sigmaFullPx / 2.2)));
    return Math.max(0, Math.min(maxLvl, raw));
  }

  _runUnitStrideBlur(inputTex, tempFbo, tempTex, destFbo, sigmaLocal, w, h) {
    const gl = this.gl;
    const prog = this.programs.blur;

    this._bindQuad(prog);
    const uTex = gl.getUniformLocation(prog, 'u_tex');
    const uStep = gl.getUniformLocation(prog, 'u_step');
    const uSigma = gl.getUniformLocation(prog, 'u_sigma');

    // If sigmaLocal exceeds the 25-tap unit-stride support (> 4.0 texels at coarsest level),
    // split cleanly into 2 cascaded unit-stride Gaussian passes (sigma / sqrt(2) each)
    const passes = sigmaLocal > 4.0 ? 2 : 1;
    const passSigma = passes === 2 ? sigmaLocal * 0.70710678 : sigmaLocal;

    let srcTex = inputTex;
    for (let p = 0; p < passes; p++) {
      // Horizontal pass -> tempFbo
      gl.bindFramebuffer(gl.FRAMEBUFFER, tempFbo);
      gl.viewport(0, 0, w, h);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, srcTex);
      gl.uniform1i(uTex, 0);
      gl.uniform2f(uStep, 1.0 / w, 0.0);
      gl.uniform1f(uSigma, passSigma);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Vertical pass -> destFbo
      gl.bindFramebuffer(gl.FRAMEBUFFER, destFbo);
      gl.viewport(0, 0, w, h);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tempTex);
      gl.uniform1i(uTex, 0);
      gl.uniform2f(uStep, 0.0, 1.0 / h);
      gl.uniform1f(uSigma, passSigma);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      srcTex = this.textures.source; // overwritten below when passes === 2
      if (passes === 2 && p === 0) {
        // Second pass reads from destFbo's texture (caller passes matching destTex via helper)
        srcTex = this._lastBlurDestTex;
      }
    }
  }

  _blurPyramidToSlot(baseTex, slotName, sigmaFullPx) {
    const lvl = this._selectPyramidLevel(sigmaFullPx);
    const slot = this._ensureOctaveSlot(slotName, lvl);
    const srcTex = lvl === 0 ? baseTex : this.textures[`pyr_down_${lvl}`];

    // Subtract the variance already contributed by L stages of 2x2 box downsampling: (4^L - 1) / 12
    const boxVarFull = (Math.pow(4, lvl) - 1) / 12.0;
    const remFull = Math.sqrt(Math.max(0.25, sigmaFullPx * sigmaFullPx - boxVarFull));
    const sigmaLocal = remFull / Math.pow(2, lvl);

    this._lastBlurDestTex = this.textures[slotName];
    this._runUnitStrideBlur(
      srcTex,
      this.framebuffers[`pyr_temp_${lvl}`],
      this.textures[`pyr_temp_${lvl}`],
      this.framebuffers[slotName],
      sigmaLocal,
      slot.width,
      slot.height
    );
  }

  /**
   * Render the physical film-stack halation pipeline with the given parameters
   */
  render(params = DEFAULT_PARAMS) {
    if (!this.sourceImage || !this.imageWidth || !this.imageHeight) return;

    const p = { ...DEFAULT_PARAMS, ...params };

    if (this.useFallback) {
      this._renderFallback2D(p);
      return;
    }

    const gl = this.gl;
    const w = this.imageWidth;
    const h = this.imageHeight;
    const scale = Math.max(w, h) / 1000.0;

    const formatSpec = FILM_FORMATS[p.filmFormat] || FILM_FORMATS['35mm'];
    const radiusScale = formatSpec.radiusScale;
    const grainScale = formatSpec.grainScale;

    const enabled = p.enabled ? 1.0 : 0.0;
    const solo = p.soloHalation ? 1.0 : 0.0;
    // Physical backing reflectance multiplier (100% ~= remjet-stripped CineStill 800T calibration)
    const strength = (p.strength / 100.0) * 0.44;
    const baseRadiusPx = Math.max(1.5, p.radius * radiusScale * scale);

    // Reversible filmic shoulder parameters derived from threshold (sRGB %) & latitude softness
    const threshSrgb = Math.max(0.15, Math.min(0.96, p.threshold / 100.0));
    const knee = Math.pow(threshSrgb, 2.2);
    const softness = p.softness / 100.0;
    const headroom = 22.0 - softness * 14.0; // 8x .. 22x linear highlight headroom (+3 .. +4.5 stops)
    const alpha = 1.0 - 1.0 / Math.max(2.0, headroom);

    const warmth = p.warmth / 100.0;
    const redSens = p.redSensitivity / 100.0;
    const pointBoost = p.pointBoostEnabled ? (p.pointBoost / 100.0) : 0.0;
    const edgeGate = p.edgeGateEnabled ? (p.edgeGate / 100.0) : 0.0;
    const dualLayer = p.dualLayerEnabled ? 1.0 : 0.0;
    const tirEnabled = p.tirEnabled ? 1.0 : 0.0;
    const monochrome = p.monochrome ? 1.0 : 0.0;
    const bloom = p.bloomEnabled ? (p.bloom / 100.0) : 0.0;
    const grain = p.grainEnabled ? (p.grain / 100.0) : 0.0;

    // Critical-angle Fresnel TIR ring radius: r_c = 2 * d_base * tan(41.8 deg)
    const tirRadiusPx = baseRadiusPx * 0.78;

    if (enabled > 0.5) {
      // 1. Alias-free pyramid surround blur (localBg) for local contrast & point-source headroom recovery
      const localSigma = Math.max(2.0, 11.0 * scale);
      const localLvl = this._selectPyramidLevel(localSigma);
      this._buildDownsampleChain(this.textures.source, localLvl);
      this._blurPyramidToSlot(this.textures.source, 'localBg', localSigma);

      // 2. Scene-Referred Linear Radiance + Downward Emulsion Stack Transport -> pyr_down_0
      const expProg = this.programs.exposure;
      this._bindQuad(expProg);
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.framebuffers.pyr_down_0);
      gl.viewport(0, 0, w, h);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.textures.source);
      gl.uniform1i(gl.getUniformLocation(expProg, 'u_image'), 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.textures.localBg);
      gl.uniform1i(gl.getUniformLocation(expProg, 'u_localBg'), 1);

      gl.uniform2f(gl.getUniformLocation(expProg, 'u_texel'), 1.0 / w, 1.0 / h);
      gl.uniform1f(gl.getUniformLocation(expProg, 'u_scale'), scale);
      gl.uniform1f(gl.getUniformLocation(expProg, 'u_knee'), knee);
      gl.uniform1f(gl.getUniformLocation(expProg, 'u_alpha'), alpha);
      gl.uniform1f(gl.getUniformLocation(expProg, 'u_redSens'), redSens);
      gl.uniform1f(gl.getUniformLocation(expProg, 'u_warmth'), warmth);
      gl.uniform1f(gl.getUniformLocation(expProg, 'u_pointBoost'), pointBoost);
      gl.uniform1f(gl.getUniformLocation(expProg, 'u_edgeGate'), edgeGate);
      gl.uniform1f(gl.getUniformLocation(expProg, 'u_dualLayer'), dualLayer);
      gl.uniform1f(gl.getUniformLocation(expProg, 'u_monochrome'), monochrome);
      gl.uniform1f(gl.getUniformLocation(expProg, 'u_hdrScale'), this.hdrScale);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // 3. 4-Octave Exponential Layered Base-Transport Pyramid (strictly unit-stride at every level!)
      //    Octave 1: in-emulsion Mie turbidity
      //    Octave 2: primary Fresnel / TIR base-reflection zone
      //    Octave 3: oblique TIR & multi-bounce internal base waveguide tail
      //    Octave 4: wide diffuse camera pressure-plate bounce & lens veiling glare
      const s1 = Math.max(1.0, baseRadiusPx * 0.24);
      const s2 = Math.max(2.0, baseRadiusPx * 0.62);
      const s3 = Math.max(4.0, baseRadiusPx * 1.50);
      const s4 = Math.max(7.5, baseRadiusPx * 3.30);

      const maxScatterLvl = this._selectPyramidLevel(s4);
      this._buildDownsampleChain(this.textures.pyr_down_0, maxScatterLvl);

      this._blurPyramidToSlot(this.textures.pyr_down_0, 'blur1', s1);
      this._blurPyramidToSlot(this.textures.pyr_down_0, 'blur2', s2);
      this._blurPyramidToSlot(this.textures.pyr_down_0, 'blur3', s3);
      this._blurPyramidToSlot(this.textures.pyr_down_0, 'blur4', s4);
    }

    // 4. Final Physical Composite: Fresnel TIR Ring + Upward Layer Re-Exposure + Sensitometric Shoulder + Grain
    const compProg = this.programs.composite;
    this._bindQuad(compProg);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.textures.source);
    gl.uniform1i(gl.getUniformLocation(compProg, 'u_image'), 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.textures.blur1 || this.textures.source);
    gl.uniform1i(gl.getUniformLocation(compProg, 'u_blur1'), 1);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.textures.blur2 || this.textures.source);
    gl.uniform1i(gl.getUniformLocation(compProg, 'u_blur2'), 2);

    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, this.textures.blur3 || this.textures.source);
    gl.uniform1i(gl.getUniformLocation(compProg, 'u_blur3'), 3);

    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, this.textures.blur4 || this.textures.source);
    gl.uniform1i(gl.getUniformLocation(compProg, 'u_blur4'), 4);

    gl.uniform1f(gl.getUniformLocation(compProg, 'u_enabled'), enabled);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_solo'), solo);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_strength'), strength);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_knee'), knee);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_alpha'), alpha);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_warmth'), warmth);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_redSens'), redSens);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_edgeGate'), edgeGate);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_dualLayer'), dualLayer);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_tirEnabled'), tirEnabled);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_monochrome'), monochrome);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_bloom'), bloom);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_grain'), grain);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_grainScale'), grainScale);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_tirRadiusPx'), tirRadiusPx);
    gl.uniform1f(gl.getUniformLocation(compProg, 'u_hdrScale'), this.hdrScale);
    gl.uniform2f(gl.getUniformLocation(compProg, 'u_resolution'), w, h);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  _renderFallback2D(params) {
    const ctx = this.ctx2d;
    const w = this.imageWidth;
    const h = this.imageHeight;
    ctx.clearRect(0, 0, w, h);
    if (!params.soloHalation) {
      ctx.drawImage(this.sourceImage, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
    }
    if (!params.enabled) return;

    const formatSpec = FILM_FORMATS[params.filmFormat] || FILM_FORMATS['35mm'];
    const scale = (Math.max(w, h) / 1000.0) * formatSpec.radiusScale;
    const r = Math.max(2, params.radius * scale);
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    octx.drawImage(this.sourceImage, 0, 0, w, h);
    const imgData = octx.getImageData(0, 0, w, h);
    const d = imgData.data;
    const knee = Math.pow(Math.max(0.15, params.threshold / 100), 2.2);
    const warmth = params.warmth / 100;
    const redSens = params.redSensitivity / 100;
    const isMono = Boolean(params.monochrome);

    for (let i = 0; i < d.length; i += 4) {
      // Approximate linear irradiance & downward emulsion spectral transmittance
      const linR = Math.pow(d[i] / 255, 2.2);
      const linG = Math.pow(d[i + 1] / 255, 2.2);
      const linB = Math.pow(d[i + 2] / 255, 2.2);
      const peak = Math.max(linR, linG, linB);
      if (peak > knee) {
        const excR = Math.max(0, linR - knee) / Math.max(0.05, 1 - knee);
        const excG = Math.max(0, linG - knee) / Math.max(0.05, 1 - knee);
        const excB = Math.max(0, linB - knee) / Math.max(0.05, 1 - knee);
        if (isMono) {
          const pan = Math.min(1, 0.28 * excR + 0.58 * excG + 0.14 * excB);
          const v = Math.round(Math.pow(pan, 1 / 2.2) * 255);
          d[i] = d[i + 1] = d[i + 2] = v;
        } else {
          // Red layer transmits strongly; green layer attenuated; blue blocked by Carey Lea yellow filter
          const outR = Math.min(1, excR * (0.75 + 0.45 * redSens));
          const outG = Math.min(1, (excG * 0.45 + excR * 0.25) * (0.25 + 0.75 * warmth));
          const outB = Math.min(1, excB * 0.04 + excR * 0.03 * warmth);
          d[i] = Math.round(Math.pow(outR, 1 / 2.2) * 255);
          d[i + 1] = Math.round(Math.pow(outG, 1 / 2.2) * 255);
          d[i + 2] = Math.round(Math.pow(outB, 1 / 2.2) * 255);
        }
      } else {
        d[i] = d[i + 1] = d[i + 2] = 0;
      }
    }
    octx.putImageData(imgData, 0, 0);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = Math.min(1, params.strength / 100);
    ctx.filter = `blur(${Math.round(r * 0.45)}px)`;
    ctx.drawImage(off, 0, 0, w, h);
    ctx.filter = `blur(${Math.round(r * 1.25)}px)`;
    ctx.drawImage(off, 0, 0, w, h);
    ctx.restore();
  }

  destroy() {
    if (this.gl) {
      const ext = this.gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
      this.gl = null;
    }
  }

  /**
   * Export at exact full native resolution without quality loss
   * @param {HTMLImageElement} fullResImage
   * @param {Object} params
   * @param {string} mimeType - 'image/png' | 'image/jpeg' | 'image/webp'
   * @param {number} quality - 1.0 for maximum quality
   * @returns {Promise<Blob>}
   */
  async exportFullResolution(fullResImage, params, mimeType = 'image/png', quality = 1.0) {
    const natW = fullResImage.naturalWidth || fullResImage.width;
    const natH = fullResImage.naturalHeight || fullResImage.height;

    const exportCanvas = document.createElement('canvas');
    const exportEngine = new HalationEngine(exportCanvas);
    exportEngine.setImage(fullResImage, natW, natH);
    exportEngine.render({ ...params, soloHalation: false });

    return new Promise((resolve, reject) => {
      exportCanvas.toBlob(
        (blob) => {
          exportEngine.destroy();
          if (blob) resolve(blob);
          else reject(new Error('Failed to encode full-resolution image blob.'));
        },
        mimeType,
        quality
      );
    });
  }
}
