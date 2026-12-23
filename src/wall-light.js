// How walls, windows, trim and roofs take the light, worked out for each point on screen.
// Every wall pattern comes with a second picture, its relief (see facades.js), that says where the openings are and what the wall is made of:
// red is an opening, bright at its head and dimmer at its sill; green is brick (full) or stone (half); blue tells one window from the next, and the upper half of blue means a shallow one.
// Glass is told from brick and stone by its blue cast in the wall picture: blue at least 1.75 times red.
(function (SC) {
  'use strict';
  const T = () => globalThis.THREE, U = SC.skyLight;
  const NOISE = `
    float h21(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
  // Three.js does not hand this kind of material the camera's place, so it is worked back from the view matrix.
  // `edge` holds metres above the ground plus one, metres below the cornice plus one, and metres from either end if it is a true corner. Anything else leaves it out.
  const VERT = (s) => 'attribute vec4 edge;varying vec3 wPos,wNor,wRel;varying vec4 wEdge;\n' + s.replace('#include <begin_vertex>', '#include <begin_vertex>\nwPos=(modelMatrix*vec4(position,1.)).xyz;wNor=mat3(modelMatrix)*normal;vec3 vw=(viewMatrix*vec4(wPos,1.)).xyz;wRel=vec3(dot(viewMatrix[0].xyz,vw),dot(viewMatrix[1].xyz,vw),dot(viewMatrix[2].xyz,vw));wEdge=edge;');
  const HEAD = `varying vec3 wPos,wNor,wRel;varying vec4 wEdge;uniform vec3 skyTop,skyLow,sunDir,sunCol,mortar,body;uniform float cloud,drift,wet;uniform sampler2D relief;${NOISE}
    #if __VERSION__ >= 300
    #define TG(s,u) textureGrad(s,u,gx,gy)
    #define TGW(s,u) textureGrad(s,u,gx*3.5,gy*3.5)
    #else
    #define TG(s,u) texture2D(s,u)
    #define TGW(s,u) texture2D(s,u,1.8)
    #endif
    `;

  // The frame of the wall at this point: along it, up it and out of it, in metres, and how many metres one screen dot covers.
  const FRAME = `
    float far=length(wRel);vec3 eye=-wRel/far,wn=normalize(wNor);if(dot(wn,eye)<0.)wn=-wn;
    float upright=1.-smoothstep(.2,.5,abs(wn.y));vec3 wt=normalize(vec3(wn.z,0.,-wn.x)+vec3(1e-5,0.,0.));
    vec2 wm=vec2(dot(wRel,wt),wRel.y),mx=dFdx(wm),my=dFdy(wm),dotM=vec2(length(vec2(mx.x,my.x)),length(vec2(mx.y,my.y)));
    vec2 wp=vec2(dot(wPos,wt),wPos.y);vec3 sunW=vec3(dot(sunDir,wt),sunDir.y,dot(sunDir,wn));
    float near=1.-smoothstep(40.,90.,far),dk=1.,ak=1.;`;

  // relief: the wall has a relief picture. glassy: blue parts are glass. trim: a plain part whose edges are worn.
  const PAINT = ({ relief, glassy, trim }) => `${FRAME}
    vec2 gx=dFdx(vUv),gy=dFdy(vUv),kuv=vec2((gx.x*mx.x+gy.x*my.x)/(dotM.x*dotM.x+1e-9),(gx.y*mx.y+gy.y*my.y)/(dotM.y*dotM.y+1e-9));
    vec4 texelColor=texture2D(map,vUv);float open=0.,back=0.,reveal=0.,sunIn=1.,q=0.,own=0.;
    vec2 cell=floor(vUv);float side=floor(dot(wPos,wn)*.31+wn.x*3.7+.137);side=mod(side,97.);
    vec4 rl=vec4(0.);
    ${relief ? `rl=texture2D(relief,vUv);open=smoothstep(.1,.22,rl.r)*upright;
    if(open>.001&&near>0.){
      float shy=step(.5,rl.b),deep=mix(.2,.07,shy)*near;deep*=1.-smoothstep(.35,1.,max(dotM.x,dotM.y)/mix(.2,.07,shy));float out1=max(dot(eye,wn),.14);
      vec2 sh=-vec2(dot(eye,wt),eye.y)/out1*deep,u2=vUv+sh*kuv;vec4 rb=TG(relief,u2);
      back=smoothstep(.1,.22,rb.r);reveal=open*(1.-back);
      vec2 ss=sunW.xy/max(sunW.z,.16)*deep;ss*=min(1.,.8/(length(ss)+1e-4));
      if(sunW.z>0.)sunIn=mix(.06,1.,smoothstep(.08,.26,TG(relief,u2+ss*kuv).r));
      texelColor=mix(texelColor,TG(map,u2),open*back);q=clamp((1.-rb.r)/.7,0.,1.);own=floor(rb.b*61.);
      if(reveal>.001){
        // The sides of the opening: dark under the head, bright on the sill, the jambs by which way the sun comes.
        float level=1.-smoothstep(.1,.22,TG(relief,vec2(vUv.x,u2.y)).r),head=level*step(0.,sh.y),sill=level*step(sh.y,0.),jamb=1.-level;
        dk=mix(dk,head*.03+sill*clamp(sunW.y/max(sunW.z,.25),0.,1.5)*.9+jamb*clamp(-sign(sh.x)*sunW.x/max(sunW.z,.25),0.,1.3),reveal);
        ak=mix(ak,head*.45+sill*1.05+jamb*.72,reveal);
      }
      dk=mix(dk,sunIn,open*back);ak=mix(ak,mix(.62,1.,smoothstep(0.,.3,q)),open*back);
    }` : ''}
    texelColor=mapTexelToLinear(texelColor);
    ${relief ? 'texelColor.rgb=mix(texelColor.rgb,body*1.12,reveal);' : ''}
    float glass=${glassy ? 'smoothstep(1.3,1.75,(texelColor.b+.002)/(texelColor.r+.002))*(1.-reveal)' : '0.'};
    ${relief && glassy ? `{float thin=smoothstep(.012,.035,max(dotM.x,dotM.y))*open*step(.5,rl.b);if(thin>.01){
      // From further off, thin bars melt into the pane instead of breaking into dashes.
      vec4 wide=mapTexelToLinear(TGW(map,vUv));glass=mix(glass,smoothstep(1.3,1.75,(wide.b+.002)/(wide.r+.002))*(1.-reveal),thin);texelColor.rgb=mix(texelColor.rgb,wide.rgb,thin*.7);}}` : ''}
    vec3 paint=texelColor.rgb;float bare=(1.-open)*(1.-glass);
    // Slow change of tone over metres, bay to bay, and rain streaks.
    float w1=vn(wp*vec2(.17,.31)),w2=vn(wp*vec2(1.7,.21)+31.),w3=near>0.?vn(vec2(wp.x*8.,wp.y*.4)+7.):.5;
    float tone=(.86+.2*w1+.1*w2)*(.965+.07*h21(cell+side));vec3 hue=mix(vec3(1.03,1.,.95),vec3(.97,1.,1.03),w2);
    // Broad patches, wider than a bay, where one batch of brick or one season of weather meets the next. They carry the wall when its courses are too far off to see.
    float w0=vn(wp*vec2(.071,.13)+side)-.5,w4=vn(wp*vec2(.43,.62)+91.)-.5,wide=mix(.6,1.,smoothstep(12.,45.,far));tone*=1.+wide*(.17*w0+.09*w4);hue*=1.+wide*(w0+w4*.5)*vec3(.045,0.,-.05);
    if(near>0.&&bare>.01){
      ${relief ? `float isBrick=smoothstep(.72,.95,rl.g)*upright,isStone=1.-smoothstep(.12,.3,abs(rl.g-.5));
      if(isBrick>.01){
        // Real brick courses, 75 mm high, every sixth one laid end on, with raked mortar between.
        vec2 bs=vec2(.215,.075);float row=floor(wp.y/bs.y),hd=step(mod(row,6.),.5);bs.x*=1.-.5*hd;
        vec2 bc=vec2(wp.x/bs.x+.5*mod(row,2.)+.25*hd,wp.y/bs.y),id=mod(vec2(floor(bc.x),row),vec2(509.,503.)),f=bc-floor(bc);
        vec2 soft=clamp(dotM/vec2(.09,.034),0.,1.),d=min(f,1.-f)*bs,ln=1.-smoothstep(vec2(.0046)-dotM*.55,vec2(.0054)+dotM*.75,d);
        ln=mix(ln,vec2(.047,.133),soft*soft);float line=max(ln.x,ln.y)*isBrick*.9,blur=max(soft.x,soft.y);
        paint*=mix(vec3(1.),vec3(1.05,1.04,.93),isBrick);float h=h21(id),t=.88+.2*h-.14*step(.92,h21(id+17.))+.1*step(.94,h21(id+71.)),even=smoothstep(0.,.6,blur); // Brick from brick evens out before the mortar does.
       
        vec3 clay=paint*mix(t,.99-.045*hd,even)*mix(vec3(1.),vec3(1.05,.98,.92),(h-.5)*(1.-even));
        paint=mix(paint,mix(clay,mortar*(.82+.3*w2),line),isBrick);
        vec2 lip=smoothstep(vec2(.6),vec2(1.),f)-smoothstep(vec2(.4),vec2(0.),f);
        paint*=mix(vec3(1.),vec3(.8,.68,.63),isBrick*smoothstep(2.5,6.,paint.r/(paint.b+.002)));
        dk*=1.+isBrick*(1.-blur)*(clamp(dot(lip,sunW.xy)*.55,-.3,.3)-.38*line+.14*(h21(id+5.)-.5));ak*=1.-.16*line*isBrick*(1.-blur);
      }
      float grain=(1.-isBrick);` : 'float grain=1.;'}
      float fine=1.-smoothstep(.004,.02,max(dotM.x,dotM.y));
      if(grain>.01){float g1=far<45.?vn(wp*5.):.5,g2=fine>0.?vn(wp*vec2(70.)):.5;paint*=1.+grain*((g1-.5)*.09+(g2-.5)*.17*fine);dk*=1.+grain*fine*(g2-.5)*.18;}
    }
    float dirt=0.;
    if(wEdge.x>0.){float up=max(0.,wEdge.x-1.),damp=exp(-up/.3)*(.55+.6*w2),mud=exp(-up/.9)*(.35+.65*w1);paint=mix(paint,paint*vec3(.62,.6,.54),clamp(damp,0.,.85)*bare);dirt+=mud*.2;}
    if(wEdge.x>0.){float dn=max(0.,wEdge.y-1.),run=smoothstep(.42,.8,w2*.65+w3*.45);dirt+=exp(-dn/1.7)*(.1+.42*run);dk*=mix(1.,smoothstep(-.03,.07,dn-.36*clamp(sunW.y/max(sunW.z,.2),0.,3.)),step(.02,sunW.z)*(1.-open));ak*=1.-.22*exp(-dn/.4);}
    if(wEdge.x>0.){float co=min(wEdge.z,wEdge.w)+(w3-.5)*.012;float worn=(1.-smoothstep(.0,.035+dotM.x,co))*near*bare;paint*=1.+.22*worn;dk*=1.-.12*worn;}
    ${trim ? `{vec2 e=min(vUv,1.-vUv)/max(abs(kuv),vec2(.004));float lo=vUv.y/max(abs(kuv.y),.004),edgeW=1.-smoothstep(.004,.03+max(dotM.x,dotM.y),min(e.x,e.y));edgeW*=step(.004,abs(kuv.x))*near*upright;
      paint*=1.+edgeW*(.02+.2*(w3-.35));dirt+=upright*smoothstep(.45,.85,w2*.6+w3*.5)*.2;if(wn.y>.6)dirt+=.12*w1;ak*=1.-.4*step(wn.y,-.6);}` : ''}
    dirt=clamp(dirt,0.,.7);paint=mix(paint,paint*vec3(.5,.49,.46),dirt*(1.-glass)*(1.-.6*open));
    paint*=mix(vec3(1.),tone*hue,1.-glass)*(1.-.22*wet*(1.-glass));
    float blind=0.,lamp=0.;vec3 room=vec3(0.),who=vec3(h21(cell+own*1.7+side),h21(cell+own*2.3+side+41.),h21(cell*1.3+own+side+83.));
    if(glass>.01){
      float gloom=max(1.-smoothstep(.3,.5,sunDir.y),.6*step(.8,cloud));lamp=step(1.-mix(.12,.58,gloom),who.y);
      ${relief ? `if(rl.r>.1){float few=.45*step(.5,rl.b),drop=who.x<.38+few?0.:who.x<.92?(who.x-.34-few*.8)*1.15:mix(.97,.3,step(.5,rl.b));blind=1.-smoothstep(drop-.012,drop+.012,q);blind*=step(.01,drop);
        float sl=wp.y/.05,sf=clamp(dotM.y/.03,0.,1.);vec3 cloth=mix(vec3(.5,.47,.4),vec3(.62,.62,.6),who.z)*mix(.78+.32*smoothstep(.1,.6,fract(sl)),.96,sf)*(1.-.4*smoothstep(drop-.05,drop-.02,q));
        paint=mix(paint,mix(paint*.16,cloth*(.62+.5*lamp*gloom)*mix(1.,.4,step(.5,rl.b)),blind),glass);}else paint=mix(paint,paint*.3,glass);` : 'paint=mix(paint,paint*.3,glass);'}
      vec3 air=pow(skyLow,vec3(2.2));room=air*.022;
      if(near>0.&&blind<.99){
        // The room behind the glass: where the line of sight meets its walls, floor, ceiling or back.
        vec2 span=1./max(abs(kuv),vec2(.02));span.y/=max(1.,floor(span.y/3.4+.3));vec2 at=fract(vUv);at.x*=span.x;at.y=mod(at.y/max(abs(kuv.y),.02),span.y);
        vec3 go=vec3(-dot(eye,wt),-eye.y,max(dot(eye,wn),.05));vec2 tt=(mix(vec2(0.),span,step(vec2(0.),go.xy))-at)/(go.xy+vec2(1e-4)*(step(vec2(0.),go.xy)*2.-1.));
        float deepR=3.2+3.*who.z,tz=deepR/go.z,t=min(min(abs(tt.x),abs(tt.y)),tz);vec3 hit=vec3(at,0.)+go*t;
        float isUp=step(abs(tt.y),t+1e-4),roofed=isUp*step(0.,go.y),floored=isUp*(1.-roofed);
        vec3 wallR=mix(vec3(.5,.46,.38),vec3(.36,.4,.42),who.x)*(1.-.6*floored);
        float things=(1.-isUp)*step(hit.y,.7+1.1*h21(floor(hit.xz*vec2(1.3,1.1))+own))*.55;
        float day=exp(-hit.z*.42),tube=roofed*step(abs(fract(hit.x/2.2)-.5),.13)*step(abs(fract(hit.z/2.)-.5),.3);
        vec3 bulb=mix(vec3(1.,.72,.42),vec3(.95,.92,.8),step(.5,who.x));
        room=mix(room,wallR*(1.-things)*(air*(.02+.2*day)+lamp*bulb*(.2+.16*gloom))+lamp*tube*bulb*.9,near);
      } else room+=lamp*vec3(.2,.14,.07)*(.4+.6*gloom);
    }
    diffuseColor.rgb*=paint;diffuseColor.a*=texelColor.a;`;

  // Glass mirrors the sky, the clouds, and a line of trees; each pane sits at a slightly different angle and is not quite flat.
  const MIRROR = `
    if(glass>.01){
      vec2 pane=floor(wp/vec2(1.7,1.3));vec3 gn=wn+(vec3(h21(pane),h21(pane+7.),h21(pane+13.))-.5)*.035;
      if(near>0.){vec2 wv=wp*vec2(1.9,1.4)+pane*3.1;gn+=(wt*(vn(wv)-.5)+vec3(0.,vn(wv+50.)-.5,0.))*.045*near*(1.-smoothstep(.04,.2,max(dotM.x,dotM.y)));}gn=normalize(gn);
      vec3 r=reflect(-eye,gn);float f=.24+.76*pow(1.-max(dot(eye,gn),0.),4.),az=atan(r.x,r.z)*9.;
      vec3 low=pow(skyLow,vec3(2.2)),sky=mix(low,mix(pow(skyTop,vec3(2.2)),low,.22),pow(clamp(r.y*1.4,0.,1.),.6));
      float puff=vn(r.xz/(abs(r.y)+.22)*1.7+drift+3.);sky=mix(sky,low*1.25,smoothstep(.5,.85,puff)*.6*smoothstep(.05,.3,r.y));
      float calm=smoothstep(.03,.2,max(dotM.x,dotM.y)),line=.07+.15*vn(vec2(az,3.))+.05*mix(vn(vec2(az*5.,9.)),.5,calm),leaf=mix(vn(vec2(az*7.,r.y*60.)),.5,calm);
      vec3 trees=mix(vec3(.02,.03,.012),vec3(.07,.085,.03),leaf)*(.35+low),land=mix(vec3(.05,.06,.035),vec3(.2,.19,.17),smoothstep(-.04,-.2,r.y))*(.3+low);
      vec3 mirror=mix(mix(land,trees,smoothstep(-.05,-.02,r.y)),sky,smoothstep(line-.02,line+.03,r.y))+sunCol*pow(max(dot(r,sunDir),0.),350.)*2.;
      outgoingLight=mix(outgoingLight,outgoingLight+room*(1.-blind),glass);outgoingLight=mix(outgoingLight,mirror,glass*clamp(f,0.,.88));
    }`;

  let none = null;
  SC.wallLight = function (m, glassy = true, trim = false) {
    m.onBeforeCompile = (s) => {
      const G = T(), t = m.map, kind = { relief: !!(t && t.relief), glassy, trim }; none = none || new G.Color(0.4, 0.36, 0.3);
      Object.assign(s.uniforms, { skyTop: U.top, skyLow: U.low, sunDir: U.sunDir, sunCol: U.sunCol, cloud: U.cloud, drift: U.drift, wet: SC.wetted || { value: 0 }, relief: { value: kind.relief ? t.relief : null }, mortar: { value: (t && t.mortar) || none }, body: { value: (t && t.body) || none } });
      s.vertexShader = VERT(s.vertexShader); if (!t) return;
      s.fragmentShader = HEAD + s.fragmentShader.replace('#include <map_fragment>', PAINT(kind))
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directDiffuse*=max(dk,0.);reflectedLight.indirectDiffuse*=ak;')
        .replace('#include <envmap_fragment>', `#include <envmap_fragment>${glassy ? MIRROR : ''}`);
    };
    // Each kind of wall is its own program.
    m.customProgramCacheKey = () => `wall ${!!m.map} ${!!(m.map && m.map.relief)} ${glassy} ${trim}`;
    return m;
  };

  // Roofs: shingle courses on a slope; on the flat, felt laid in strips with patches where water stands.
  SC.roofLight = function (m) {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { sunDir: U.sunDir, wet: SC.wetted || { value: 0 } }); s.vertexShader = VERT(s.vertexShader);
      s.fragmentShader = `varying vec3 wPos,wNor,wRel;uniform vec3 sunDir;uniform float wet;${NOISE}\n` + s.fragmentShader.replace('#include <map_fragment>', `
        ${FRAME} float slant=sqrt(max(1.-wn.y*wn.y,0.)),blot=vn(wPos.xz*.21),spot=vn(wPos.xz*1.3);vec3 paint=vec3(1.);float under=step(dot(normalize(wNor),eye),0.);
        if(slant<.12){float seam=min(fract(wPos.x/1.9),1.-fract(wPos.x/1.9))*1.9;paint*=.8+.34*blot+.12*spot;paint*=1.-.25*(1.-smoothstep(.02,.05+dotM.x,seam))*near;paint=mix(paint,paint*vec3(.62,.63,.64),smoothstep(.62,.78,vn(wPos.xz*.33+20.)));}
        else{vec2 p=vec2(wp.x,wPos.y/max(slant,.15)),k=p/vec2(.3,.15);float row=floor(k.y);k.x+=.5*mod(row,2.)+h21(vec2(mod(row,211.),3.))*.3;vec2 f=fract(k),id=mod(floor(k),vec2(509.,503.));
          float blur=clamp(max(dotM.x/.12,dotM.y/.06),0.,1.),h=h21(id);paint*=mix(.74+.5*h,1.,blur)*(.84+.22*blot+.14*vn(p*vec2(1.6,.25)));
          paint*=1.-(1.-blur)*(.42*smoothstep(.2,0.,f.y)+.25*smoothstep(.05,.0,min(f.x,1.-f.x)));}
        diffuseColor.rgb*=mix(paint,vec3(.92),under)*(1.-.3*wet*(1.-under));`);
    };
    m.customProgramCacheKey = () => 'roof'; return m;
  };
})((globalThis.SC = globalThis.SC || {}));
