'use strict';
/* ================= VOXELIA — render, interface, salvamento, loop ================= */
let R,
  SC,
  CAM,
  hlM,
  heldG,
  heldKey = '',
  sunS,
  moonS,
  stars,
  cloudG,
  rainL,
  last = 0,
  fpsA = 60;
const matO = new THREE.MeshBasicMaterial({ map: ATLAS_TEX, vertexColors: true, alphaTest: 0.5 }),
  matW = new THREE.MeshBasicMaterial({
    map: ATLAS_TEX,
    vertexColors: true,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  }),
  matH = new THREE.MeshBasicMaterial({ map: ATLAS_TEX, vertexColors: true, alphaTest: 0.5 });
/* ===== VOXELIA FX — GLSL ===== */
const GL = {};
GL.noise = `
float hash11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float hash21(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float hash31(vec3 p3){p3=fract(p3*.1031);p3+=dot(p3,p3.zyx+31.32);return fract((p3.x+p3.y)*p3.z);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=hash21(i),b=hash21(i+vec2(1.,0.)),c=hash21(i+vec2(0.,1.)),d=hash21(i+vec2(1.,1.));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
`;
GL.common = `
uniform float uTime,uDirect,uExposure;
vec3 acesF(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 toLin(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 toGam(vec3 c){return pow(max(c,vec3(0.)),vec3(1./2.2));}
vec3 outEnc(vec3 g){if(uDirect>.5){return toGam(acesF(toLin(g)*uExposure));}return g;}
`;
GL.pack = `
vec4 packD(float d){vec4 e=fract(d*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);return e;}
float unpackD(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}
`;
/* ---------- sombra: profundidade ---------- */
GL.depthTV = `attribute vec4 aL;varying vec2 vUv;varying float vC;
void main(){vUv=uv;vC=floor(aL.w*255.+.5);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`;
GL.depthTF = `uniform sampler2D uAtlas;varying vec2 vUv;varying float vC;
${GL.pack}
void main(){if(vC>.5&&vC<1.5)discard;if(vC>6.5&&vC<8.5)discard;if(vC>9.5&&vC<10.5)discard;if(vC>11.5&&vC<13.5)discard;if(texture2D(uAtlas,vUv).a<.5)discard;gl_FragColor=packD(gl_FragCoord.z);}`;
GL.depthMV = `void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`;
GL.depthMF = `${GL.pack}
void main(){gl_FragColor=packD(gl_FragCoord.z);}`;
/* ---------- terreno ---------- */
GL.terrV = `attribute vec4 aL;attribute float aT;varying float vT;
varying vec3 vWP;varying vec2 vUv;varying vec3 vN;varying vec4 vL;
uniform float uTime,uWind;
void main(){
  vUv=uv;vL=aL;vT=aT;
  float cls=floor(aL.w*255.+.5);
  vec4 wp=modelMatrix*vec4(position,1.);
  float ph=wp.x*.37+wp.z*.29;
  if(cls>.5&&cls<1.5){
    float hh=aL.z;float s=(sin(uTime*1.7+ph)*.6+sin(uTime*3.1+ph*2.1)*.4)*.09*uWind*hh*hh;
    wp.x+=s;wp.z+=s*.6*cos(ph*.7+uTime*.8);
  }else if(cls>1.5&&cls<2.5){
    wp.xyz+=vec3(sin(uTime*1.3+ph),sin(uTime*1.1+ph*1.3)*.5,cos(uTime*1.5+ph*.9))*.035*uWind;
  }
  vWP=wp.xyz;vN=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*wp;
}`;
GL.terrF = `uniform sampler2D uAtlas;uniform sampler2D uShadowMap;uniform mat4 uShadowMat;
uniform vec3 uSunCol,uSkyAmb,uGndAmb,uCaveAmb,uTorchCol,uFogCol,uTop,uHor,uSunDir;
uniform float uFogNear,uFogFar,uFlicker,uWet,uShadowOn,uShadowTexel,uShadowBias,uShadowNB,uBump,uDay,uRefl,uClipY,uWaterY,uBoltI;
uniform vec3 uBoltPos;uniform sampler2D tRefl;uniform mat4 uReflMat;uniform float uReflOn,uReflH;uniform vec3 uFxP,uFxC;uniform float uFxI,uUnder;uniform vec3 uLampCol;uniform float uLampK;varying float vT;uniform vec3 uFlP,uFlD;uniform float uFlI;
varying vec3 vWP;varying vec2 vUv;varying vec3 vN;varying vec4 vL;
${GL.noise}
${GL.common}
${GL.pack}
vec3 skyG(vec3 d){float h=clamp(d.y,0.,1.);vec3 c=mix(uHor,uTop,pow(h,.45));float s=max(dot(d,uSunDir),0.);c+=uSunCol*pow(s,24.)*.05;return c;}
mat3 cotFrame(vec3 N,vec3 p,vec2 uv){
  vec3 dp1=dFdx(p),dp2=dFdy(p);vec2 duv1=dFdx(uv),duv2=dFdy(uv);
  vec3 dp2p=cross(dp2,N),dp1p=cross(N,dp1);
  vec3 T=dp2p*duv1.x+dp1p*duv2.x;vec3 B=dp2p*duv1.y+dp1p*duv2.y;
  float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));
  return mat3(T*im,B*im,N);
}
float caustic(vec2 uv,float t){
  vec2 p=mod(uv*6.2831853,6.2831853)-250.;vec2 i=p;float c=1.,inten=.005;
  for(int n=0;n<3;n++){float tt=t*(1.-(3.5/float(n+1)));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));
    c+=1./length(vec2(p.x/(sin(i.x+tt)/inten),p.y/(cos(i.y+tt)/inten)));}
  c/=3.;c=1.17-pow(c,1.4);return pow(abs(c),8.);
}
vec2 shadowTerm(vec3 wp,vec3 Ng,float ndl){
  if(uShadowOn<.5||uRefl>.5)return vec2(1.,0.);
  vec3 p=wp+Ng*uShadowNB;
  vec4 sc=uShadowMat*vec4(p,1.);
  vec3 pc=sc.xyz*.5+.5;
  vec2 e=min(pc.xy,1.-pc.xy);
  float edge=smoothstep(.0,.07,min(e.x,e.y));
  if(edge<=0.||pc.z>=1.)return vec2(1.,0.);
  float bias=uShadowBias*(1.+2.5*(1.-ndl));
  float rot=hash21(gl_FragCoord.xy)*6.2832;
  float vis=0.;
  for(int i=0;i<SH_TAPS;i++){
    float fi=float(i)+.5;float a=fi*2.3999+rot;float r=sqrt(fi/float(SH_TAPS))*uShadowTexel*1.7;
    vis+=step(pc.z-bias,unpackD(texture2D(uShadowMap,pc.xy+vec2(cos(a),sin(a))*r)));
  }
  return vec2(vis/float(SH_TAPS),edge);
}
void main(){
  if(vWP.y<uClipY)discard;
  float cls=floor(vL.w*255.+.5);
  vec4 tex=texture2D(uAtlas,vUv);
  if(tex.a<.5)discard;
  vec3 Ng=normalize(vN);
  vec3 L=normalize(uSunDir);
  vec3 toCam=cameraPosition-vWP;float dist=length(toCam);vec3 V=toCam/dist;
  vec3 alb=toLin(tex.rgb);
  float vn=vnoise(vWP.xz*.05);
  bool veg=(cls>.5&&cls<1.5)||(cls>1.5&&cls<2.5)||(cls>3.5&&cls<4.5);
  if(veg)alb*=mix(vec3(1.05,1.0,.8),vec3(.78,.93,.88),vn)*.88;
  if(cls<.5||(cls>3.5&&cls<4.5))alb*=.93+.14*hash31(floor(vWP-Ng*.02));
  /* relevo por pixel a partir da luminância da textura */
  vec3 Nb=Ng;
  #ifdef BUMP
  if(uRefl<.5&&(cls<.5||(cls>1.5&&cls<2.5)||(cls>3.5&&cls<4.5)||(cls>4.5&&cls<5.5)||cls>8.5)){
    vec2 tc=floor(fract(vUv*vec2(8.,32.))*16.);float o=1./128.,oy=1./512.;vec3 lw=vec3(.3,.55,.15);
    float hR=dot(texture2D(uAtlas,vUv+vec2(o*step(tc.x+1.,15.5),0.)).rgb,lw);
    float hL=dot(texture2D(uAtlas,vUv-vec2(o*step(.5,tc.x),0.)).rgb,lw);
    float hU=dot(texture2D(uAtlas,vUv+vec2(0.,oy*step(tc.y+1.,15.5))).rgb,lw);
    float hD=dot(texture2D(uAtlas,vUv-vec2(0.,oy*step(.5,tc.y))).rgb,lw);
    float fade=1./(1.+dist*.035);
    mat3 TBN=cotFrame(Ng,vWP,vUv);
    Nb=normalize(TBN*vec3(-(hR-hL)*uBump*fade,-(hU-hD)*uBump*fade,1.));
  }
  #endif
  float ndlg=max(dot(Ng,L),0.);
  float ndl=max(dot(Nb,L),0.);
  if(cls>.5&&cls<1.5){ndl=.65+.35*max(L.y,0.);ndlg=1.;}
  if(cls>1.5&&cls<2.5){ndl=.5+.5*ndl;ndlg=max(ndlg,.35);}
  vec2 sh=shadowTerm(vWP,Ng,ndlg);
  float skyApprox=smoothstep(.55,.98,vL.x);
  float vis=mix(skyApprox,sh.x,sh.y);
  vec3 sun=uSunCol*ndl*vis;
  float hemi=Nb.y*.5+.5;
  vec3 amb=mix(uCaveAmb,mix(uGndAmb,uSkyAmb,hemi),vL.x);
  float ao=vL.z;if(cls>.5&&cls<1.5)ao=1.;if(cls>2.5&&cls<3.5)ao=1.;
  ao=ao*ao;
  float tq=vL.y*vL.y;
  vec3 torch=uTorchCol*tq*2.4*uFlicker;
  float lk=1.-.85*uDay*smoothstep(.45,.95,vL.x);
  vec3 lampL=uLampCol*pow(vT,1.5)*1.6*lk*uLampK;
  vec3 light=(sun+amb)*ao+torch*(.6+.4*ao)+lampL*(.55+.45*ao);
  /* debaixo d'água: absorção por profundidade + cáusticas da luz do sol */
  float uw=uWaterY-vWP.y;
  if(uw>1.1&&vL.x>.15&&uRefl<.5){
    light*=exp(-uw*vec3(.17,.055,.028));
    float cs=caustic(vWP.xz*.17+vWP.y*.05,uTime*.55)*smoothstep(.0,.5,uw);
    light+=sun*pow(cs,1.4)*6.*exp(-uw*.15)*ao;
  }
  /* raio: luz pontual azulada com direção (sombreia as faces) */
  if(uBoltI>.01){vec3 bl=uBoltPos-vWP;float bd=length(bl);
    light+=vec3(.62,.76,1.)*uBoltI/(1.+bd*bd*.0012)*max(dot(Nb,bl/bd),0.)*(.3+.7*skyApprox)*(.4+.6*ao);}
  if(uFlI>.01){vec3 fl=uFlP-vWP;float fd=length(fl)+.001;vec3 ld=fl/fd;float cs=dot(-ld,uFlD);
    float cone=smoothstep(.905,.975,cs)*.9+smoothstep(.76,.92,cs)*.2+.12*exp(-pow((cs-.93)*80.,2.));
    light+=vec3(1.,.95,.86)*uFlI*cone*4.2/(1.+fd*fd*.04)*(.12+.88*max(dot(Nb,ld),0.))*(.6+.4*ao);}
  if(uFxI>.01){vec3 fl=uFxP-vWP;float fd=length(fl)+.001;light+=uFxC*uFxI/(1.+fd*fd*.12)*(.3+.7*max(dot(Nb,fl/fd),0.))*(.45+.55*ao);}
  vec3 col=alb*light;
  /* folhas translúcidas à contraluz */
  if(cls>1.5&&cls<2.5){float tr=pow(max(dot(-V,L),0.),3.);col+=alb*uSunCol*tr*.8*vis;}
  if(cls>.5&&cls<1.5){float tr=pow(max(dot(-V,L),0.),3.);col+=alb*uSunCol*tr*.9*vis;}
  /* molhado: poças, brilho e ondulações */
  if(uWet>.01&&cls<5.5&&(cls<.5||cls>3.5)){
    float pud=smoothstep(.45,.62,vnoise(vWP.xz*.45))*step(.75,Ng.y)*uWet;
    float wet=uWet*.5+pud*.5;
    col*=1.-.3*uWet;
    vec3 Rf=reflect(-V,normalize(mix(Nb,vec3(0.,1.,0.),pud)));Rf.y=abs(Rf.y);
    float F=.03+.97*pow(1.-max(dot(Ng,V),0.),5.);
    vec3 rc=toLin(skyG(Rf))*(.25+.75*uDay);
    if(uReflOn>.5&&uRefl<.5&&Ng.y>.75&&abs(vWP.y-uReflH)<.35){vec4 q=uReflMat*vec4(vWP.x,uReflH,vWP.z,1.);vec2 ruv=q.xy/q.w+Nb.xz*.02;float inb=smoothstep(0.,.04,min(min(ruv.x,1.-ruv.x),min(ruv.y,1.-ruv.y)));vec4 trf=texture2D(tRefl,clamp(ruv,.002,.998));rc=mix(rc,toLin(trf.rgb)*.85,inb*trf.a);}
    col=mix(col,rc,clamp(F*wet*1.6+pud*.35,0.,.85));
    col+=uSunCol*pow(max(dot(Rf,L),0.),90.)*pud*.7*vis;
  }
  /* gelo, vidro e neve */
  if(cls>4.5&&cls<5.5||cls>7.5&&cls<8.5){
    vec3 Rf=reflect(-V,Nb);Rf.y=abs(Rf.y);float F=.04+.96*pow(1.-max(dot(Ng,V),0.),4.);
    col=mix(col,toLin(skyG(Rf))*(.3+.7*uDay),F*.8);
    col+=uSunCol*pow(max(dot(Rf,L),0.),120.)*1.5*vis;
  }
  if(cls>8.5&&cls<9.5){
    float sp=hash31(floor(vWP*14.));
    float tw=step(.985,sp)*pow(max(dot(reflect(-V,Nb),L),0.),2.);
    col+=uSunCol*tw*2.2*vis;
  }
  /* emissivos */
  if(cls>5.5&&cls<6.5){col=alb*(2.8+.5*sin(uTime*1.5+vWP.x*2.+vWP.z*3.));}
  if(cls>6.5&&cls<7.5){float lm=dot(alb,vec3(.3,.55,.15));col=alb*(.4+step(.45,lm)*7.)+torch*.3;}
  if(cls>9.5&&cls<10.5){col=alb*(1.9+.8*sin(uTime*2.+vWP.x*3.+vWP.y*2.+vWP.z*3.));}
  if(cls>10.5&&cls<11.5){col=alb*(2.5+.4*sin(vWP.x*5.+vWP.z*3.));}
  if(cls>11.5&&cls<12.5){col=alb*(1.55*uLampK+.3);}
  if(cls>12.5&&cls<13.5){/* espelho: reflete o ambiente com brilho das luzes */vec3 Rf=reflect(-V,Ng);float g=.55+.45*vnoise(Rf.xz*3.+Rf.y*2.);vec3 env=(amb+lampL*.8+uSunCol*.15*skyApprox)*g;col=mix(alb*light*.35,env*vec3(.9,.95,1.)*1.3,.8);col+=uLampCol*pow(max(dot(Rf,normalize(vec3(.2,1.,.1))),0.),24.)*.6*uLampK;}
  if(cls>14.5&&cls<15.5){col=alb*1.7;}
  vec3 g=toGam(col);
  /* neblina atmosférica com dispersão do sol */
  float fdist=dist;if(uUnder>.5&&cameraPosition.y<uWaterY&&vWP.y>uWaterY+.05)fdist=dist*clamp((uWaterY-cameraPosition.y)/max(vWP.y-cameraPosition.y,.01),0.,1.)+3.;
  float f=smoothstep(uFogNear,uFogFar,fdist);
  float sc2=pow(max(dot(-V,L),0.),6.);
  vec3 fc=uFogCol+uSunCol*.07*sc2*f;
  g=mix(g,fc,f);
  gl_FragColor=vec4(outEnc(g),1.);
}`;
/* ---------- água ---------- */
GL.waveFn = `
uniform float uSea;
/* onda de oceano: perfil de crista afiada (trocoidal); retorna altura e gradiente */
vec3 sw(vec2 p,float t,vec2 d,float lam,float a,float gr){
  float k=6.28318/lam,w=sqrt(9.8*k)*.6;
  float ph=k*dot(d,p)-w*t;
  a*=1.+gr*.32*sin(dot(p,vec2(-d.y,d.x))*.043+t*.2);
  float e=1.15+1.9*uSea;
  float s=.5+.5*sin(ph);
  float sp=pow(max(s,.0001),e-1.);
  float mn=2./sqrt(3.14159*(e+.27))-1.;
  float h=a*(2.*sp*s-1.-mn);
  float dh=a*e*sp*cos(ph)*k;
  return vec3(h,dh*d.x,dh*d.y);
}
vec3 seaSwell(vec2 p,float t){
  float S=uSea;
  vec3 r=sw(p,t,vec2(.92,.39),19.,.09*(1.+9.*S),1.);
  r+=sw(p,t,vec2(-.34,.94),11.,.05*(1.+8.*S),1.);
  r+=sw(p,t,vec2(.62,-.78),6.5,.03*(1.+6.5*S),0.);
  return r;
}
vec3 seaChop(vec2 p,float t){
  float S=uSea;
  vec3 r=sw(p,t,vec2(-.95,-.31),3.7,.016*(1.+3.5*S),0.);
  r+=sw(p,t,vec2(.23,.97),2.1,.008*(1.+3.5*S),0.);
  r+=sw(p,t,vec2(.8,.6),1.25,.003*(1.+3.*S),0.);
  return r;
}
float seaMax(){return (.09*(1.+9.*uSea)+.05*(1.+8.*uSea)+.03*(1.+6.5*uSea))*1.08;}`;
GL.watV = `attribute vec4 aL;
varying vec3 vWP;varying vec4 vL;varying vec3 vN;varying float vH;varying float vSh;
uniform float uTime;uniform float uSeaY;varying float vInl;
${GL.waveFn}
void main(){
  vL=aL;vec4 wp=modelMatrix*vec4(position,1.);float inl=1.-smoothstep(.6,1.8,wp.y-uSeaY);vInl=inl;
  vec3 n=normal;float h=0.;
  vSh=0.;if(n.y>.5){float dep=aL.z*24.;h=seaSwell(wp.xz,uTime).x*(.3+.7*smoothstep(.5,5.,dep));
    float shore=1.-smoothstep(.0,5.5,dep),ph=dep*1.3+uTime*1.15+sin(wp.x*.09+wp.z*.06)*1.6+sin(wp.x*.023-wp.z*.031)*2.;
    float wv=pow(.5+.5*sin(ph),5.);h+=wv*shore*(.2+.3*uSea)*smoothstep(.0,.35,dep);vSh=wv*shore*inl;h*=(.04+.96*inl);wp.y+=h-.02;}
  vH=h;vWP=wp.xyz;vN=n;
  gl_Position=projectionMatrix*viewMatrix*wp;
}`;
GL.watF = `uniform vec3 uSunCol,uSkyAmb,uFogCol,uTop,uHor,uSunDir,uBoltPos;
uniform float uFogNear,uFogFar,uWet,uDay,uRain,uBoltI,uRefl,uReflOn;
uniform sampler2D tRefl;uniform mat4 uReflMat;uniform float uReflH;
varying vec3 vWP;varying vec4 vL;varying vec3 vN;varying float vH;varying float vSh;varying float vInl;
${GL.waveFn}
${GL.noise}
${GL.common}
vec3 skyG(vec3 d){float h=clamp(d.y,0.,1.);vec3 c=mix(uHor,uTop,pow(h,.45));float s=max(dot(d,uSunDir),0.);c+=uSunCol*pow(s,24.)*.05;return c;}
vec2 wv(vec2 p,vec2 d,float k,float a,float w,float t){return d*a*k*cos(k*dot(d,p)+w*t);}
vec2 dn(vec2 p){vec2 e=vec2(.35,0.);return vec2(vnoise(p+e.xy)-vnoise(p-e.xy),vnoise(p+e.yx)-vnoise(p-e.yx));}
vec2 ripple(vec2 p,float t){
  vec2 acc=vec2(0.);
  for(int k=0;k<2;k++){
    float sc=3.+float(k)*2.3;vec2 q=p*sc+float(k)*13.7;vec2 c=floor(q),f=fract(q)-.5;float h=hash21(c);
    float ph=fract(t*(.75+.2*float(k))+h);float r=ph*.55;float d=length(f);
    float ring=exp(-pow((d-r)*13.,2.))*(1.-ph)*step(.5,hash21(c+7.));
    acc+=f/max(d,.001)*ring*.7;
  }
  return acc;
}
void main(){
  if(uRefl>.5)discard;
  vec3 toCam=cameraPosition-vWP;float dist=length(toCam);vec3 V=toCam/dist;
  if(!gl_FrontFacing){
    vec2 gg=seaSwell(vWP.xz,uTime).yz+seaChop(vWP.xz,uTime).yz+(dn(vWP.xz*3.7+uTime*.3)*.08);
    vec3 dd=-V;float up=dd.y+(gg.x+gg.y)*.18;float win=smoothstep(.6,.74,up);
    vec3 skyU=toLin(skyG(normalize(vec3(dd.x*.55,1.,dd.z*.55))))*(.3+.7*uDay)*1.25;
    float glint=pow(max(dot(normalize(vec3(dd.x+gg.x*.4,dd.y,dd.z+gg.y*.4)),normalize(uSunDir)),0.),90.)*3.;
    vec3 deepC=toLin(uFogCol)*.9;vec3 cu=mix(deepC,skyU+uSunCol*glint,win);
    float ripl=vnoise(vWP.xz*2.2+uTime*.6)*vnoise(vWP.xz*4.1-uTime*.5);cu+=vec3(.6,.8,.8)*ripl*win*.25*uDay;
    vec3 gu=toGam(cu);float fu=smoothstep(uFogNear,uFogFar,dist);gu=mix(gu,uFogCol,fu*.85);
    gl_FragColor=vec4(outEnc(gu),mix(.94,.1,win));return;}
  vec3 L=normalize(uSunDir);
  float fade=1./(1.+dist*.03);
  vec2 g=vec2(0.);
  vec3 sv=seaSwell(vWP.xz,uTime);g+=sv.yz*(.08+.92*vInl);
  g+=seaChop(vWP.xz,uTime).yz*fade*(.25+.75*vInl);
  /* micro-relevo: normais de ruído em duas escalas, que correm em direções opostas */
  vec2 w1=vWP.xz*3.7+vec2(uTime*.33,uTime*.21),w2=vWP.xz*8.3-vec2(uTime*.27,-uTime*.41);
  g+=(dn(w1)*.9+dn(w2)*.55)*.075*fade*(1.+uSea*.6+uRain*.3);
  g+=ripple(vWP.xz,uTime)*uRain*fade;
  g+=(dn(vWP.xz*17.+uTime*vec2(.6,-.4))*.035+dn(vec2(vWP.x*.6+vWP.z*.2,vWP.z*2.4)+uTime*.5)*.02)*fade;
  vec3 N=normalize(vec3(-g.x,1.,-g.y));
  float cosT=max(dot(N,V),0.);
  float F=.02+.98*pow(1.-cosT,5.);
  vec3 Rf=reflect(-V,N);Rf.y=abs(Rf.y);
  vec3 skyR=toLin(skyG(Rf))*(.35+.65*uDay);
  vec3 refl=skyR;float spk=1.;
  if(uReflOn>.5){
    vec4 rc=uReflMat*vec4(vWP,1.);
    vec2 ruv=rc.xy/rc.w+N.xz*.12/(1.+dist*.035);
    float inb=smoothstep(0.,.05,min(min(ruv.x,1.-ruv.x),min(ruv.y,1.-ruv.y)));
    vec3 tr=toLin(texture2D(tRefl,clamp(ruv,.002,.998)).rgb);
    inb*=1.-smoothstep(.45,1.4,abs(vWP.y-uReflH)-vH);
    refl=mix(skyR,tr,inb*.96);spk=mix(1.,.25,inb);
  }
  float depth=vL.z*255.*24./255.;
  float dk=1.-exp(-depth*.2);
  vec3 shallow=toLin(vec3(.16,.62,.66)),deep=toLin(vec3(.02,.13,.32));
  vec3 body=mix(shallow,deep,dk);
  /* poça de chuva na rua: rasa, escura e espelhada */
  float pdl=(1.-vInl)*(1.-smoothstep(1.2,2.6,depth));body=mix(body,toLin(vec3(.045,.05,.055)),pdl);F=mix(F,clamp(F*1.5+.32,0.,1.),pdl);
  {float cz=vnoise(vWP.xz*1.6+vec2(uTime*.35,uTime*.2))+vnoise(vWP.xz*3.1-vec2(uTime*.28,-uTime*.33));float cs=pow(max(0.,1.-abs(cz-1.)),6.);body+=toLin(vec3(.6,.85,.7))*cs*(1.-dk)*.45*uDay*(1.-pdl);}
  body=mix(body,toLin(vec3(.07,.15,.15)),uSea*.6);
  float lum=.12+.88*uDay;
  float skyv=clamp(vL.x,0.,1.);
  body*=lum*(.55+.45*skyv);
  /* dispersão subsuperficial: cristas das ondas ficam turquesa contra o sol */
  float vK=vH/seaMax();
  float crest=smoothstep(.12,.75,vK);
  float sss=crest*pow(max(dot(V,-L),0.),2.5)*pow(max(1.-cosT,0.),1.)*clamp(L.y*2.,0.,1.);
  body+=toLin(vec3(.15,.75,.6))*uSunCol*sss*.5;
  vec3 Ls=L;
  float rl=max(dot(Rf,Ls),0.);
  vec3 sp=uSunCol*(pow(rl,700.)*14.+pow(rl,40.)*.25)*spk*skyv;
  /* brilhos do sol (glitter) em normais minúsculas */
  vec2 mg=vec2(vnoise(vWP.xz*16.+uTime*.9),vnoise(vWP.xz*16.-uTime*.7+9.))-.5;
  vec3 Ng2=normalize(N+vec3(mg.x,0.,mg.y)*.22*fade);
  float gl=pow(max(dot(reflect(-V,Ng2),Ls),0.),1400.);
  sp+=uSunCol*gl*5.*skyv;
  vec3 col=mix(body,refl,F)+sp;
  /* raio: clarão na superfície, reflexo e brilho no corpo da água */
  if(uBoltI>.01){vec3 bl=uBoltPos-vWP;float bd=length(bl);vec3 bL=bl/bd;
    col+=vec3(.55,.7,1.)*pow(max(dot(Rf,bL),0.),70.)*uBoltI*.45*skyv;
    col+=body*vec3(.6,.75,1.)*uBoltI*.12/(1.+bd*bd*.001);}
  /* espuma na beira e nas cristas (tempestade) */
  float fn=vnoise(vWP.xz*2.6+vec2(uTime*.25,-uTime*.2))*.6+vnoise(vWP.xz*6.-uTime*.3)*.4;
  float foam=(1.-smoothstep(.15,1.05,depth))*smoothstep(.28,.62,fn+(1.-depth)*.35);
  float stormK=smoothstep(.0,.5,uSea);
  float cap=smoothstep(.58,.86,vK+(fn-.5)*.3+length(g)*.35)*(.04+.96*stormK);
  foam=max(foam,cap*.9);
  foam=max(foam,stormK*smoothstep(.55,.95,fn+length(g)*.5)*.22);
  foam=max(foam,smoothstep(.3,.75,vSh)*(.55+.45*fn));
  {float sws=.35+.22*sin(uTime*1.15+vWP.x*.09+vWP.z*.06);foam=max(foam,(1.-smoothstep(sws-.1,sws+.15,depth))*smoothstep(.0,.08,depth)*(.5+.5*fn));}
  foam*=1.-pdl;
  col=mix(col,vec3(.92,.96,.98)*(.15+.85*uDay)*(.5+.5*skyv),foam*.9);
  float alpha=clamp(mix(.3,.97,dk)+F*.55+foam*.6,0.,1.);alpha=mix(alpha,.94,pdl);
  vec3 gm=toGam(col);
  float f=smoothstep(uFogNear,uFogFar,dist);
  gm=mix(gm,uFogCol,f);
  gl_FragColor=vec4(outEnc(gm),alpha);
}`;
/* ---------- céu ---------- */
GL.skyV = `varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
GL.skyF = `uniform vec3 uTop,uHor,uSunDir,uSunDisc,uUnderCol;
uniform float uMoonPh,uSunAmt,uStars,uCloudCov,uCloudDark,uClouds,uUnder,uFlash,uBoltI;uniform vec3 uBoltDir;
uniform vec2 uCamXZ,uCloudOff;
varying vec3 vDir;
${GL.noise}
${GL.common}
float fbm2(vec2 p){float s=0.,a=.5;for(int i=0;i<CLOUD_OCT;i++){s+=vnoise(p)*a;p=p*2.03+vec2(17.1,9.3);a*=.5;}return s;}
#ifdef VOLC
float cDen(vec3 q,float thr){
  float hf=clamp((q.y-900.)/750.,0.,1.);
  vec2 w=q.xz*.00105+vec2(uTime*.0011,uTime*.0005);
  float cov=fbm2(w);
  float det=vnoise(q.xz*.0062+vec2(q.y*.004,-q.y*.003)+uTime*.006)*.55+vnoise(q.xz*.016-q.y*.009-uTime*.009)*.3+vnoise(q.xz*.043+q.y*.021)*.15;
  float prof=smoothstep(0.,.09,hf)*(1.-smoothstep(.45+cov*.5,1.,hf));
  float sh=cov-thr-(1.-prof)*.32;
  return clamp((sh-(det-.5)*.24)*7.,0.,1.);
}
#endif

void main(){
  vec3 d=normalize(vDir);
  float mu=dot(d,uSunDir);
  float h=clamp(d.y,0.,1.);
  vec3 col=mix(uHor,uTop,pow(h,.45));
  col=mix(col,uHor,pow(1.-h,8.)*.45);
  col=mix(col,uHor*.8,clamp(-d.y*5.,0.,1.));
  float s=max(mu,0.);
  col+=uSunDisc*(pow(s,6.)*.2+pow(s,64.)*.5)*uSunAmt;
  col+=uSunDisc*smoothstep(.99955,.99985,mu)*uSunAmt*9.*step(-.02,d.y);
  float hf=smoothstep(-.02,.25,d.y);
  col+=vec3(.5,.62,1.)*pow(max(dot(d,uBoltDir),0.),10.)*uBoltI*.05;
  if(uStars>.01){
    vec3 sd=d*95.;vec3 id=floor(sd);float hs=hash31(id);
    float st=step(.972,hs)*smoothstep(.3,.0,length(fract(sd)-.5))*(.55+.45*sin(uTime*2.5+hs*60.))*(.8+hs*2.);
    sd=d*230.;id=floor(sd);float h2=hash31(id+7.);
    st+=step(.985,h2)*smoothstep(.32,.0,length(fract(sd)-.5))*.6;
    col+=vec3(.82,.87,1.)*st*uStars*hf;
    float band=dot(d,normalize(vec3(.35,.75,.55)));
    float mw=exp(-band*band*16.)*(.45+.55*vnoise(d.xz*7./(d.y+1.4)+d.y*5.));
    col+=vec3(.045,.055,.11)*mw*uStars*hf;
    vec3 md=-uSunDir;float mm=dot(d,md);
    vec3 t1=normalize(cross(md,vec3(0.,1.,.001)));vec3 t2=cross(md,t1);
    vec2 mp=vec2(dot(d,t1),dot(d,t2))/.021;float r2=dot(mp,mp);float mk=.5+.5*cos((uMoonPh-.5)*6.2832);
    if(r2<1.1&&mm>0.){float rr0=sqrt(r2),z=sqrt(max(0.,1.-r2));vec3 n=vec3(mp,z);
      float mar=smoothstep(.36,.62,vnoise(mp*1.3+vec2(3.1,1.7))*.6+vnoise(mp*2.7+7.)*.3+vnoise(mp*6.+2.)*.1);
      float cr=0.;for(int i=0;i<3;i++){vec2 q=mp*(3.5+float(i)*3.)+float(i)*13.;vec2 c=floor(q);vec2 f=fract(q)-.5;float h=hash21(c);vec2 o=vec2(hash21(c+1.7),hash21(c+4.3))-.5;float dd=length(f-o*.5);float rad=.12+h*.18;
        cr+=step(.8,h)*(smoothstep(rad,rad*.5,dd)*-.1+smoothstep(rad*1.2,rad,dd)*smoothstep(rad*.75,rad,dd)*.12);}
      float alb=.88-.56*mar+cr+vnoise(mp*11.)*.07+vnoise(mp*30.)*.04;float th=(uMoonPh-.5)*6.2832;vec3 Lm=normalize(vec3(sin(th),.1,cos(th)));
      float lit=smoothstep(-.05,.14,dot(n,Lm)),limb=.6+.4*pow(z,.4);
      vec3 mc=vec3(.93,.91,.86)*alb*limb*(lit*1.0+.025);
      col=mix(col,mc,smoothstep(1.,.95,rr0)*max(uStars,.18)*step(-.02,d.y));}
    col+=vec3(.55,.65,.95)*(pow(max(mm,0.),1100.)*.45+pow(max(mm,0.),70.)*.07)*uStars*mk*step(-.05,d.y);
  }
  if(uClouds>.5&&d.y>.015){
    float thr=mix(.64,.3,uCloudCov);
#ifdef VOLC
    /* nuvens volumétricas: marcha de raio dentro da camada de nuvens com luz do sol atravessando */
    float t0=900./d.y;
    if(t0<14000.){
      float t1=min(1650./d.y,t0+5200.),stp=(t1-t0)/float(VOLN);
      vec3 sun=normalize(uSunDir);
      float T=1.;vec3 acc=vec3(0.);
      float jit=.5+(hash21(floor(gl_FragCoord.xy))-.5)*.55;
      vec3 o=vec3(uCamXZ.x+uCloudOff.x*4.,0.,uCamXZ.y+uCloudOff.y*4.);
      float ph=.6+1.4*pow(max(mu,0.),5.)+.25*pow(max(-mu,0.),2.);
      vec3 sunL=uSunDisc*min(uSunAmt*1.7,1.25)*(1.-uCloudDark*.75);
      vec3 amb=mix(uHor,uTop,.6)*(1.-uCloudDark*.55)+vec3(.04);
      for(int i=0;i<VOLN;i++){
        float tt=t0+stp*(float(i)+jit);
        vec3 q=o+d*tt;
        float den=cDen(q,thr);
        if(den>.01){
          float ls=cDen(q+sun*110.,thr)+cDen(q+sun*300.,thr)*.7;
          float shd=exp(-ls*1.15);
          float hf=clamp((q.y-900.)/750.,0.,1.);
          float pw=1.-exp(-den*3.);
          vec3 c=sunL*shd*ph*pw*1.5+amb*(.62+.5*hf);c+=sunL*pow(max(mu,0.),9.)*(1.-den)*shd*.9;c*=.9+.25*hf;
          c+=vec3(uFlash)*.9+vec3(.55,.68,1.)*uBoltI*.08;
          float a=1.-exp(-den*stp*.006);
          acc+=T*a*c;T*=1.-a;
          if(T<.03)break;
        }
      }
      float fade=smoothstep(.06,.22,d.y);
      float cov=(1.-T)*fade;
      col=mix(col,acc/max(1.-T,.0001),cov);
    }
#else
    vec2 cp=d.xz/(d.y+.1)*150.+uCamXZ+uCloudOff;
    vec2 uv=cp*.0042;
    float f=fbm2(uv)+(vnoise(uv*9.)-.5)*.07;
    float dens=smoothstep(thr,thr+.15,f);
    if(dens>.003){
      vec2 sdir=normalize(uSunDir.xz+vec2(.0001))*.04;
      float fl=fbm2(uv+sdir);
      float light=clamp(.55-(fl-f)*3.6,0.,1.);
      float dl=clamp(dot(uHor,vec3(.33))*2.2,0.,1.);
      vec3 lit=uSunDisc*.6*min(uSunAmt*1.8,1.)+mix(uHor,uTop,.5)*.75+vec3(.12)*dl;
      vec3 shd=mix(uHor,uTop,.3)*.55;
      vec3 cc=mix(shd,lit,light);
      cc*=.82+.18*smoothstep(thr+.4,thr,f);
      cc+=uSunDisc*pow(max(mu,0.),10.)*(1.-smoothstep(.15,.9,dens))*.55*uSunAmt;
      cc*=1.-uCloudDark*.62;
      cc+=vec3(uFlash)*.9;
      cc+=vec3(.55,.68,1.)*uBoltI*.1*(.3+.7*pow(max(dot(d,uBoltDir),0.),2.));
      float fade=smoothstep(.015,.22,d.y);
      col=mix(col,cc,dens*fade*.96);
    }
#endif
  }
  col=mix(col,uUnderCol,uUnder*mix(.92,.28,smoothstep(.12,.6,d.y)));
  gl_FragColor=vec4(outEnc(col),0.);
}`;
/* ---------- partículas ambientes ---------- */
GL.ambV = `attribute float aS;attribute vec3 aC;varying vec3 vC;varying float vA;
uniform float uPx;
void main(){vC=aC;vA=aS;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aS*uPx/(-mv.z),1.,48.);}`;
GL.ambF = `varying vec3 vC;varying float vA;
void main(){vec2 q=gl_PointCoord-.5;float r=length(q);if(r>.5)discard;float a=smoothstep(.5,.0,r);gl_FragColor=vec4(vC*a,a);}`;
/* ---------- pós-processamento ---------- */
GL.fsV = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
GL.bright = `uniform sampler2D tSrc;uniform vec2 uTexel;uniform float uThr;varying vec2 vUv;
void main(){
  vec4 a=texture2D(tSrc,vUv+uTexel*vec2(-1.,-1.)),b=texture2D(tSrc,vUv+uTexel*vec2(1.,-1.)),c=texture2D(tSrc,vUv+uTexel*vec2(-1.,1.)),d=texture2D(tSrc,vUv+uTexel*vec2(1.,1.));
  vec3 s=(a.rgb+b.rgb+c.rgb+d.rgb)*.25;
  float br=max(s.r,max(s.g,s.b));
  float w=smoothstep(uThr,uThr+.9,br);
  gl_FragColor=vec4(min(s*w+s*.03,vec3(40.)),1.);
}`;
GL.down = `uniform sampler2D tSrc;uniform vec2 uTexel;varying vec2 vUv;
void main(){
  vec3 s=texture2D(tSrc,vUv+uTexel*vec2(-1.,-1.)).rgb+texture2D(tSrc,vUv+uTexel*vec2(1.,-1.)).rgb+texture2D(tSrc,vUv+uTexel*vec2(-1.,1.)).rgb+texture2D(tSrc,vUv+uTexel*vec2(1.,1.)).rgb;
  gl_FragColor=vec4(s*.25,1.);
}`;
GL.up = `uniform sampler2D tSrc;uniform vec2 uTexel;uniform float uW;varying vec2 vUv;
void main(){
  vec3 s=texture2D(tSrc,vUv).rgb*4.;
  s+=(texture2D(tSrc,vUv+uTexel*vec2(-1.,0.)).rgb+texture2D(tSrc,vUv+uTexel*vec2(1.,0.)).rgb+texture2D(tSrc,vUv+uTexel*vec2(0.,-1.)).rgb+texture2D(tSrc,vUv+uTexel*vec2(0.,1.)).rgb)*2.;
  s+=texture2D(tSrc,vUv+uTexel*vec2(-1.,-1.)).rgb+texture2D(tSrc,vUv+uTexel*vec2(1.,-1.)).rgb+texture2D(tSrc,vUv+uTexel*vec2(-1.,1.)).rgb+texture2D(tSrc,vUv+uTexel*vec2(1.,1.)).rgb;
  gl_FragColor=vec4(s/16.*uW,1.);
}`;
GL.comp = `uniform sampler2D tScene,tBloom;uniform float uBloom,uRay,uUnder,uSat;uniform vec2 uSunUV;uniform vec3 uSunCol,uTint;
varying vec2 vUv;
${GL.noise}
${GL.common}
void main(){
  vec2 uv=vUv;
  if(uUnder>.5){uv+=vec2(sin(uv.y*20.+uTime*1.7),cos(uv.x*16.+uTime*1.4))*.0035;}
  vec2 cab=(uv-.5)*.0016;
  vec4 sc=texture2D(tScene,uv);
  sc.r=texture2D(tScene,uv+cab).r;sc.b=texture2D(tScene,uv-cab).b;
  vec3 lin=toLin(sc.rgb);
  lin+=toLin(texture2D(tBloom,uv).rgb)*uBloom;
  #if RAYS>0
  if(uRay>.001){
    vec2 dir=(uSunUV-uv)*(.9/float(RAYS));vec2 p=uv+dir*hash21(gl_FragCoord.xy);float acc=0.,w=1.;
    for(int i=0;i<RAYS;i++){
      p+=dir;vec4 s=texture2D(tScene,p);
      float inb=step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);
      float lm=max(s.r,max(s.g,s.b));
      acc+=(1.-s.a)*smoothstep(1.1,3.,lm)*w*inb;w*=.95;
    }
    lin+=uSunCol*acc*uRay*.07;
  }
  #endif
  if(uUnder>.5){
    vec2 p=vUv;float sx=p.x+(1.-p.y)*(uSunUV.x-.5)*.35;
    float sh=vnoise(vec2(sx*9.+uTime*.12,uTime*.05))*.6+vnoise(vec2(sx*23.-uTime*.2,3.))*.4;sh=pow(smoothstep(.45,.95,sh),2.)*smoothstep(.0,1.,p.y);
    float sk=clamp(dot(uSunCol,vec3(.33)),0.,1.5);
    lin*=vec3(.5,.86,1.08);lin+=vec3(.2,.5,.55)*sh*.3*sk;lin*=mix(.7,1.1,p.y);
    vec2 pc=p*vec2(64.,36.)+vec2(uTime*.25,-uTime*.45);vec2 ci=floor(pc),cf=fract(pc)-.5;float hh=hash21(ci);
    lin+=vec3(.55,.75,.75)*smoothstep(.09,.0,length(cf-vec2(hh-.5,fract(hh*7.)-.5)*.6))*step(.85,hh)*.2*(.4+.6*sk);
  }
  lin*=uExposure*uTint;
  lin=acesF(lin);
  float l=dot(lin,vec3(.299,.587,.114));lin=mix(vec3(l),lin,uSat);
  vec3 g=toGam(lin);
  vec2 q=vUv-.5;g*=1.-dot(q,q)*.5;
  g+=(hash21(gl_FragCoord.xy+fract(uTime)*91.)-.5)/255.;
  gl_FragColor=vec4(g,1.);
}`;
GL.fxaa = `uniform sampler2D tSrc;uniform vec2 uRes;varying vec2 vUv;
void main(){
  vec2 px=1./uRes;
  vec3 rgbNW=texture2D(tSrc,vUv+vec2(-1.,-1.)*px).rgb,rgbNE=texture2D(tSrc,vUv+vec2(1.,-1.)*px).rgb,rgbSW=texture2D(tSrc,vUv+vec2(-1.,1.)*px).rgb,rgbSE=texture2D(tSrc,vUv+vec2(1.,1.)*px).rgb,rgbM=texture2D(tSrc,vUv).rgb;
  vec3 lm=vec3(.299,.587,.114);
  float lNW=dot(rgbNW,lm),lNE=dot(rgbNE,lm),lSW=dot(rgbSW,lm),lSE=dot(rgbSE,lm),lM=dot(rgbM,lm);
  float lMin=min(lM,min(min(lNW,lNE),min(lSW,lSE))),lMax=max(lM,max(max(lNW,lNE),max(lSW,lSE)));
  vec2 dir=vec2(-((lNW+lNE)-(lSW+lSE)),((lNW+lSW)-(lNE+lSE)));
  float dr=max((lNW+lNE+lSW+lSE)*.03125,1./128.);
  float rcp=1./(min(abs(dir.x),abs(dir.y))+dr);
  dir=min(vec2(8.),max(vec2(-8.),dir*rcp))*px;
  vec3 rA=.5*(texture2D(tSrc,vUv+dir*(1./3.-.5)).rgb+texture2D(tSrc,vUv+dir*(2./3.-.5)).rgb);
  vec3 rB=rA*.5+.25*(texture2D(tSrc,vUv+dir*-.5).rgb+texture2D(tSrc,vUv+dir*.5).rgb);
  float lB=dot(rB,lm);
  vec3 res=(lB<lMin||lB>lMax)?rA:rB;
  vec3 bl=(texture2D(tSrc,vUv+vec2(px.x,0.)).rgb+texture2D(tSrc,vUv-vec2(px.x,0.)).rgb+texture2D(tSrc,vUv+vec2(0.,px.y)).rgb+texture2D(tSrc,vUv-vec2(0.,px.y)).rgb)*.25;
  res=clamp(res+(res-bl)*.32,0.,1.);
  gl_FragColor=vec4(res,1.);
}`;
