// Work in camera space so the atmosphere shares the horizon of the 3D particle shell.
const noise = /* glsl */ `
  float hash(vec2 p) {
    vec3 v = fract(p.xyx * vec3(.1031,.1030,.0973));
    v += dot(v,v.yzx + 33.33);
    return fract((v.x+v.y)*v.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  float clouds(vec2 p) {
    mat2 turn = mat2(1.62,1.27,-1.27,1.62);
    float v = 0., weight = .52;
    for (int i=0;i<5;i++) {
      v += noise(p)*weight;
      p = turn*p + 7.15;
      weight *= .49;
    }
    return v;
  }
`;

export const backgroundVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, .9999, 1.);
  }
`;

export const atmosphere = /* glsl */ `
  ${noise}
  uniform vec2 dimensions;
  uniform vec2 origin;
  uniform float radius;
  uniform float time;
  uniform float strength;
  uniform float falloff;
  uniform float travel;
  varying vec2 vUv;

  // Two broad, offset arcs bring the blue limb into the margins as we descend.
  vec3 deepSpace(vec2 p) {
    float depth = (1. - vUv.y + travel) * min(1.45, dimensions.y);
    float phase = cos(depth * 1.39 + .4);
    float edge = min(abs(1.47 + phase * .57 - p.x), abs(1.47 - phase * .57 + p.x));
    float haze = noise(vec2(p.x * 6., depth * 4. + time * .018));
    float band = exp(-edge * 6.) * (.44 + haze) + .5 * exp(-edge * 95.);
    return vec3(.014,.022,.036) + vec3(.034,.098,.198) * band * smoothstep(.62, 1.16, depth);
  }
  void main() {
    vec2 p = (vUv - origin) * dimensions;
    float grain = hash(gl_FragCoord.xy)-.5;
    vec3 base = deepSpace(p);
    float fade = strength * smoothstep(-falloff, -.42 * falloff, p.y);
    if (fade <= 0.) {
      gl_FragColor = vec4(base + grain * .012, 1.);
      return;
    }
    vec3 col = vec3(0.);
    float height = length(vec2(p.x,max(0.,p.y+radius)))-radius;
    float dist = length(p);
    float mid = exp(-abs(p.x)*1.34);
    float f = clouds(vec2(p.x*6.+time*.014,height*14.));
    float dust = max(.0,f-.22);
    col += vec3(.012,.045,.098)*exp(-abs(height)*4.)*(.42+f);
    col += vec3(.085,.26,.54)*exp(-abs(height)*18.)*(.34+mid)*(.16+dust*2.15);
    col += vec3(.18,.38,.62)*exp(-abs(height+.004)*68.)*dust*(.3+mid);
    col += vec3(.14,.30,.5)*exp(-length(p*vec2(2.35,7.6)))*(.34+f);
    // A point source, atmospheric scattering and two diffraction spikes.
    col += vec3(.25,.48,.76)*exp(-dist*19.);
    col += vec3(.55,.85,1.)*exp(-dist*65.);
    col += vec3(.9,.96,1.)*exp(-dist*145.);
    col += vec3(.54,.83,1.)*exp(-abs(p.y)*450.-abs(p.x)*9.);
    col += vec3(.44,.68,1.)*exp(-abs(p.x)*710.-abs(p.y)*23.);
    gl_FragColor = vec4(base + col * fade + grain * .014, 1.);
  }
`;

export const starVertex = /* glsl */ `
  attribute vec4 star;
  uniform float time;
  uniform float pixelRatio;
  uniform vec2 dimensions;
  uniform vec2 origin;
  uniform float strength;
  uniform float falloff;
  uniform float travel;
  varying vec3 tint;
  void main() {
    vec4 eye = modelViewMatrix*vec4(position,1.);
    float fade = 1.;
    #ifdef DISTANT_STARS
      // Each star moves at a rate determined by its distance from the camera.
      float height = dimensions.y * 1.05;
      float speed = mix(.085, .19, position.z + 4.);
      eye.y = (fract(eye.y / height + .5 + travel * speed) - .5) * height;
      fade = mix(1., .87, smoothstep(.15, .9, travel));
    #else
      float y = eye.y - (origin.y - .5) * dimensions.y;
      fade = strength * smoothstep(-falloff, -.42 * falloff, y);
    #endif
    gl_Position = projectionMatrix*eye;
    float pulse = .84+.16*sin(time*(.7+star.w*1.9)+star.w*41.);
    gl_PointSize = max(1.,star.x*pixelRatio);
    vec3 color;
    color = star.z > .91 ? vec3(1.,.70,.47) : mix(vec3(.22,.53,1.),vec3(.93,.98,1.),star.z);
    tint = color * star.y * pulse * fade;
  }
`;
export const starFragment = /* glsl */ `
  varying vec3 tint;
  void main() {
    vec2 p = (gl_PointCoord-.5)*2.;
    float r = dot(p,p);
    float glow = exp(-r*4.8)*.135 + exp(-r*56.)*.92;
    gl_FragColor = vec4(tint*glow,1.);
  }
`;
