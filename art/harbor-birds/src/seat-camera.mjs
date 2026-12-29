import * as T from 'three';

// Both lenses use a single rectilinear camera at the player's seat.
// Render and hit testing share its projection matrix, including on a head turn.
export function seatCamera(renderer,scene){
 const eye=new T.PerspectiveCamera(60,1,.022,22);
 const target=new T.WebGLRenderTarget(1,1,{samples:Math.min(4,renderer.capabilities.maxSamples),colorSpace:T.SRGBColorSpace});
 const flat=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 flat.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{frame:{value:target.texture}},depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D frame;
  varying vec2 v;
  void main(){
    vec2 p=v*2.-1.;
    vec3 c=texture2D(frame,v).rgb;
    c*=1.-smoothstep(.23,1.78,dot(p,p))*.27;
    gl_FragColor=vec4(c+vec3(.001,.001,.0025),1.);
    #include <colorspace_fragment>
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    gl_FragColor.rgb+=(grain-.5)*.012;
  }`
 })));
 function resize(width,height,scale){
   eye.aspect=width/height;
   renderer.setPixelRatio(scale);renderer.setSize(width,height,false);
   target.setSize(Math.ceil(width*scale),Math.ceil(height*scale));
 }
 function project(pos,yaw,down,wide){
   const halfWidth=Math.tan(T.MathUtils.degToRad(32+wide*13));
   // Cap vertical field of view when the display is narrow.
   eye.fov=2*T.MathUtils.radToDeg(Math.atan(Math.min(.72+wide*.22,halfWidth/eye.aspect)));
   eye.position.copy(pos);eye.rotation.set(-down,-yaw,0,'YXZ');
   eye.updateProjectionMatrix();eye.updateMatrixWorld(true);
 }
 function render(){
   renderer.setRenderTarget(target);renderer.render(scene,eye);
   renderer.setRenderTarget(null);renderer.render(flat,ortho);
 }
 function ray(x,y){
   const hit=new T.Raycaster();
   hit.setFromCamera({x,y},eye);return hit;
 }
 return {resize,project,render,ray};
}
