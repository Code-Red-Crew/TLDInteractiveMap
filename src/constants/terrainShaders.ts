/** Programs that the graphics card runs to draw the 3D map (GLSL). */

/** Light from the north-west, as on the drawn map, and haze in the distance. */
const LIGHT_AND_HAZE = `
uniform vec3 eye;
uniform vec3 haze;
uniform vec2 hazeReach;

const vec3 SUN = normalize(vec3(-0.55, 0.75, -0.45));
/** What the snow gives back to the sides that the sun does not reach. */
const vec3 SNOW_LIGHT = normalize(vec3(0.45, 0.1, 0.85));

float light(vec3 normal) {
  return 0.5 + 0.13 * normal.y + 0.44 * max(dot(normal, SUN), 0.0)
    + 0.17 * max(dot(normal, SNOW_LIGHT), 0.0);
}

/** Partly with one light for each triangle: rocks and slopes get edges, as those of paper folded by hand. */
vec3 folded(vec3 smoothNormal, vec3 position) {
  vec3 flatNormal = normalize(cross(dFdx(position), dFdy(position)));
  return normalize(mix(smoothNormal, flatNormal, 0.55));
}

vec3 inHaze(vec3 color, vec3 position) {
  float away = smoothstep(hazeReach.x, hazeReach.y, distance(eye, position));
  return mix(color, haze, away * 0.75);
}
`;

/** Snow, rock, earth and ice, told apart by how the land is painted. All of it is made up from noise: there is no picture of it. */
const DETAIL = `
float chance(vec2 cell) {
  vec3 p = fract(vec3(cell.xyx) * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

/** From 0 to 1, smooth, with hills one unit apart. */
float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 part = fract(p);
  part = part * part * (3.0 - 2.0 * part);
  return mix(
    mix(chance(cell), chance(cell + vec2(1.0, 0.0)), part.x),
    mix(chance(cell + vec2(0.0, 1.0)), chance(cell + vec2(1.0, 1.0)), part.x),
    part.y
  );
}

/** Whether something of this many metres is large enough to be seen. */
float seen(float metres, float grain) {
  return 1.0 - smoothstep(metres * 0.2, metres * 0.6, grain);
}

/** Thin lines that wind through each other. */
float cracks(vec2 p, float width) {
  vec2 bent = p + 0.7 * vec2(noise(p * 1.7), noise(p * 1.7 + 19.0));
  return 1.0 - smoothstep(0.0, width, abs(noise(bent) - 0.5));
}

/** Noise from above, and on cliffs from the sides: there it makes layers that lie flat. */
float layered(float often, vec3 normal) {
  vec3 p = at * often;
  vec3 share = pow(abs(normal), vec3(4.0));
  share /= share.x + share.y + share.z;
  return noise(p.xz + 7.0) * share.y
    + noise(vec2(p.z * 0.6, p.y * 2.4)) * share.x
    + noise(vec2(p.x * 0.6, p.y * 2.4) + 31.0) * share.z;
}

vec3 ground(vec3 paint, vec3 normal, float grain) {
  float brightness = dot(paint, vec3(0.3, 0.6, 0.1));
  float water = smoothstep(0.08, 0.14, paint.b - paint.r);
  float poison = smoothstep(0.32, 0.42, paint.r - paint.b);
  float earth = smoothstep(0.06, 0.12, paint.r - paint.b) * (1.0 - poison);
  float rock = smoothstep(0.8, 0.66, brightness) * (1.0 - water) * (1.0 - earth) * (1.0 - poison);
  float wet = max(water, poison);

  vec2 above = at.xz;
  float steep = smoothstep(0.8, 0.55, normal.y);
  float large = mix(0.53, layered(0.13, normal), seen(7.0, grain));
  float middle = mix(0.5, layered(0.55, normal), seen(1.8, grain));
  float small = mix(0.5, layered(2.3, normal), seen(0.43, grain));
  float rough = large * 0.45 + middle * 0.35 + small * 0.2;

  vec3 stone = vec3(0.5, 0.49, 0.47);
  vec3 snow = vec3(0.91, 0.93, 0.94);
  // Snow does not hold on cliffs, and lies in the hollows of rock that is flat.
  float bare = steep * smoothstep(0.42, 0.56, rough + steep * 0.12) * (1.0 - rock) * (1.0 - wet) * (1.0 - earth);
  paint = mix(paint, stone, bare * 0.6);
  float covered = rock * smoothstep(0.72, 0.9, normal.y) * smoothstep(0.52, 0.62, rough);
  paint = mix(paint, snow, covered * 0.6);
  float stony = max(rock * (1.0 - covered), bare);
  float gaps = cracks(above * 0.35, 0.035) * seen(0.5, grain) * (1.0 - steep);
  paint *= 1.0 + stony * ((rough - 0.5) * 0.5 - gaps * 0.22);
  // Drifts of snow, and stones in the earth.
  float snowy = (1.0 - stony) * (1.0 - wet) * (1.0 - earth);
  paint *= 1.0 + snowy * (rough - 0.5) * 0.13;
  paint *= 1.0 + earth * (rough - 0.5) * 0.4;

  // Small bumps catch the light.
  float reach = max(0.35, grain);
  vec2 lean = vec2(
    noise((above + vec2(reach, 0.0)) * 0.9) - noise((above - vec2(reach, 0.0)) * 0.9),
    noise((above + vec2(0.0, reach)) * 0.9) - noise((above - vec2(0.0, reach)) * 0.9)
  ) * seen(1.1, grain);
  vec3 bumpy = normalize(folded(normal, at) - vec3(lean.x, 0.0, lean.y) * (0.12 * snowy + 0.5 * stony + 0.2 * earth));
  vec3 dry = paint * light(bumpy);
  if (wet <= 0.0) return dry;

  // Ice has cracks and snow blown over it, open water has waves. Both shine.
  float open = water * smoothstep(0.62, 0.5, brightness);
  float ice = water * (1.0 - open);
  vec3 level = normalize(mix(vec3(0.0, 1.0, 0.0), normal, 0.35));
  // Long ones from two directions that bend a little.
  vec2 swept = above + 2.5 * vec2(noise(above * 0.07), noise(above * 0.07 + 30.0));
  vec2 waves = vec2(
    noise(vec2(dot(swept, vec2(0.80, 0.60)) * 0.75, dot(swept, vec2(-0.60, 0.80)) * 0.2)) - 0.5,
    noise(vec2(dot(swept, vec2(0.98, -0.17)) * 0.55, dot(swept, vec2(0.17, 0.98)) * 0.16) + 9.0) - 0.5
  ) * seen(1.4, grain);
  level = normalize(level + vec3(waves.x, 0.0, waves.y) * (0.04 + 0.14 * open + 0.06 * poison));
  float lines = max(cracks(above * 0.045, 0.012) * seen(0.7, grain), 0.7 * cracks(above * 0.17 + 5.0, 0.018) * seen(0.4, grain));
  vec3 deep = paint * (0.93 + 0.14 * large);
  deep = mix(deep, vec3(0.86, 0.93, 0.96), ice * max(lines * 0.55, smoothstep(0.56, 0.74, large * 0.6 + middle * 0.4) * 0.4));
  deep *= 1.0 + open * (waves.x + waves.y) * 0.22;
  vec3 look = normalize(eye - at);
  float away = pow(1.0 - max(dot(level, look), 0.0), 3.0);
  float glint = pow(max(dot(level, normalize(look + SUN)), 0.0), 220.0);
  vec3 shining = mix(deep * light(level), haze, away * 0.35) + glint * 0.12;
  return mix(dry, shining, wet);
}
`;

const HEADER = `#version 300 es
precision highp float;
`;

export const LAND_SHADERS = {
  vertex: `${HEADER}
uniform mat4 view;
uniform vec2 size;
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
out vec3 at;
out vec3 facing;
out vec2 spot;
void main() {
  at = position;
  facing = normal;
  spot = position.xz / size;
  gl_Position = view * vec4(position, 1.0);
}`,
  fragment: `${HEADER}${LIGHT_AND_HAZE}
uniform sampler2D surface;
in vec3 at;
in vec3 facing;
in vec2 spot;
uniform vec2 size;
/** 1 for land outdoors, 0 for floors, whose picture has all there is. */
uniform float detail;
out vec4 color;
${DETAIL}
void main() {
  vec3 normal = normalize(facing);
  // Metres that one pixel shows. What is smaller than that is left out, or it would flicker.
  float grain = max(length(dFdx(at)), length(dFdy(at)));
  // The edges of what is painted are a little torn.
  vec2 torn = (vec2(noise(at.xz * 0.9), noise(at.zx * 0.9 + 40.0)) - 0.5) * 1.6 * seen(1.1, grain) * detail;
  vec4 texel = texture(surface, spot + torn / size);
  if (texel.a < 0.5) discard;
  vec3 shaded = texel.rgb * light(folded(normal, at));
  if (detail > 0.0) shaded = ground(texel.rgb, normal, grain);
  color = vec4(inHaze(shaded, at), 1.0);
}`,
};

/** Shapes of one colour for each side. */
const SHAPE_FRAGMENT = `${HEADER}${LIGHT_AND_HAZE}
in vec3 at;
in vec3 facing;
in vec3 tone;
out vec4 color;
void main() {
  color = vec4(inHaze(tone * light(normalize(facing)), at), 1.0);
}`;

export const SHAPE_SHADERS = {
  vertex: `${HEADER}
uniform mat4 view;
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec3 paint;
out vec3 at;
out vec3 facing;
out vec3 tone;
void main() {
  at = position;
  facing = normal;
  tone = paint;
  gl_Position = view * vec4(position, 1.0);
}`,
  fragment: SHAPE_FRAGMENT,
};

/** The same for a shape that stands in many places. */
export const TREE_SHADERS = {
  vertex: `${HEADER}
uniform mat4 view;
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec3 paint;
layout(location = 3) in vec4 place;
out vec3 at;
out vec3 facing;
out vec3 tone;
void main() {
  // Each one is turned, and thicker or thinner than its neighbour.
  float chance = fract(place.w * 37.0);
  float turn = chance * 6.2832;
  mat2 turned = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
  float wide = 0.82 + 0.36 * fract(place.w * 91.0);
  vec3 grown = vec3(turned * position.xz * wide, position.y);
  at = place.xyz + grown.xzy * place.w;
  vec2 side = turned * normal.xz;
  facing = normalize(vec3(side.x, normal.y * wide, side.y));
  tone = paint * (0.86 + 0.24 * chance);
  gl_Position = view * vec4(at, 1.0);
}`,
  fragment: SHAPE_FRAGMENT,
};
