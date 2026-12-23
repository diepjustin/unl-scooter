// Every car, van, bus and motorbike on campus, parked or moving: how it is painted and lit, and which of three levels of
// detail is drawn. The shapes come from car-shapes.js. All of them are drawn here from a few instanced meshes.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE, PI = Math.PI, M = SC.carStuff, K = SC.carKit, bit = (k) => 2 ** (k - 1), { BLACK, PLASTIC, RUBBER, CHROME, PAINT } = SC.carParts;

  // Which number from 0 to 1 gives which kind of car, and the paint: mostly white, black, grey and silver.
  const SHARE = [[0.26, 'crossover'], [0.4, 'suv'], [0.61, 'saloon'], [0.65, 'compact'], [0.805, 'pickup'], [0.83, 'van'], [0.895, 'minivan'], [0.965, 'hatch'], [0.993, 'compact'], [2, 'cart']], kindOf = (k) => SHARE.find(([s]) => k <= s)[1];
  const COLOURS = [['#e9ebea', 25], ['#17191b', 21], ['#53585d', 17], ['#a9aeb1', 13], ['#25405f', 9], ['#8a1a20', 7], ['#8b8375', 3], ['#36463c', 2], ['#3b2f2c', 2], ['#5f7f9c', 1]], paintOf = (t) => { let v = t * 100; for (const [c, n] of COLOURS) if ((v -= n) < 0) return c; return COLOURS[0][0]; };
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

  // Number plates: thirty-two of them, plain letters and figures.
  const plates = () => SC.canvasTexture(512, 512, (c, w, h) => {
    const r = SC.rng(77), L = 'BCDFGHJKLMNPRSTVWXYZ'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 32; i++) { const x = (i % 4) * 128, y = (i >> 2) * 64, g = c.createLinearGradient(0, y, 0, y + 64); g.addColorStop(0, '#dfe7ee'); g.addColorStop(0.35, '#f3f3ee'); g.addColorStop(1, '#e9e6da'); c.fillStyle = g; c.fillRect(x, y, 128, 64); c.strokeStyle = '#8d9296'; c.lineWidth = 3; c.strokeRect(x + 1.5, y + 1.5, 125, 61); c.fillStyle = '#26344f'; c.font = '700 30px "Arial Narrow",Arial,sans-serif'; const a = () => L[(r() * L.length) | 0], d = () => (r() * 10) | 0; c.fillText(i % 5 ? `${a()}${a()}${a()} ${d()}${d()}${d()}` : `${1 + d()}-${a()}${d()}${d()}${d()}`, x + 64, y + 37); c.fillStyle = '#8c3a35'; c.fillRect(x + 34, y + 8, 60, 5); }
  }, false);

  const LIT = { value: 0 }, HIDE = 'if(info.y>.5&&mod(floor(look.y/exp2(info.y-1.)+.001),2.)<.5)transformed=vec3(0.,-9.,0.);';
  // One material for everything. info.x says what a surface is made of; see carStuff in car-shapes.js.
  function material() {
    const G = T(), U = SC.skyLight, m = new G.MeshPhongMaterial({ shadowSide: G.FrontSide, shininess: 420, specular: 0x555555 }), extra = { skyTop: U.top, skyLow: U.low, sunDir: U.sunDir, sunCol: U.sunCol, plates: { value: plates() }, lit: LIT, snowy: SC.snowed, wetness: SC.wetted, blink: { value: 0 } };
    m.userData.blink = extra.blink; m.customProgramCacheKey = () => 'vehicles';
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, extra);
      s.vertexShader = `attribute vec3 hue,info,tint;attribute vec2 spot;attribute vec4 look,live;varying vec3 vHue,vAt,vEye,vWay,vOwn;varying vec2 vSpot;varying vec4 vLook,vLive;varying float vStuff;varying vec3 vX,vY,vZ;
        vec3 roll(vec3 p,bool dir){if(info.z<.5)return p;vec3 c=vec3(spot,0.);if(dir)c=vec3(0.);p-=c;float a=-live.x,k=cos(a),n=sin(a);p.xy=vec2(k*p.x-n*p.y,n*p.x+k*p.y);if(info.z>1.5){float t=live.y;float z0=dir?0.:sign(p.z)*.85;p.z-=z0;p.xz=vec2(cos(t)*p.x-sin(t)*p.z,sin(t)*p.x+cos(t)*p.z);p.z+=z0;}return p+c;}
        ` + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal=roll(objectNormal,true);').replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed=roll(transformed,false);${HIDE}
        vStuff=info.x;vHue=info.x==1.&&min(hue.x,min(hue.y,hue.z))>.985?tint:hue;vSpot=spot;vLook=look;vLive=live;vAt=transformed;vOwn=objectNormal;
        mat3 turn=mat3(instanceMatrix);vX=turn[0];vY=turn[1];vZ=turn[2];vWay=turn*objectNormal;vEye=(cameraPosition-instanceMatrix[3].xyz)*turn;`);
      s.fragmentShader = `varying vec3 vHue,vAt,vEye,vWay,vOwn;varying vec2 vSpot;varying vec4 vLook,vLive;varying float vStuff;varying vec3 vX,vY,vZ;uniform vec3 skyTop,skyLow,sunDir,sunCol;uniform sampler2D plates;uniform float lit,snowy,wetness,blink;
        float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
        float vv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
        bool kit(float k){return mod(floor(vLook.y/exp2(k-1.)+.001),2.)>.5;}
        float box2(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
        // What a shiny surface mirrors: sky above, a dark uneven line of trees and buildings, ground below.
        vec3 around(vec3 r){vec3 sky=pow(mix(skyLow,skyTop,pow(clamp(r.y*1.3,0.,1.),.6)),vec3(2.2));float line=.1+.16*vv(vec2(atan(r.x,r.z)*5.,3.));vec3 low=mix(vec3(.10,.095,.085),sky*.35,.25);vec3 far=mix(vec3(.05,.06,.045),sky,.14);return mix(mix(low,far,smoothstep(-.12,.02,r.y)),sky,smoothstep(line-.05,line+.07,r.y));}
        // Through the glass: seats, wheel, driver, and daylight from the windows on the other side.
        vec3 inside(vec3 o,vec3 d){float belt=vHue.z,front=vHue.x,back=vHue.y,near=1e3;vec3 c=vec3(.012);
          vec2 h=vec2(d.x>0.?1.4:-1.5,sign(d.z)*.8);float te=min(abs((h.y-o.z)/(abs(d.z)<1e-3?1e-3:d.z)),6.);vec3 e=o+d*te;if(e.y>belt+.06&&e.y<belt+.44)c=around(d)*.5+.01;else if(e.y<=belt+.06)c=vec3(.02);
          for(int i=0;i<2;i++){float sx=i==0?front:back;if(sx<-5.)continue;for(int j=0;j<2;j++){float sz=j==0?-.37:.37;
              float t=(sx-o.x)/(abs(d.x)<1e-3?1e-3:d.x);vec3 p=o+d*t;if(t>0.&&t<near){float q=min(box2(p.zy,vec2(sz,belt-.12),vec2(.23,.24),.08),box2(p.zy,vec2(sz,belt+.2),vec2(.12,.075),.05));if(q<0.){near=t;c=vec3(.03)+.012*smoothstep(-.03,0.,q)+.02*vLook.x;}}
              t=(sz-o.z)/(abs(d.z)<1e-3?1e-3:d.z);p=o+d*t;if(t>0.&&t<near){float l=p.x-sx+(p.y-belt)*.18;float q=min(box2(vec2(l,p.y),vec2(0.,belt-.12),vec2(.08,.24),.05),box2(vec2(l,p.y),vec2(0.,belt+.2),vec2(.045,.075),.03));if(q<0.){near=t;c=vec3(.03)+.02*vLook.x;}}}}
          float t=(front+.6-o.x)/(abs(d.x)<1e-3?1e-3:d.x);vec3 p=o+d*t;if(t>0.&&t<near){float q=abs(length((p.zy-vec2(-.37,belt-.02))*vec2(1.,1.1))-.18);if(q<.016){near=t;c=vec3(.02);}}
          if(vLive.w>.5){for(int j=0;j<2;j++){float t2=j==0?(-.37-o.z)/(abs(d.z)<1e-3?1e-3:d.z):(front+.14-o.x)/(abs(d.x)<1e-3?1e-3:d.x);vec3 b=o+d*t2;if(t2>0.&&t2<near+.3){vec2 f=j==0?vec2(b.x-front-.14,b.y):vec2(b.z+.37,b.y);float hd=length((f-vec2(0.,belt+.27))*vec2(1.15,.9))-.1,to=box2(f,vec2(0.,belt-.1),vec2(j==0?.12:.22,.25),.1);if(hd<0.)c=f.y>belt+.3?vec3(.03,.02,.015):vec3(.2,.13,.09);else if(to<0.)c=mix(vec3(.05,.07,.12),vec3(.16,.03,.03),step(.6,vLook.x));}}}
          return c;}
        ` + s.fragmentShader.replace('#include <color_fragment>', `
          int S=int(vStuff+.5);vec3 glow=vec3(0.);float gloss=0.,away=length(vEye),lens=0.;diffuseColor.rgb=vHue;
          // Less light reaches the lower sides, and less still under the sills.
          if(S!=6)diffuseColor.rgb*=mix(mix(.5,.8,smoothstep(.12,.4,vAt.y)),1.,smoothstep(.35,.95,vAt.y));
          if(S==1){gloss=1.;float d=vLook.z*(.35+.65*smoothstep(.95,.2,vAt.y))*(.55+.45*vv(vAt.xy*vec2(3.,7.)+vLook.x*40.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.26,.21),d*.5);gloss-=d*.75;}
          else if(S==2){gloss=1.;diffuseColor.rgb=vec3(.02);}else if(S==8)gloss=.7;
          else if(S==3)gloss=.5;
          else if(S==4){vec2 q=vSpot;float a=length((q-vec2(.36,.5))*vec2(2.6,1.)),b=length((q-vec2(.62,.52))*vec2(2.6,1.)),bar=smoothstep(.2,.1,abs(q.y-.13));
            diffuseColor.rgb=mix(vec3(.05,.055,.06),vec3(.3,.31,.33),smoothstep(.25,.9,q.y)*.7+.12*sin(q.x*60.)*smoothstep(20.,6.,away));float bowl=smoothstep(.42,.36,min(a,b));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.06),bowl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.76,.8),smoothstep(.27,.2,min(a,b)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8),bar);
            float amber=smoothstep(.8,.86,q.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.5,.2,.03),amber*.8);glow=vec3(1.,.96,.86)*(lit*vLive.w)*(3.*smoothstep(.3,.15,min(a,b))+bar)+vec3(.75)*bar*vLive.w*(1.-lit);float on=step(1.5,abs(vLive.z))*step(0.,vLive.z*vAt.z);glow+=vec3(1.6,.55,.05)*amber*on*blink;gloss=.8;}
          else if(S==5){vec2 q=vSpot;float ribs=.88+.12*sin(q.y*38.)*smoothstep(26.,8.,away),white=smoothstep(.04,.0,abs(q.x-.2)-.12)*smoothstep(.04,.0,abs(q.y-.3)-.1),ring=smoothstep(.12,.04,abs(q.y-.78));
            diffuseColor.rgb=mix(vec3(.2,.005,.009)*ribs,vec3(.45,.02,.02),ring*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.6,.58),white);float brake=step(.5,mod(abs(vLive.z),2.)),on=step(1.5,abs(vLive.z))*step(0.,vLive.z*vAt.z)*step(.5,q.x)*step(.05,abs(vAt.z));glow=vec3(1.1,.03,.02)*(brake*.8+lit*vLive.w*.5)*(1.-white)*(.4+.6*ribs)+vec3(1.4,.35,.03)*on*blink;gloss=.7;}
          else if(S==6){float n=floor(vLook.w+.5);diffuseColor.rgb=texture2D(plates,vec2((mod(n,4.)+vSpot.x)/4.,1.-(floor(n/4.)+1.-vSpot.y)/8.)).rgb;diffuseColor.rgb*=diffuseColor.rgb*.85;gloss=.1;}
          else if(S==7){float f=smoothstep(34.,12.,away),bars=smoothstep(.25,.6,abs(fract(vAt.y*22.)-.5)*2.),posts=smoothstep(.1,.5,abs(fract(vAt.z*9.)-.5)*2.);diffuseColor.rgb=mix(vec3(.022),mix(vec3(.004),vec3(.075),bars*mix(1.,posts,step(.6,vLook.x))),f);gloss=.12;}
          // Snow settles on whatever faces up, on cars that have not moved.
          if(snowy>.01&&S<4){float sn=smoothstep(.55,.85,vWay.y+.2*vv(vAt.xz*5.))*step(vLive.w,.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.85,.9),sn);gloss*=1.-sn;if(S==2)lens=sn;}`)
        .replace('#include <specularmap_fragment>', 'float specularStrength=S==0?.04:gloss*(S==3?1.6:S==4||S==5?.25:1.);')
        .replace('#include <envmap_fragment>', `
          vec3 eye=normalize(vEye),own=normalize(vOwn),r0=reflect(-eye,own);
          // Turn the mirrored ray from the car's own frame back to the world's.
          vec3 r=normalize(vX*r0.x+vY*r0.y+vZ*r0.z);
          // How much sun reaches this spot, so nothing glints in the shade.
          float open=clamp(dot(reflectedLight.directDiffuse,vec3(1.))/(dot(diffuseColor.rgb,vec3(1.))+.001)*1.2,0.,1.),f=pow(1.-max(dot(eye,own),0.),S==1?3.2:4.);
          if(gloss>.01){vec3 env=around(r);float to=max(dot(r,sunDir),0.),sun=S==3?pow(to,120.):pow(to,5000.)+.06*pow(to,220.);
            if(S==2){vec3 see=away<48.?inside(vAt,normalize(vAt-vEye)):vec3(.018,.022,.026);
              if(kit(5.)&&own.x>.35&&away<48.){vec2 q=vec2(vAt.z,vAt.y);float fold=.7+.3*sin(q.x*26.);see=vec3(.42,.44,.46)*fold*step(abs(q.x),.62);}
              if(kit(6.)&&own.x>.35&&box2(vAt.zy,vec2(0.,vHue.z+.30),vec2(.035,.055),.01)<0.)see=mix(vec3(.55,.55,.5),vec3(.05,.12,.35),step(vAt.y,vHue.z+.3));
              vec3 pane=see*vec3(.8,.9,.86)*.8+env*(.07+.8*f)+sunCol*sun*2.5;outgoingLight=mix(pane,outgoingLight,lens);}
            else if(S==3)outgoingLight=outgoingLight*.55+diffuseColor.rgb*env*.85+sunCol*sun*.3*open;
            else outgoingLight=outgoingLight*(1.-.5*f)+env*(.07+.85*f)*gloss*(1.+wetness)+sunCol*sun*2.5*gloss*open;}
          outgoingLight+=glow;`);
    };
    return m;
  }

  // A soft dark patch under every car, where no light gets in.
  const underneath = () => { const G = T(), g = new G.PlaneGeometry(1, 1).rotateX(-PI / 2), t = SC.canvasTexture(64, 64, (c) => { const d = c.createImageData(64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const e = (v) => { const k = Math.min(1, Math.max(0, (1 - Math.abs(v / 31.5 - 1)) / 0.32)); return k * k * (3 - 2 * k); }, i = (y * 64 + x) * 4, v = 255 - 185 * e(x) * e(y); d.data[i] = d.data[i + 1] = v; d.data[i + 2] = v + 3; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }, false); return [g, new G.MeshBasicMaterial({ map: t, blending: G.MultiplyBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -8, fog: false, toneMapped: false })]; };

  // The whole fleet of one map. Before each picture it picks what the camera can see and how much detail each one gets.
  const REACH = [22, 65, 150, 650], ROOM = [90, 520], CELL = 48;
  class Fleet {
    constructor(k) { this.land = k.land; this.world = k.world; this.scene = k.scene; this.map = k.map; this.cells = new Map(); this.big = []; this.kinds = new Map(); this.moving = new WeakMap(); }
    // Where something stands, leaning with the ground under its wheels.
    lie(x, y, dir, long, wide) { const G = T(), h = this.land.height, c = Math.cos(dir), s = Math.sin(dir), f = h(x + c * long, y + s * long), b = h(x - c * long, y - s * long), r = h(x - s * wide, y + c * wide), l = h(x + s * wide, y - c * wide), X = new G.Vector3(c * 2 * long, f - b, s * 2 * long).normalize(), Z = new G.Vector3(-s * 2 * wide, r - l, c * 2 * wide).normalize(), Y = new G.Vector3().crossVectors(Z, X).normalize(); Z.crossVectors(X, Y); return new G.Matrix4().makeBasis(X, Y, Z).setPosition(x, (f + b) / 2, y).elements; }
    item(kind, x, y, dir, tint, look) { const n = SIZE[kind], c = SC.tint(tint); return { kind, x, y, m: Float32Array.from(this.lie(x, y, dir, n[0] * 0.6, n[1] * 0.8)), tint: [c.r, c.g, c.b], look, live: [0, 0, 0, 0] }; }
    add(q) { const k = Math.floor(q.x / CELL) + ',' + Math.floor(q.y / CELL); if (!this.cells.has(k)) this.cells.set(k, { x: 0, z: 0, y: q.m[13], list: [] }); const c = this.cells.get(k); c.list.push(q); this.stock(q.kind).n++; }
    stock(kind) { if (!this.kinds.has(kind)) this.kinds.set(kind, { n: 0 }); return this.kinds.get(kind); }
    parked(c) {
      const a = hash(c.x, c.y), b = hash(c.y, c.k * 9), d = hash(c.t * 7, c.x), e = hash(c.x * 1.7, c.t * 3), kind = kindOf(c.k), spec = SC.carSpecs[kind], own = (spec && spec.rims) || [2, 2, 3, 3, 4]; let kit = bit(own[(b * own.length) | 0]);
      const on = (k, share, v) => { if (v < share) kit += bit(k); }; on(K.RAILS, 0.5, d); on(K.SHADE, 0.05, e); on(K.TAG, 0.2, (e * 7) % 1); on(K.HITCH, kind === 'pickup' || kind === 'suv' ? 0.5 : 0.1, (a * 5) % 1); on(K.BIKE, 0.022, (d * 11) % 1); on(K.LADDER, 0.4, a); on(K.COVER, 0.28, a); if (a > 0.84) kit += bit(K.BOX); on(K.STICKER, 0.14, (b * 5) % 1);
      // Nobody parks quite straight, and one in thirty is plainly crooked.
      const off = a > 0.967 ? (b < 0.5 ? -1 : 1) * (0.06 + d * 0.04) : (b - 0.5) * 0.035, slip = (d - 0.5) * 0.3, dir = c.dir + off;
      return this.item(kind, c.x + Math.cos(dir) * slip, c.y + Math.sin(dir) * slip, dir, kind === 'cart' || (kind === 'van' && c.t < 0.75) ? '#e9ebea' : paintOf(c.t), [a, kit, 0.12 + 0.6 * e * e, (b * 32) | 0]);
    }
    build() {
      const G = T(), { world, map, scene } = this, mat = material(), dark = new G.MeshDepthMaterial({ depthPacking: G.RGBADepthPacking }); this.mat = mat;
      dark.onBeforeCompile = (s) => { s.vertexShader = 'attribute vec3 info;attribute vec4 look;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${HIDE}`); }; dark.customProgramCacheKey = () => 'vehicle shade';
      for (const c of world.parked.cars.concat(map.moreCars || [])) this.add(this.parked(c)); for (const [kind, x, y, dir, col] of this.big) this.add(this.item(kind, x, y, dir, col, [hash(x, y), bit(K.STEEL), 0.25, (hash(y, x) * 32) | 0]));
      for (const c of this.cells.values()) { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const q of c.list) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } c.x = (x0 + x1) / 2; c.z = (y0 + y1) / 2; c.r = Math.hypot(x1 - x0, y1 - y0) / 2 + 9; }
      for (const k of ['crossover', 'suv', 'saloon', 'pickup', 'minivan', 'van', 'hatch', 'compact']) this.stock(k).n += 24;
      for (const [kind, s] of this.kinds) {
        const shape = [0, 1, 2].map((l) => vehicle(kind, l).geometry()), far = SIZE[kind][2] || 1; s.reach = REACH.map((r, i) => (i < 3 ? (r * far) ** 2 : r * r));
        // Near, middle, far with a shadow, far without, and one that only casts the shadow of the first two.
        s.tiers = [[0, ROOM[0], false], [1, ROOM[1], false], [2, s.n, true], [2, s.n, false], [1, ROOM[0] + ROOM[1], true]].map(([l, room, shadow], i) => {
          room = Math.min(room, s.n); const g = new G.BufferGeometry(); g.index = shape[l].index; Object.assign(g.attributes, shape[l].attributes); const own = (n) => { const a = new G.InstancedBufferAttribute(new Float32Array(room * n), n); a.setUsage(G.DynamicDrawUsage); return a; }; g.setAttribute('tint', own(3)); g.setAttribute('look', own(4)); g.setAttribute('live', own(4));
          const m = new G.InstancedMesh(g, mat, room); m.instanceMatrix.setUsage(G.DynamicDrawUsage); m.customDepthMaterial = dark; m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; m.name = `${kind} ${i}`; m.count = 0; m.room = room; if (i === 4) m.onBeforeRender = () => { m.count = 0; }; scene.add(m); return m;
        });
      }
      const [pg, pm] = underneath(); this.under = new G.InstancedMesh(pg, pm, 700); this.under.renderOrder = -18; this.under.frustumCulled = false; this.under.count = 0; scene.add(this.under);
      const before = scene.onBeforeRender; scene.onBeforeRender = (gl, sc, cam, to) => { before.call(scene, gl, sc, cam, to); this.look(cam); }; this.eye = new G.Matrix4(); this.view = new G.Matrix4(); this.edge = new G.Frustum(); this.ball = new G.Sphere();
    }
    put(m, q) { const i = m.count++, g = m.geometry.attributes; m.instanceMatrix.array.set(q.m, i * 16); g.tint.array.set(q.tint, i * 3); g.look.array.set(q.look, i * 4); g.live.array.set(q.live, i * 4); }
    show(q, d, inView) {
      const s = this.kinds.get(q.kind), r = s.reach; let l = d < r[0] ? 0 : d < r[1] ? 1 : d < r[2] ? 2 : 3; if (!inView && l > 1) return;
      while (l < 2 && s.tiers[l].count >= s.tiers[l].room) l++; const t = s.tiers[l]; if (inView && t.count < t.room) this.put(t, q); if (l < 2 && s.tiers[4].count < s.tiers[4].room) this.put(s.tiers[4], q);
      if (d < 9000 && inView && SIZE[q.kind][1] > 0.4 && this.under.count < 700) { const [a, b] = SIZE[q.kind], o = this.under.count++ * 16, M2 = this.under.instanceMatrix.array, f = 0.06; for (let k = 0; k < 4; k++) { M2[o + k] = q.m[k] * (a * 2 + 0.5); M2[o + 4 + k] = q.m[4 + k]; M2[o + 8 + k] = q.m[8 + k] * (b * 2 + 0.5); M2[o + 12 + k] = q.m[12 + k] + (k < 3 ? q.m[4 + k] * f : 0); } }
    }
    look(cam) {
      const p = cam.matrixWorld.elements, ex = p[12], ey = p[13], ez = p[14], cars = SC.roadCars || [], B = this.ball, F = this.edge; this.view.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      const S = SC.skyLight; LIT.value = S.cloud.value > 0.9 || S.sunDir.value.y < 0.35 ? 1 : 0; this.mat.userData.blink.value = (performance.now() / 370) % 2 < 1 ? 1 : 0;
      const still = this.view.equals(this.eye) && !cars.length; for (const s of this.kinds.values()) if (still) s.tiers[4].count = s.held; if (still) return; this.eye.copy(this.view); F.setFromProjectionMatrix(this.view);
      for (const s of this.kinds.values()) for (const m of s.tiers) m.count = 0; this.under.count = 0;
      const seen = (x, y, z, r) => { B.center.set(x, y, z); B.radius = r; return F.intersectsSphere(B); }, end = REACH[3];
      for (const c of this.cells.values()) { const d = Math.hypot(c.x - ex, c.z - ez); if (d - c.r > end) continue; const near = d - c.r < 75, all = seen(c.x, c.y, c.z, c.r + 6) && (near || !SC.hidden || !SC.hidden(cam, c.x - c.r, c.x + c.r, c.z - c.r, c.z + c.r, c.y + 4)); if (!all && !near) continue; for (const q of c.list) { const u = q.x - ex, w = q.y - ez, v = q.m[13] - ey, e = u * u + w * w + v * v, r = SIZE[q.kind][0]; if (e > end * end) continue; if (all && seen(q.x, q.m[13] + 1, q.y, r + 0.6)) this.show(q, e, true); else if (e < 1600) this.show(q, e, false); } }
      for (const c of cars) this.show(this.drive(c), (c.x - ex) ** 2 + (c.y - ez) ** 2, true);
      const send = (a, n) => { a.updateRange.offset = 0; a.updateRange.count = n * a.itemSize; a.needsUpdate = true; };
      for (const s of this.kinds.values()) { for (const m of s.tiers) { m.visible = m.count > 0; if (!m.visible) continue; send(m.instanceMatrix, m.count); for (const n of ['tint', 'look', 'live']) send(m.geometry.attributes[n], m.count); } s.held = s.tiers[4].count; } send(this.under.instanceMatrix, this.under.count);
    }
    // A car on the road: which kind it is, and its wheels, lamps and lean just now.
    drive(c) {
      let q = this.moving.get(c); if (!q) { const a = (c.top * 977) % 1, b = (c.top * 7919) % 1, kind = c.truck ? (a < 0.6 ? 'pickup' : a < 0.8 ? 'suv' : 'van') : ['crossover', 'saloon', 'crossover', 'minivan', 'saloon', 'hatch', 'crossover', 'compact', 'suv'][(a * 9) | 0], own = SC.carSpecs[kind].rims || [2, 3, 4]; q = this.item(kind, c.x, c.y, c.dir, kind === 'van' ? '#e9ebea' : paintOf(b), [a, bit(own[(b * own.length) | 0]) + (b > 0.6 ? bit(K.RAILS) : 0), 0.1 + 0.2 * a, (b * 32) | 0]); this.moving.set(c, q); }
      const n = SIZE[q.kind]; q.x = c.x; q.y = c.y; q.m.set(this.lie(c.x, c.y, c.dir, n[0] * 0.6, n[1] * 0.8)); q.live[0] = ((c.roll || 0) / SC.carSpecs[q.kind].r) % 6.2832; q.live[1] = c.steer || 0; q.live[2] = (c.blink || 0) * 2 + (c.slow ? (c.blink < 0 ? -1 : 1) : 0); q.live[3] = 1; return q;
    }
  }

  // Half length, half width, and how much farther off the big ones keep their detail.
  const SIZE = { shuttle: [3.5, 1.15, 1.6], bus: [6, 1.27, 1.8], foodtruck: [3.45, 1.1, 1.6], cruiser: [1.1, 0.35, 0.8], tourer: [1.1, 0.35, 0.8], moped: [0.95, 0.35, 0.8], cart: [2.1, 0.7] }; for (const [k, c] of Object.entries(SC.carSpecs)) SIZE[k] = [(c.L[1] - c.L[0]) / 2, c.W];
  const { body, cabin, wheel, mix } = SC.carParts, STRAIGHT = [[0, 0], [1, 0]], WALLS = [[0, 0.975], [0.08, 1], [1, 1]];
  // Lamps, number plates and mirrors for the big ones.
  const trim = (S, B, c, [h0, h1, ha, hb], [t0, t1, ta, tb], level) => { const near = !level, A = B.all; if (h1) B.lay((u, v) => [mix(ha, hb, u), mix(h0, h1, v)], near ? 6 : 2, 1, 0.008, PAINT, M.LAMP); if (t1) B.lay((u, v) => [mix(A - ta, A - tb, u), mix(t0, t1, v)], near ? 4 : 1, 1, 0.008, PAINT, M.TAIL); for (const [s, y, x] of [[0, h1 && h0 - 0.2, 1], [A - 0.001, t1 && t0 - 0.2, -1]]) if (y) { const p = B.P(s, y), z = 0.155 * x; S.sheet([[[p[0] + x * 0.014, y, -z], [p[0] + x * 0.014, y, z]], [[p[0] + x * 0.014, y + 0.155, -z], [p[0] + x * 0.014, y + 0.155, z]]], () => ['#ffffff', M.PLATE], { uv: (i, j) => [1 - j, i] }); } };
  const both = (fn) => { fn(1); fn(-1); }, arm = (S, x, y, z, s, tall) => { S.egg(0.09, tall, 0.13, BLACK, M.GLOSS, x + 0.12, y, z + s * 0.24, 9); S.rod([x, y + 0.05, z], [x + 0.12, y + 0.05, z + s * 0.2], 0.018, BLACK, M.DULL, 5); S.box(0.012, tall * 1.5, 0.19, '#8f9ba3', M.METAL, x + 0.03, y, z + s * 0.245); };
  const BIG = {
    // The city bus: lime green, white at the front, royal blue at the back, doors on the right.
    bus(S, level) {
      const LIME = '#5f9148', BLUE = '#24488a', PALE = '#8cc26c', hue = (x) => (x > 4.2 ? '#dfe2e0' : x > -3.5 ? LIME : BLUE), seats = [3.9, 1, 1.25], posts = [[0.1, 0.004, 'black']]; for (let i = 1; i < 8; i++) posts.push([0.1 + i * 0.112, 0.003, 'black']);
      const c = { L: [-6, 6], W: 1.27, sill: 0.32, r: 0.48, gap: 1.12, wheels: [3.35, -2.9], rf: 0.32, rr: 0.16, bowF: 0.12, bowR: 0.02, flare: 0, crown: 0, top: [[-6, 1.25], [0, 1.25], [6, 1.25]], side: WALLS, nose: [[0, -0.04], [0.1, 0], [1, -0.03]], tail: STRAIGHT, hue, cab: { f: 5.97, b: -6, rf: 5.86, rb: -5.94, y0: 1.25, y1: 2.98, w: 1.27, tw: 1.2, r: 0.3, r2: 0.16, bow: 0.12, crown: 0.09, posts, end: 0.955, seat: 4.5, seat2: 1 } };
      const B = body(S, c, level), slant = (x, w, y1, col, d) => B.lay((u, v) => [B.sOf(x + w * (1 - u) + 0.5 * v), mix(0.36, y1, v)], 1, 2, d, col, M.PAINT); cabin(S, c, level); slant(3.93, 0.45, 1.24, LIME, 0.004); slant(-4.55, 0.6, 1.24, LIME, 0.004); slant(-4.3, 0.3, 1.24, PALE, 0.007); slant(1.4, 0.35, 1.24, PALE, 0.007); slant(1.9, 0.12, 1.24, PALE, 0.007);
      if (level < 2) for (const y of [0, 1]) for (let i = 0; i < 4 - y; i++) { const x = -4.4 - i * 0.36, h = 0.66 + y * 0.3; B.lay((u, v) => [B.sOf(x + (u - 0.5) * (v < 0.5 ? v : 1 - v) * 0.5), h + (v - 0.5) * 0.26], 1, 2, 0.006, i % 2 ? PALE : LIME, M.PAINT); }
      trim(S, B, c, [0.66, 0.84, 0.72, 1.16], [0.8, 1.15, 1.2, 1.02], level); S.box(0.03, 0.26, 1.5, '#0a0b0c', M.GLOSS, 5.93, 2.72, 0); S.box(0.03, 0.13, 1.2, '#d98f2c', M.GLOSS, 5.94, 2.72, 0); S.box(9.4, 0.26, 1.5, '#d8dbd8', M.PAINT, -0.4, 3.12, 0);
      for (const x of [4.95, 0.35]) { S.box(1.16, 2.16, 0.02, '#0e0f10', M.GLOSS, x, 1.5, 1.275); both((s) => S.box(0.48, 1.86, 0.02, seats, M.GLASS, x + s * 0.27, 1.5, 1.283)); if (!level) both((s) => S.rod([x + s * 0.06, 1, 1.31], [x + s * 0.06, 1.7, 1.31], 0.015, '#c9a53a', M.METAL, 6)); }
      S.box(0.02, 0.7, 1.7, '#141617', M.DULL, -6.012, 0.98, 0); if (!level) { for (let i = 0; i < 8; i++) S.box(0.02, 0.03, 1.6, '#2b2e30', M.DULL, -6.02, 0.7 + i * 0.08, 0); for (const [a, b] of [[5.6, 3.95], [2.75, -2.3], [-3.5, -5.7]]) B.line([[B.sOf(a), 0.62], [B.sOf(b), 0.62]]); both((s) => { S.rod([5.98, 1.36, s * 0.1], [5.93, 2.2, s * 0.75], 0.012, BLACK, M.DULL, 4); }); S.box(0.06, 0.05, 1.8, BLACK, M.DULL, 6.1, 0.82, 0); both((s) => S.rod([6.02, 0.5, s * 0.6], [6.12, 0.82, s * 0.6], 0.02, BLACK, M.DULL, 5)); }
      both((s) => { arm(S, 5.7, 2.05, s * 1.25, s, 0.2); c.wheels.forEach((x, i) => wheel(S, x, s * 1.26, c.r, 0.3, level, 2 - i, [K.STEEL], CHROME)); });
    },
    // The red campus shuttle: a van's nose with a long square body behind it.
    shuttle(S, level) {
      const RED = '#8c1b22', hue = () => RED, a = { L: [0.9, 3.5], W: 1, sill: 0.36, r: 0.38, wheels: [2.55], rf: 0.42, rr: 0.1, flare: 0.03, top: [[0.9, 1.3], [2.4, 1.26], [3, 1.16], [3.5, 1]], nose: [[0, -0.08], [0.15, 0], [0.7, -0.03], [1, -0.16]], tail: STRAIGHT, hue, cab: { f: 2.72, b: 1.1, rf: 1.95, rb: 1.15, y0: 1.25, y1: 2, w: 0.9, tw: 0.8, posts: [], end: 0.8, seat: 1.62 } };
      const b = { L: [-3.5, 1.75], W: 1.15, sill: 0.42, r: 0.38, wheels: [-2.1], rf: 0.16, rr: 0.1, bowF: 0.02, bowR: 0.01, flare: 0, crown: 0, top: [[-3.5, 1.4], [0, 1.4], [1.75, 1.4]], side: WALLS, nose: STRAIGHT, tail: STRAIGHT, hue, cab: { f: 1.75, b: -3.5, rf: 1.7, rb: -3.46, y0: 1.4, y1: 2.8, w: 1.15, tw: 1.09, r: 0.14, r2: 0.12, bow: 0.02, crown: 0.07, posts: [[0.24, 0.006, 'black'], [0.44, 0.006, 'black'], [0.66, 0.006, 'black']], end: 0.93, seat: 0.4, seat2: -1.4 } };
      const A = body(S, a, level); cabin(S, a, level); const B = body(S, b, level); cabin(S, b, level); trim(S, A, a, [0.74, 0.94, 0.5, 1.1], [0], level); trim(S, B, b, [0], [0.85, 1.25, 1.08, 0.9], level); cabin(S, { hue, cab: { f: 2.42, b: 1.62, rf: 2.0, rb: 1.66, y0: 1.96, y1: 2.72, w: 1.05, tw: 0.98, r: 0.32, bow: 0.14, crown: 0.07, posts: [], solid: true } }, level); A.lay((u, v) => [u * 0.46, mix(0.66, 0.92, v)], 3, 1, 0.006, BLACK, M.GRILLE);
      A.lay((u, v) => [u * 1.1, mix(0.42, 0.62, v)], level ? 3 : 8, 1, 0.05, CHROME, M.METAL); S.box(0.12, 0.2, 2.1, PLASTIC, M.DULL, -3.55, 0.5, 0); S.box(0.72, 2, 0.02, '#0e0f10', M.GLOSS, 0.98, 1.5, 1.155); S.box(0.6, 1.7, 0.02, [0.4, -1.4, 1.4], M.GLASS, 0.98, 1.52, 1.162); S.box(4.9, 0.05, 0.012, '#e6e4dc', M.GLOSS, -0.9, 1.2, 1.155); S.box(4.9, 0.05, 0.012, '#e6e4dc', M.GLOSS, -0.9, 1.2, -1.155); if (!level) { S.box(0.9, 0.2, 0.9, '#d8dbd8', M.PAINT, -1.6, 2.95, 0); for (const s of [-0.5, 0, 0.5]) S.box(0.03, 0.05, 0.12, '#d98a2b', M.GLOSS, 1.74, 2.72, s); B.line([[B.all - 0.01, 0.6], [B.all - 0.01, 1.38]], 0.014); }
      both((s) => { arm(S, 2.3, 1.45, s * 0.93, s, 0.16); wheel(S, 2.55, s * 0.98, 0.38, 0.24, level, 2, [K.STEEL], CHROME); wheel(S, -2.1, s * 1.13, 0.38, 0.4, level, 1, [K.STEEL], CHROME); });
    },
    // A step van that sells lunch: a hatch with a counter and an awning on the right side.
    foodtruck(S, level) {
      const RED = '#7d1f24', c = { L: [-3.45, 3.4], W: 1.1, sill: 0.42, r: 0.4, wheels: [2.4, -2.15], rf: 0.3, rr: 0.1, bowF: 0.08, bowR: 0.01, flare: 0, top: [[-3.45, 1.32], [2.6, 1.32], [3.1, 1.26], [3.4, 1.12]], side: WALLS, nose: [[0, -0.05], [0.15, 0], [0.8, -0.03], [1, -0.12]], tail: STRAIGHT, hue: () => RED, cab: { f: 2.85, b: -3.45, rf: 2.6, rb: -3.42, y0: 1.31, y1: 2.95, w: 1.1, tw: 1.03, r: 0.14, r2: 0.1, bow: 0.06, crown: 0.06, posts: [[0.16, 0.012, 'paint']], end: 0.97, blank: [[0.16, 1]], shut: true, seat: 1.7 } }, B = body(S, c, level); cabin(S, c, level); trim(S, B, c, [0.78, 0.98, 0.6, 1.05], [0.85, 1.2, 1.04, 0.88], level);
      const CREAM = '#dcd8cc', STEEL = '#b9bec0'; B.lay((u, v) => [mix(B.sOf(2.9), B.sOf(-3.2), u), mix(1.08, 1.18, v)], 6, 1, 0.006, CREAM, M.PAINT); B.lay((u, v) => [u * 0.5, mix(0.72, 1.02, v)], 3, 1, 0.006, BLACK, M.GRILLE); S.box(2.4, 0.96, 0.03, '#171412', M.DULL, -0.7, 1.95, 1.075); S.box(2.5, 0.045, 0.42, STEEL, M.METAL, -0.7, 1.4, 1.27); S.box(2.6, 0.04, 1.05, CREAM, M.DULL, -0.7, 2.6, 1.6, { rx: 0.22 }); S.box(0.9, 0.3, 0.7, STEEL, M.METAL, -1.8, 3.1, 0); B.lay((u, v) => [u * 1.18, mix(0.46, 0.66, v)], level ? 3 : 8, 1, 0.05, CHROME, M.METAL); S.box(0.7, 1.1, 0.02, CREAM, M.DULL, -2.75, 1.9, 1.075);
      if (!level) { for (let i = 0; i < 6; i++) S.box(0.2, 0.045, 1.052, '#8c2a2e', M.DULL, -1.8 + i * 0.44, 2.602, 1.6, { rx: 0.22 }); both((s) => S.rod([-0.7 + s * 1.2, 2, 1.09], [-0.7 + s * 1.2, 2.5, 2.05], 0.014, STEEL, M.METAL, 5)); S.box(2.3, 0.03, 0.02, STEEL, M.METAL, -0.7, 2.05, 1.095); for (let i = 0; i < 5; i++) S.rod([-1.6 + i * 0.13, 1.42, 1.38], [-1.6 + i * 0.13, 1.6, 1.38], 0.028, ['#8c2a2e', '#b98a2c', '#dcd8cc', '#5b3a26', '#6f7f3a'][i], M.GLOSS, 8); S.rod([-2.5, 3, 0.3], [-2.5, 3.35, 0.3], 0.09, STEEL, M.METAL, 10); B.line([[B.all - 0.01, 0.6], [B.all - 0.01, 1.3]], 0.014); }
      both((s) => { arm(S, 2.5, 1.75, s * 1.06, s, 0.18); c.wheels.forEach((x, i) => wheel(S, x, s * 1.09, 0.4, 0.28, level, 2 - i, [K.STEEL], CHROME)); });
    },
    cruiser: (S, l) => bike(S, l, 0), tourer: (S, l) => bike(S, l, 1), moped: (S, l) => bike(S, l, 2),
    // A grounds cart pulling a small trailer of tools and bins.
    cart(S, level) {
      const n = level ? 6 : 14; S.box(2.2, 0.12, 1.05, PLASTIC, M.DULL, 0.95, 0.34, 0); cabin(S, { cab: { f: 2.12, b: 1.3, rf: 1.66, rb: 1.36, y0: 0.4, y1: 0.9, w: 0.56, tw: 0.5, r: 0.22, crown: 0.03, posts: [], solid: true } }, level); if (!level) both((s) => S.box(0.5, 0.03, 0.2, BLACK, M.DULL, 1.7, 0.5, s * 0.6)); S.box(0.7, 0.3, 1.1, PAINT, M.PAINT, 0.75, 0.52, 0); S.box(0.5, 0.12, 1, '#2a2b2c', M.DULL, 0.8, 0.74, 0); S.box(0.1, 0.42, 1, '#2a2b2c', M.DULL, 0.5, 1.02, 0, { rz: 0.15 }); S.box(0.8, 0.26, 1.12, '#46494b', M.DULL, 0.08, 0.62, 0); S.box(1.5, 0.05, 1.16, '#dcdcd6', M.PAINT, 0.95, 1.83, 0); both((s) => { S.rod([1.62, 0.8, s * 0.5], [1.4, 1.82, s * 0.5], 0.018, BLACK, M.DULL, 6); S.rod([0.42, 0.7, s * 0.5], [0.4, 1.82, s * 0.5], 0.018, BLACK, M.DULL, 6); S.egg(0.03, 0.07, 0.07, PAINT, M.LAMP, 1.99, 0.6, s * 0.34, 8); });
      S.box(1.5, 0.06, 1.1, '#6d6f70', M.DULL, -1.3, 0.42, 0); both((s) => S.box(1.5, 0.22, 0.03, '#4b4e50', M.DULL, -1.3, 0.56, s * 0.54)); S.rod([-0.6, 0.38, 0], [-0.1, 0.38, 0], 0.03, BLACK, M.DULL, 6); S.rod([-1.6, 0.44, 0.2], [-1.6, 1.15, 0.2], 0.24, '#2f4a3a', M.DULL, n); S.rod([-1.05, 0.44, -0.2], [-1.05, 1.1, -0.2], 0.24, '#3a3d40', M.DULL, n); if (!level) { S.put(new (T().TorusGeometry)(0.16, 0.014, 5, 16), BLACK, M.DULL, SC.at(1.28, 1.02, -0.26, 0, PI / 2 + 0.5, 0)); S.rod([1.25, 1, -0.26], [1.5, 0.7, -0.26], 0.014, BLACK, M.DULL); S.rod([-1.9, 0.5, -0.4], [-0.3, 1.3, -0.35], 0.016, '#a98a5a', M.DULL); }
      for (const [x, w] of [[1.7, 2], [0.2, 1], [-1.35, 1]]) both((s) => wheel(S, x, s * 0.58, 0.22, 0.17, level, w, [K.STEEL], CHROME));
    },
  };
  // Motorcycles. style 0 is a low cruiser, 1 a tourer with a screen, 2 a moped. The tank takes the bike's own colour.
  function bike(S, level, style) {
    const G = T(), m = style === 2, r = m ? 0.24 : 0.31, f = m ? 0.62 : 0.78, b = m ? -0.6 : -0.7, top = m ? 1.05 : 1.08, n = level ? 8 : 16, STEEL = '#b9bec0';
    for (const x of [f, b]) { S.put(new G.TorusGeometry(r - 0.055, 0.055, level ? 5 : 9, level ? 12 : 26), RUBBER, M.DULL, SC.at(x, r, 0)); if (level) S.put(new G.CylinderGeometry(r * 0.66, r * 0.66, 0.03, 10), '#7d8286', M.DULL, SC.at(x, r, 0, PI / 2)); else { for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI; S.rod([x, r, i % 2 ? 0.03 : -0.03], [x + Math.cos(a) * (r - 0.1), r + Math.sin(a) * (r - 0.1), 0], 0.007, STEEL, M.METAL, 4); } S.put(new G.TorusGeometry(r - 0.105, 0.014, 5, 24), STEEL, M.METAL, SC.at(x, r, 0)); S.put(new G.CylinderGeometry(0.05, 0.05, 0.12, 10), STEEL, M.METAL, SC.at(x, r, 0, PI / 2)); S.put(new G.CylinderGeometry(r * 0.42, r * 0.42, 0.008, 16), '#6b6f72', M.METAL, SC.at(x, r, 0.06, PI / 2)); } }
    for (const z of [0.085, -0.085]) { S.rod([f, r, z], [f - 0.32, top, z], 0.028, STEEL, M.METAL, n / 2); S.rod([b, r, z], [b + 0.12, 0.66, z], 0.024, '#77797b', M.METAL, 6); }
    S.rod([f - 0.36, top + 0.04, -0.38], [f - 0.36, top + 0.04, 0.38], 0.014, BLACK, M.DULL); S.egg(0.09, 0.1, 0.1, CHROME, M.METAL, f - 0.2, top - 0.14, 0, n); S.put(new G.CircleGeometry(0.085, n), PAINT, M.LAMP, SC.at(f - 0.108, top - 0.14, 0, 0, PI / 2, 0));
    if (!m) S.egg(0.3, 0.15, 0.14, PAINT, M.PAINT, 0.12, 0.77, 0, n); S.egg(0.42, 0.075, 0.14, '#1b1c1e', M.DULL, -0.35, m ? 0.77 : 0.71, 0, n);
    if (m) { S.box(0.62, 0.06, 0.28, '#2b2d2f', M.DULL, 0.08, 0.3, 0); S.egg(0.4, 0.15, 0.125, PAINT, M.PAINT, -0.45, 0.58, 0, n); S.box(0.5, 0.2, 0.2, '#2b2d2f', M.DULL, -0.4, 0.42, 0); S.box(0.03, 0.5, 0.36, PAINT, M.PAINT, 0.4, 0.58, 0, { rz: 0.24 }); S.box(0.02, 0.42, 0.3, '#2b2d2f', M.DULL, 0.375, 0.58, 0, { rz: 0.24 }); S.egg(0.2, 0.035, 0.07, PAINT, M.PAINT, f, 0.5, 0, n); S.egg(0.09, 0.08, 0.13, PAINT, M.PAINT, 0.3, 1.02, 0, n); S.rod([-0.8, 0.3, 0.13], [-0.35, 0.28, 0.13], 0.035, STEEL, M.METAL, n / 2); } else { S.box(0.34, 0.22, 0.22, '#3a3d40', M.DULL, 0.02, 0.36, 0); for (const a of [-0.35, 0.4]) { S.rod([0.05, 0.42, 0], [0.05 + Math.sin(a) * 0.3, 0.42 + Math.cos(a) * 0.3, 0], 0.075, level ? STEEL : '#54585b', M.METAL, n); if (!level) for (let i = 0; i < 7; i++) { const d = 0.1 + i * 0.028; S.put(new G.CylinderGeometry(0.094, 0.094, 0.011, 14), i % 2 ? STEEL : '#8d9296', M.METAL, SC.at(0.05 + Math.sin(a) * d, 0.42 + Math.cos(a) * d, 0, 0, 0, -a)); } if (!level) S.egg(0.085, 0.045, 0.085, CHROME, M.METAL, 0.05 + Math.sin(a) * 0.32, 0.42 + Math.cos(a) * 0.32, 0, 12, { rz: -a }); }
      // The engine cases, the frame round them, headers down to the pipes, foot pegs and the belt to the back wheel.
      if (!level) { both((s) => { S.put(new G.CylinderGeometry(0.1, 0.11, 0.035, 18), CHROME, M.METAL, SC.at(0.09, 0.36, s * 0.125, PI / 2)); S.put(new G.CylinderGeometry(0.07, 0.08, 0.035, 16), '#54585b', M.METAL, SC.at(-0.11, 0.38, s * 0.12, PI / 2)); S.rod([0.42, 0.88, s * 0.05], [0.3, 0.28, s * 0.1], 0.018, BLACK, M.GLOSS, 8); S.rod([0.3, 0.28, s * 0.1], [-0.3, 0.24, s * 0.1], 0.018, BLACK, M.GLOSS, 8); S.rod([-0.3, 0.24, s * 0.1], [-0.42, 0.66, s * 0.08], 0.018, BLACK, M.GLOSS, 8); S.rod([0.3, 0.29, s * 0.1], [0.3, 0.29, s * 0.27], 0.014, RUBBER, M.DULL, 6); }); S.rod([0.17, 0.62, 0.07], [0.25, 0.42, 0.15], 0.024, CHROME, M.METAL, 8); S.rod([0.25, 0.42, 0.15], [0.1, 0.27, 0.15], 0.026, CHROME, M.METAL, 8); S.rod([-0.05, 0.62, 0.07], [-0.02, 0.36, 0.16], 0.024, CHROME, M.METAL, 8); for (const y of [0.07, -0.07]) S.rod([b, r + y, -0.09], [-0.11, 0.38 + y * 0.6, -0.14], 0.009, BLACK, M.DULL, 4); S.egg(0.08, 0.055, 0.05, '#2b2d2f', M.GLOSS, 0.05, 0.58, 0.12, 10); }
      both((s) => { S.rod([-0.98, 0.3 + (s > 0 ? 0 : 0.07), 0.17], [0.1, 0.27, 0.15], 0.038, CHROME, M.METAL, n / 2); }); S.egg(0.27, 0.07, 0.085, PAINT, M.PAINT, -0.72, 0.62, 0, n); S.egg(0.25, 0.05, 0.075, PAINT, M.PAINT, f, 0.61, 0, n); }
    if (style === 1) { S.box(0.012, 0.36, 0.38, '#7f939b', M.GLOSS, f - 0.3, top + 0.2, 0, { rz: 0.4 }); both((s) => { S.box(0.44, 0.24, 0.15, PAINT, M.PAINT, -0.7, 0.55, s * 0.23, { rz: 0.04 }); S.box(0.45, 0.07, 0.16, BLACK, M.GLOSS, -0.7, 0.695, s * 0.23, { rz: 0.04 }); }); S.box(0.32, 0.17, 0.4, PAINT, M.PAINT, -0.95, 0.88, 0); S.box(0.33, 0.07, 0.41, BLACK, M.GLOSS, -0.95, 0.995, 0); }
    S.box(0.02, 0.06, 0.12, PAINT, M.TAIL, m ? -0.8 : -1.0, 0.63, 0); if (!level) both((s) => { S.rod([f - 0.36, top + 0.05, s * 0.3], [f - 0.4, top + 0.2, s * 0.36], 0.006, BLACK, M.DULL, 4); S.egg(0.015, 0.045, 0.065, CHROME, M.METAL, f - 0.4, top + 0.22, s * 0.38, 8); S.egg(0.03, 0.03, 0.04, '#d98a2b', M.GLOSS, f - 0.22, top - 0.1, s * 0.17, 6); S.rod([f - 0.36, top + 0.04, s * 0.26], [f - 0.37, top + 0.04, s * 0.39], 0.02, BLACK, M.DULL, 8); }); S.rod([-0.1, 0.33, 0.12], [-0.18, 0.02, 0.24], 0.013, BLACK, M.DULL);
  }
  const vehicle = SC.vehicleShape = (kind, level) => { if (!BIG[kind]) return SC.carShape(kind, level); const S = new SC.CarShell(); BIG[kind](S, level); return S; };

  // The big ones are asked for by name and drawn by the fleet, so what comes back is an empty list of parts with a label.
  const label = (big, col = '#ffffff') => Object.assign([], { big, col });
  SC.bigVehicles = {
    shuttle: () => label('shuttle'), bus: () => label('bus'), foodtruck: () => label('foodtruck'), motorcycle: (col, style = 0) => label(['cruiser', 'tourer', 'moped'][style], col),
    // A shared electric scooter: white deck, lime green stem.
    lime() { const G = T(), A = SC.at, B = (w, h, d) => new G.BoxGeometry(w, h, d), rod = (r, h) => new G.CylinderGeometry(r, r, h, 6), w = (x) => [new G.TorusGeometry(0.09, 0.035, 5, 10), RUBBER, A(x, 0.12, 0)]; return [w(0.5), w(-0.5), [B(0.76, 0.09, 0.17), '#eceeea', A(-0.08, 0.17, 0)], [B(0.2, 0.09, 0.13), '#eceeea', A(0.46, 0.24, 0, 0, 0, 0.6)], [B(0.24, 0.05, 0.11), '#eceeea', A(-0.48, 0.25, 0)], [rod(0.032, 0.92), '#64d61c', A(0.43, 0.7, 0, 0, 0, 0.14)], [rod(0.016, 0.5), '#1d1f21', A(0.36, 1.16, 0, 1.571, 0, 0)], [B(0.08, 0.08, 0.1), '#1d1f21', A(0.37, 1.15, 0)], [B(0.5, 0.01, 0.13), '#26282a', A(-0.1, 0.22, 0)]]; },
  };
  let fleet = null;
  // Runs before the other areas are built, so it hears of every labelled vehicle they stand anywhere.
  for (const map of ['city', 'east']) SC.AREAS.unshift({ map, build(k) { fleet = new Fleet(k); const f = fleet, add = k.add; k.add = (parts, x, y, dir = 0, lift) => (parts.big ? f.big.push([parts.big, x, y, dir, parts.col]) : add(parts, x, y, dir, lift)); } });
  // furniture.js and people.js still ask for car shapes to park and drive. The fleet draws all of those itself, so they get blanks.
  SC.carKinds = () => { if (fleet && !fleet.mat) fleet.build(); const G = T(), blank = new G.BufferGeometry(); for (const n of ['position', 'normal', 'color']) blank.setAttribute(n, new G.Float32BufferAttribute(new Float32Array(9), 3)); return { kinds: Array.from({ length: 6 }, () => blank), pick: () => -1, paint: (c) => paintOf(c.t), mat: new G.MeshBasicMaterial({ vertexColors: true }), names: [] }; };
})((globalThis.SC = globalThis.SC || {}));
