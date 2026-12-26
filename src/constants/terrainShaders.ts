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
out vec4 color;
void main() {
  vec4 texel = texture(surface, spot);
  if (texel.a < 0.5) discard;
  color = vec4(inHaze(texel.rgb * light(folded(normalize(facing), at)), at), 1.0);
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
  at = place.xyz + position * place.w;
  facing = normal;
  tone = paint * (0.88 + 0.2 * fract(place.w * 37.0));
  gl_Position = view * vec4(at, 1.0);
}`,
  fragment: SHAPE_FRAGMENT,
};
