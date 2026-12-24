// Sky, clouds, and how walls and windows take the light.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE;
  // top, low: the sky overhead and at the horizon. air, earth: light from above and from the ground. near, far: where haze starts, and how
  // quickly it builds. most: the thickest it gets. high: how fast it thins with height.
  SC.SKIES = {
    clear: { top: '#3d70b4', low: '#cbd9e5', fog: '#cbd9e5', sun: '#ffe9c8', power: 2.15, fill: 0.84, glow: 0.12, air: '#b9d0ee', earth: '#a3957a', cloud: 0.37, near: 15, far: 760, most: 0.74, high: 0.011, dir: [-0.62, 0.55, 0.5] },
    rain: { top: '#77848c', low: '#a9b2b6', fog: '#a3adb0', sun: '#dfe6ea', power: 0.14, fill: 1.16, glow: 0.06, air: '#cfd8de', earth: '#7d7a70', cloud: 1, near: 12, far: 150, most: 0.97, high: 0, dir: [-0.3, 0.9, 0.2] },
    // A clear autumn morning not long after sunrise: a low, pale sun in the east, and thin mist lying on the lawns.
    dawn: { top: '#5f86b6', low: '#e2ddd2', fog: '#d2d9dd', sun: '#ffd9a6', power: 1.95, fill: 0.68, glow: 0.1, air: '#aac2e6', earth: '#8d8874', cloud: 0.4, near: 5, far: 210, most: 0.82, high: 0.085, dir: [0.84, 0.27, 0.3] },
    // Half past three in autumn: gold light from the west, and the sun still well up.
    late: { top: '#4a77b6', low: '#e0d5c4', fog: '#dbd3c6', sun: '#ffcf92', power: 2.15, fill: 0.72, glow: 0.12, air: '#b3c8ea', earth: '#a3906f', cloud: 0.42, near: 14, far: 660, most: 0.75, high: 0.012, dir: [-0.8, 0.42, 0.42] },
    dusk: { top: '#51649b', low: '#f0bd94', fog: '#dcae92', sun: '#ffa865', power: 2.1, fill: 0.62, glow: 0.06, air: '#b4b6dc', earth: '#94755f', cloud: 0.5, near: 10, far: 640, most: 0.8, high: 0.012, dir: [-0.88, 0.27, 0.3] },
    snow: { top: '#9fb1bf', low: '#e0e7ec', fog: '#dbe2e7', sun: '#f4f7fa', power: 0.18, fill: 1.14, glow: 0.06, air: '#e2eaf2', earth: '#b9bec2', cloud: 1, near: 10, far: 130, most: 0.97, high: 0, dir: [-0.4, 0.8, 0.3] },
  };
  // The sky over a game right now. A day of low sun has it in the east before noon and in the west after it.
  SC.skyNow = (g) => { if (g.mode === 'title') return 'clear'; const k = g.conditions().sky, at = g.style === 'roam' ? 0 : parseInt(g.dest()?.at, 10); return k !== 'dusk' || !(at > 0) ? k : at > 5 && at < 12 ? 'dawn' : at < 5 || at === 12 ? 'late' : k; };
  // Shared by the sky, by every window that reflects it, and by the haze in front of everything.
  // ease: how much of the close shadows, and of all shade, is shown, from 0 to 1, so either can fade away on a slow machine without making any shader again.
  // haze: most, high, clock, depth of the close shadow map. lens: picture size, vignette, grain. box: middle of the sky map, its width, its base height.
  const U = SC.skyLight = { top: { value: null }, low: { value: null }, sunDir: { value: null }, sunCol: { value: null }, cloud: { value: 0.4 }, drift: { value: 0 }, haze: { value: null }, lens: { value: null }, map: { value: null }, box: { value: null }, ease: { value: null } };
  const NOISE = `
    float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
  // Haze is pale, and warmer toward the sun. The sky at the horizon is the same colour, so distance melts into it.
  const AIR = `
    vec3 airTint(vec3 n,vec3 low,vec3 sunD,vec3 sunC){float s=max(dot(normalize(n.xz+1e-4),normalize(sunD.xz)),0.);return mix(low,min(low*.55+sunC*.5,vec3(1.)),.55*s*s*s);}
    vec3 airFilm(vec3 c,vec4 lens,float clock){vec2 q=gl_FragCoord.xy/lens.xy-.5;float r=dot(q,q);
      return c*(1.-lens.z*r*(.4+1.6*r))+(fract(sin(dot(gl_FragCoord.xy+clock,vec2(12.9898,78.233)))*43758.5453)-.5)*lens.w;}`;

  // Rewrites the parts of three.js that every material shares, once, before anything is drawn.
  // With shadows off, all of the shade work below drops out by itself.
  SC.filmCurve = function (modern = true) {
    const G = T(), C = G.ShaderChunk; if (C.airDone) return; C.airDone = '//';
    const own = (o) => { o.clone = () => o; return o; }; // Materials copy their settings when they are made. These stay shared.
    U.top.value = own(new G.Color(1, 1, 1)); U.low.value = own(new G.Color(1, 1, 1)); U.sunCol.value = own(new G.Color(1, 1, 1)); U.sunDir.value = own(new G.Vector3(0, 1, 0));
    U.haze.value = own(new G.Vector4(0.7, 0, 0, 0)); U.lens.value = own(new G.Vector4(1500, 900, 0, 0)); U.box.value = own(new G.Vector4(0, 0, 1, 0)); U.ease.value = own(new G.Vector2(1, 1));
    for (const k in G.ShaderLib) Object.assign(G.ShaderLib[k].uniforms, { airLow: U.low, airSunD: U.sunDir, airSunC: U.sunCol, airHaze: U.haze, airLens: U.lens, airMap: U.map, airBox: U.box, airEase: U.ease });
    // How a camera would record the scene: soft highlights, slightly muted colour.
    C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) { vec3 c = color * toneMappingExposure; float l = dot( c, vec3( .2126, .7152, .0722 ) );
      c = mix( vec3( l ), c, .84 - .3 * smoothstep( .5, 2.2, l ) ); return clamp( ( c * ( 2.2 * c + .075 ) ) / ( c * ( 2.2 * c + .66 ) + .135 ), 0., 1. ); }`);
    C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vAir;\n#endif'; C.fog_vertex = '#ifdef USE_FOG\nvAir = ( vec4( mvPosition.xyz, 0. ) * viewMatrix ).xyz;\n#endif';
    C.fog_pars_fragment = `#ifdef USE_FOG\nuniform vec3 fogColor, airLow, airSunD, airSunC; uniform float fogNear, fogFar; uniform vec4 airHaze, airLens; varying vec3 vAir;${AIR}\n#endif`;
    C.fog_fragment = `#ifdef USE_FOG
      { float d = length( vAir ), rise = max( vAir.y, 0. ) * airHaze.y, thin = rise > .001 ? ( 1. - exp( - rise ) ) / rise : 1.;
        float f = min( airHaze.x, 1. - exp( - max( d - fogNear, 0. ) * thin / fogFar ) );
        gl_FragColor.rgb = airFilm( mix( gl_FragColor.rgb, airTint( vAir / d, airLow, airSunD, airSunC ), f ), airLens, airHaze.z ); }
      #endif`;
    // Light from the sky and ground has a direction: brighter on the sun's side, and warm on faces that look back at sunlit things.
    C.lights_pars_begin = C.lights_pars_begin.replace('vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );', `vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
      #if NUM_DIR_LIGHTS > 0
        float sunward = dot( geometry.normal, directionalLights[ 0 ].direction ), level = 1. - dotNL * dotNL;
        irradiance += hemiLight.groundColor * max( - sunward, 0. ) * level * .55 + directionalLights[ 0 ].color * ( .05 * max( sunward, 0. ) );
      #endif`);
    if (modern) shade(C); // Very old browsers keep the plain shadows.
  };

  // Two shadow maps for one sun: light 0 covers campus, light 1 the ground close by. A shadow is sharp where a thing touches the ground
  // and softens with the distance it has fallen. Around that, a map of heights seen from above tells how much sky each spot can see.
  // Phones look up fewer points for each shadow: first to see how far it fell, then to soften its edge.
  const FEW = SC.lite ? 4 : 7, SOFT = SC.lite ? 6 : 10;
  function shade(C) {
    const at = (k, from, to) => { const i = C[k].indexOf(from), j = C[k].indexOf('\t}\n', C[k].indexOf('return shadow;', i)) + 3; C[k] = C[k].slice(0, i) + to + C[k].slice(j); };
    C.shadowmap_pars_vertex += '\n#ifdef USE_SHADOWMAP\nvarying vec3 vAirAt, vAirUp;\n#endif';
    C.shadowmap_vertex += '\n#ifdef USE_SHADOWMAP\nvAirAt = worldPosition.xyz; vAirUp = shadowWorldNormal;\n#endif';
    at('shadowmap_pars_fragment', 'float getShadow(', `
      #define AIR_SHADE
      varying vec3 vAirAt, vAirUp; uniform sampler2D airMap; uniform vec4 airBox; uniform vec2 airEase;
      #ifndef USE_FOG
        uniform vec4 airHaze; uniform vec3 airSunD;
      #endif
      // Averages a grainy value over each block of four pixels, for free.
      float airCalm( float v ) { vec2 s = .5 - mod( floor( gl_FragCoord.xy ), 2. ); v += dFdx( v ) * s.x; return v + dFdy( v ) * s.y; }
      // Which of its block of four this pixel is. The four share out one even spread of points between them, so their average is smooth.
      float airSeat() { vec2 s = mod( floor( gl_FragCoord.xy ), 2. ); return s.x + s.y * 2.; }
      // Each block turns its spread its own way, which hides the squares of the shadow map.
      float airSpin() { return fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy * .5 ), vec2( .06711056, .00583715 ) ) ) ) * 6.2832; }
      // How depth changes across the surface, so a wide soft edge does not shade a slope by mistake.
      vec2 airSlope( vec3 p ) { vec3 a = dFdx( p ), b = dFdy( p ); float d = a.x * b.y - a.y * b.x; return abs( d ) < 1e-14 ? vec2( 0. ) : clamp( vec2( b.y * a.z - a.y * b.z, a.x * b.z - b.x * a.z ) / d, -2., 2. ); }
      // wide is the width of the map in metres, deep its depth.
      float airSoft( sampler2D m, vec3 p, vec2 g, float wide, float size, float deep ) {
        if ( p.z > 1. || p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1. ) return 1.;
        #ifdef ALPHATEST
          vec2 o = vec2( .13 / wide, 0. ); p.z -= .15 / deep; return .25 * ( texture2DCompare( m, p.xy + o.xy, p.z ) + texture2DCompare( m, p.xy - o.xy, p.z ) + texture2DCompare( m, p.xy + o.yx, p.z ) + texture2DCompare( m, p.xy - o.yx, p.z ) );
        #else
          float t = airSeat(), w = airSpin(), sum = 0., n = 0., reach = .17 / wide;
          for ( int i = 0; i < ${FEW}; i ++ ) { float k = float( i ) * 4. + t, a = w + k * 2.39996; vec2 o = vec2( cos( a ), sin( a ) ) * sqrt( ( k + .5 ) / ${FEW * 4}. ) * reach; float z = p.z + dot( o, g ) - unpackRGBAToDepth( texture2D( m, p.xy + o ) ); if ( z > 0. ) { sum += z; n += 1.; } }
          sum = airCalm( sum ); n = airCalm( n ); if ( n < .1 ) return 1.;
          float r = max( clamp( sum / n * deep * .01, .012, .2 ) / wide, ( wide > 60. ? 2.4 : 1.2 ) / size ), lit = 0.;
          for ( int i = 0; i < ${SOFT}; i ++ ) { float k = float( i ) * 4. + t, a = w + k * 2.39996; vec2 o = vec2( cos( a ), sin( a ) ) * sqrt( ( k + .5 ) / ${SOFT * 4}. ) * r; lit += texture2DCompare( m, p.xy + o, p.z + dot( o, g ) ); }
          return lit / ${SOFT}.;
        #endif
      }
      // Shiny things ask here, once for each sun. The close one has no light of its own, so it is not looked up.
      float getShadow( sampler2D m, vec2 size, float bias, float wide, vec4 c ) { if ( wide < 60. || airEase.y < .01 ) return 1.; vec3 p = c.xyz / c.w; vec2 g = airSlope( p ); p.z += bias; return mix( 1., clamp( airCalm( airSoft( m, p, g, wide, size.x, 419. ) ), 0., 1. ), airEase.y ); }
      float airOpen() {
        #ifdef ALPHATEST
          return 1.;
        #else
          if ( airEase.y < .01 ) return 1.;
          vec3 n = normalize( vAirUp );
          #ifdef DOUBLE_SIDED
            n *= gl_FrontFacing ? 1. : -1.;
          #endif
          float flat_ = abs( n.y ), y = vAirAt.y - airBox.w, shut = 0.; vec2 uv = ( vAirAt.xz + n.xz * .8 - airBox.xy ) / airBox.z; float e = max( abs( uv.x ), abs( uv.y ) ); uv += .5; if ( e > .49 || airBox.z < 2. ) return .9;
          // Each pixel of a block looks at its own four spots of sixteen. The same few for all would print the edge of a bridge on the ground several times over.
          float t = airSeat(), w = airSpin(); vec2 ux = dFdx( uv ), uy = dFdy( uv );
          for ( int i = 0; i < 4; i ++ ) { float k = ( float( i ) * 4. + t ) * .3125 - .45, a = ( float( i ) * 4. + t ) * 2.39996 + w, r = mix( .45, 1.9, flat_ ) * ( k + .7 ) / 5., far = exp2( ( 1. + k * .35 ) * flat_ ); vec2 h = texture2DGradEXT( airMap, uv + vec2( cos( a ), sin( a ) ) * r / airBox.z, ux * far, uy * far ).rg - y - .03; shut += max( clamp( h.x / ( r * 1.2 + .1 ), 0., 1. ) * mix( mix( .7, 1., flat_ ), .5 * flat_, smoothstep( mix( .3, .7, flat_ ), mix( 1.3, 2.8, flat_ ), h.x ) ), .4 * flat_ * smoothstep( 1., 3., h.y ) ); }
          shut = clamp( airCalm( shut ) * 1.25, 0., 5. );
          float drop = texture2D( airMap, uv, 1. ).r - y, foot = ( 1. - flat_ ) * smoothstep( -1., .1, drop ) * ( 1. - smoothstep( .4, 1.4, drop ) );
          return mix( 1., mix( ( 1. - .78 * shut / 5. ) * ( 1. - .22 * foot ), .9, smoothstep( .4, .49, e ) ), airEase.y );
        #endif
      }
`);
    C.shadowmask_pars_fragment = `float getShadowMask() {
      #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
        if ( ! receiveShadow || airEase.y < .01 ) return 1.;
        #ifndef DOUBLE_SIDED
          if ( dot( vAirUp, airSunD ) < -.03 ) return 1. - airEase.y; // Turned away from the sun, so there is nothing to look up.
        #endif
        vec3 far = vDirectionalShadowCoord[ 0 ].xyz; vec2 gf = airSlope( far ); far.z += directionalLightShadows[ 0 ].shadowBias;
        #if NUM_DIR_LIGHT_SHADOWS > 1
          vec3 near = vDirectionalShadowCoord[ 1 ].xyz; vec2 gn = airSlope( near ); near.z += directionalLightShadows[ 1 ].shadowBias;
          float k = smoothstep( .42, .485, max( abs( near.x - .5 ), abs( near.y - .5 ) ) ), s = 1.; k = max( k, 1. - airEase.x ); // Fades from one map to the other.
          if ( k < 1. ) s = airSoft( directionalShadowMap[ 1 ], near, gn, directionalLightShadows[ 1 ].shadowRadius, directionalLightShadows[ 1 ].shadowMapSize.x, airHaze.w );
          if ( k > 0. ) s = mix( s, airSoft( directionalShadowMap[ 0 ], far, gf, directionalLightShadows[ 0 ].shadowRadius, directionalLightShadows[ 0 ].shadowMapSize.x, 419. ), k );
          return mix( 1., clamp( airCalm( s ), 0., 1. ), airEase.y );
        #else
          return airSoft( directionalShadowMap[ 0 ], far, gf, directionalLightShadows[ 0 ].shadowRadius, directionalLightShadows[ 0 ].shadowMapSize.x, 419. );
        #endif
      #else
        return 1.;
      #endif
    }`;
    C.aomap_fragment += '\n#ifdef AIR_SHADE\nreflectedLight.indirectDiffuse *= airOpen();\n#endif';
  }

  SC.makeSky = function (scene) {
    const G = T(), dome = new G.Mesh(new G.SphereGeometry(2200, 32, 24), new G.ShaderMaterial({
      side: G.BackSide, depthWrite: false, uniforms: U,
      vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
      fragmentShader: `varying vec3 d;uniform vec3 top,low,sunDir,sunCol;uniform float cloud,drift;uniform vec4 haze,lens;${NOISE}${AIR}
        float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
        float v3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);
          return mix(mix(mix(h31(i),h31(i+e.yxx),f.x),mix(h31(i+e.xyx),h31(i+e.yyx),f.x),f.y),mix(mix(h31(i+e.xxy),h31(i+e.yxy),f.x),mix(h31(i+e.xyy),h31(i+e.yyy),f.x),f.y),f.z);}
        float puff(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*v3(p);p=p*2.07+vec3(7.1,3.3,5.7);a*=.5;}return s;}
        void main(){vec3 n=normalize(d);float h=max(n.y,0.),s=max(dot(n,sunDir),0.),gray=smoothstep(.75,1.,cloud);
          vec3 edge=airTint(n,low,sunDir,sunCol),c=mix(edge,top,1.-exp(-h*3.1));c=mix(c,vec3(1.),(1.-gray)*.10*exp(-h*14.));
          c+=sunCol*(pow(s,5.)*.09+pow(s,40.)*.16+pow(s,700.)*.7)*(1.-gray);
          vec3 p=vec3(n.x,n.y*2.3,n.z)/(h+.42)*3.1+vec3(drift*3.,0.,drift);
          if(gray>.5){float a=puff(p*.55);c=mix(low,top,.55*h+(a-.45)*1.1);}
          else if(h>.01){float a=puff(p),big=v3(p*.33+3.7),k=a+(big-.5)*.5-(.98-cloud);
            float body=smoothstep(.0,.13,k);if(body>0.){vec3 L=normalize(vec3(sunDir.x,1.3,sunDir.z));float lit=clamp(.62+(a-puff(p+L*.16))*3.4-k*.5,0.,1.);
            vec3 w=mix(mix(low,top,.32)*.9,mix(vec3(1.),sunCol,.35)*.985,lit);w=mix(w,edge,.75*exp(-h*7.));c=mix(c,w,body*.94);}
            float veil=fbm(n.xz/(h+.3)*vec2(1.1,3.2)+drift+9.);c=mix(c,vec3(.95,.96,.97),smoothstep(.5,.85,veil)*.22*smoothstep(.1,.4,h));}
          gl_FragColor=vec4(airFilm(c,lens,haze.z),1.);}`,
    }));
    // Drawn after everything solid, so only the sky you can see is worked out.
    dome.renderOrder = 900; dome.frustumCulled = false; scene.add(dome); return dome;
  };
  SC.setSkyLight = function (S) {
    U.top.value.set(S.top); U.low.value.set(S.low); U.sunCol.value.set(S.sun); U.sunDir.value.set(...S.dir).normalize(); U.cloud.value = S.cloud; U.haze.value.x = S.most; U.haze.value.y = S.high;
  };

  // Heights around the rider, seen from straight above: red holds everything solid, green the tops of the trees. Redrawn only after a
  // few metres of travel. skip lists things that move.
  // The empty sheet it is drawn on. This must be laid out before any shader is made, because each one keeps the sheet it was given.
  let rt = null; const size = 512;
  SC.laySkyMap = function () { const G = T(); rt = new G.WebGLRenderTarget(size, size, { type: G.HalfFloatType, minFilter: G.LinearMipmapLinearFilter, magFilter: G.LinearFilter, generateMipmaps: true }); rt.texture.clone = ((t) => () => t)(rt.texture); U.map.value = rt.texture; };
  SC.makeSkyMap = function (gl, scene, skip) {
    const G = T(), wide = 96, cam = new G.OrthographicCamera(-wide / 2, wide / 2, wide / 2, -wide / 2, 1, 300);
    cam.up.set(0, 0, -1);
    const m = new G.ShaderMaterial({ side: G.DoubleSide, uniforms: { base: { value: 0 } }, vertexShader: '#include <common>\nvarying float up;void main(){\n#include <begin_vertex>\n#include <project_vertex>\nup=(vec4(mvPosition.xyz,0.)*viewMatrix).y+cameraPosition.y;}', fragmentShader: 'varying float up;uniform float base;void main(){gl_FragColor=vec4(up-base,0.,0.,1.);}' });
    // Tree crowns let light in from the side, so they are kept apart from walls and hedges.
    const crowns = [], high = m.clone(); high.fragmentShader = high.fragmentShader.replace('up-base,0.', '0.,up-base'); Object.assign(high, { blending: G.CustomBlending, blendEquation: G.MaxEquation, blendSrc: G.OneFactor, blendDst: G.OneFactor, depthTest: false, depthWrite: false });
    scene.traverse((o) => { if (!o.isInstancedMesh || !(o.material.alphaTest > 0)) return; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (g.boundingBox.max.y > 3) { crowns.push(o); o.layers.enable(5); } });
    let x0 = 1e9, z0 = 1e9;
    const sheet = rt; return { dispose() { sheet.dispose(); m.dispose(); high.dispose(); }, near: (x, z) => !gl.capabilities.isWebGL2 || Math.hypot(x - x0, z - z0) < 5, draw(x, y, z) {
      const seen = [...skip, ...crowns].filter((o) => o.visible), step = wide / size; x0 = x; z0 = z; x = Math.round(x / step) * step; z = Math.round(z / step) * step; y = Math.round(y);
      cam.position.set(x, y + 150, z); cam.lookAt(x, y, z); cam.updateMatrixWorld(); m.uniforms.base.value = high.uniforms.base.value = y; U.box.value.set(x, z, wide, y); for (const o of seen) o.visible = false;
      const auto = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; scene.overrideMaterial = m; gl.setRenderTarget(sheet); gl.clear(); gl.render(scene, cam); for (const o of seen) o.visible = true; const wipe = gl.autoClear; gl.autoClear = false; cam.layers.set(5); scene.overrideMaterial = high; gl.render(scene, cam); cam.layers.set(0); gl.autoClear = wipe; gl.setRenderTarget(null); scene.overrideMaterial = null; gl.shadowMap.autoUpdate = auto;
    } };
  };

  // Walls: slight weathering so no two stretches match, and window glass that mirrors the sky.
  // Glass is told from brick and stone by its blue cast in the wall texture.
  SC.wallLight = function (m, glassy = true) {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { skyTop: U.top, skyLow: U.low, sunDir: U.sunDir, sunCol: U.sunCol });
      s.vertexShader = 'varying vec3 wPos,wNor;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwPos=(modelMatrix*vec4(position,1.)).xyz;wNor=mat3(modelMatrix)*normal;');
      s.fragmentShader = `varying vec3 wPos,wNor;uniform vec3 skyTop,skyLow,sunDir,sunCol;${NOISE}\n` + s.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
          float glass=${glassy ? 'smoothstep(1.3,1.75,(texelColor.b+.002)/(texelColor.r+.002))' : '0.'};
          vec2 wq=vec2(wPos.x+wPos.z,wPos.y);
          diffuseColor.rgb*=mix(.86+.2*vn(wq*vec2(.16,.3))+.1*vn(wq*vec2(1.6,.22)),1.,glass);`)
        .replace('#include <envmap_fragment>', `#include <envmap_fragment>
          vec3 toEye=normalize(cameraPosition-wPos),wn=normalize(wNor);
          if(glass>.01){vec2 pane=floor(wq/vec2(1.7,1.3));wn=normalize(wn+(vec3(h21(pane),h21(pane+7.),h21(pane+13.))-.5)*.035);
            vec3 r=reflect(-toEye,wn);float f=.2+.8*pow(1.-max(dot(toEye,wn),0.),4.);
            vec3 sky=pow(mix(skyLow,skyTop,pow(clamp(r.y*1.4,0.,1.),.6)),vec3(2.2)),ground=vec3(.045,.05,.035);
            float skyline=.10+.14*vn(vec2(atan(r.x,r.z)*9.,3.));
            vec3 mirror=mix(mix(ground,sky,.22),sky,smoothstep(skyline-.03,skyline+.06,r.y))+sunCol*pow(max(dot(r,sunDir),0.),350.)*2.;
            outgoingLight=mix(outgoingLight,mirror,glass*clamp(f,0.,.85));}`);
    };
    return m;
  };

  // A soft dark patch under whatever moves, so feet and tyres sit on the ground in shade as well as in sun.
  SC.makePatches = function (scene, land) {
    const G = T(), MAX = 90, tex = SC.canvasTexture(64, 64, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 64); const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#7d8085'); g.addColorStop(0.45, '#9a9da1'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }, false);
    const m = new G.InstancedMesh(new G.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new G.MeshBasicMaterial({ map: tex, blending: G.MultiplyBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -10, fog: false, toneMapped: false }), MAX);
    m.renderOrder = -18; m.frustumCulled = false; scene.add(m); const M = new G.Matrix4(), q = new G.Quaternion(), e = new G.Euler(0, 0, 0, 'YXZ'), p = new G.Vector3(), z = new G.Vector3();
    return { mesh: m, draw(g) {
      let n = 0; const { me, traffic } = g, put = (o, long, wide) => { if (n >= MAX || Math.hypot(o.x - me.x, o.y - me.y) > 45) return; const d = o.dir || 0; e.set(-Math.atan(land.grade(o.x, o.y, d + 1.5708)), -d, Math.atan(land.grade(o.x, o.y, d))); M.compose(p.set(o.x, land.height(o.x, o.y) + 0.015, o.y), q.setFromEuler(e), z.set(long, 1, wide)); m.setMatrixAt(n++, M); };
      const under = (o, off) => { if (!off) { put(o, 1.7, 0.85); return; } const d = o.dir || 0; put(o, 0.95, 0.8); put({ x: o.x - Math.sin(d) * 0.5, y: o.y + Math.cos(d) * 0.5, dir: d }, 1.4, 0.4); }; if (g.mode !== 'title') { if (g.walk) put(me, 0.95, 0.85); else under(me, me.off); } for (const c of traffic.cars) put(c, c.truck ? 7 : 5.4, 2.7); for (const r of traffic.riders) under(r, r.stop || r.walking); for (const o of traffic.peds) put(o, 0.95, 0.8);
      m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true;
    } };
  };

  // Soft shade where walls meet the ground, which the sun's shadows alone do not give.
  SC.contactShade = function (map, scene, land) {
    const G = T(), s = new SC.Soup(), W = 1.9;
    for (const b of map.buildings) for (const ring of [b.o]) ring.forEach((a, i) => {
      const c = ring[(i + 1) % ring.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.3) return; const ux = (c[0] - a[0]) / L, uy = (c[1] - a[1]) / L, nx = uy, ny = -ux;
      const p = (q, along, out) => [q[0] + ux * along + nx * out, 0, q[1] + uy * along + ny * out];
      s.quad(p(a, 0, -0.2), p(c, 0, -0.2), p(c, 0, W), p(a, 0, W), [0, 1, 0], [[0.5, 0], [0.5, 0], [0.5, 1], [0.5, 1]]);
    });
    const tex = SC.canvasTexture(4, 64, (c, w, h) => { const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, '#8e9196'); g.addColorStop(0.2, '#b9bbbd'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fillRect(0, 0, w, h); }, false);
    const m = SC.drape(s, land).mesh(new G.MeshBasicMaterial({ map: tex, blending: G.MultiplyBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -6, fog: false, toneMapped: false })); m.renderOrder = -19; m.frustumCulled = false; scene.add(m);
  };
})((globalThis.SC = globalThis.SC || {}));
