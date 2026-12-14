#include <algorithm>
#include <cstdio>
#include <vector>
#include <string>
#include <cmath>
#include <cstdlib>
#include <cstdint>
#include <cstring>
#include <thread>
#include <atomic>
#include <chrono>
#include <random>
#include <array>
using namespace std;
using V=float __attribute__((ext_vector_type(3)));
using Q=float __attribute__((ext_vector_type(4)));
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
float len(V a){return sqrtf(dot(a,a));}
V norm(V a){return a*(1.f/max(.000001f,len(a)));}
V cross(V a,V b){return a.yzx*b.zxy-a.zxy*b.yzx;}
float sat(float v){return min(1.f,max(0.f,v));}
float smooth(float v){v=sat(v);return v*v*(3-2*v);}
float sq(float x){return x*x;}
constexpr float PI=3.14159265359f;
float frac(float x){return x-floorf(x);}
uint32_t hash32(uint32_t x){x^=x>>16; x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;return x;}
float rnd(int x,int y=0,int z=0){return (hash32(x*31455u+y*881281u+z*193177u)>>8)*5.960464478e-8f;}
float noise(float x,float y,int s=0){
 int i=floorf(x),j=floorf(y);float a=smooth(x-i),b=smooth(y-j);
 return ((1-a)*rnd(i,j,s)+a*rnd(i+1,j,s))*(1-b)+b*((1-a)*rnd(i,j+1,s)+a*rnd(i+1,j+1,s));
}
double now(){return chrono::duration<double>(chrono::steady_clock::now().time_since_epoch()).count();}
template<class F> void parallel(int n, F fn, int workers=8){
 atomic<int> id=0; vector<thread> ts;
 for(int k=0;k<workers;k++)ts.emplace_back([&](){while(1){int i=id++;if(i>=n)break;fn(i);}});
 for(auto &t:ts)t.join();
}
enum{WALL,FLOOR,CEIL,SOFFIT,PAINT};

constexpr int TX=2048;
struct Texture{
 vector<float> mip[10];
 float get(float u,float v,int level) const{
 int size=TX>>level,m=size-1;
 float x=u*size,y=v*size;
 int i=int(floorf(x)),j=int(floorf(y));
 x-=i;y-=j;int a=i&m,b=(i+1)&m,c=(j&m)*size,d=((j+1)&m)*size;
 const float*p=mip[level].data();
 return ((1-x)*p[a+c]+x*p[b+c])*(1-y)+((1-x)*p[a+d]+x*p[b+d])*y;
 }
 // Interpolate across mip boundaries with aligned texel centres.
 float get(float u,float v,float level) const{
 int l=(int)level;
 float f=level-l,shift=float((1<<l)-1)*(.5f/TX);
 float a=get(u-shift,v-shift,l);
 if(f<.001f||l>=9)return a;
 float off=shift*2.f+.5f/TX;
 return a+f*(get(u-off,v-off,l+1)-a);
 }
 void build(){
 for(int l=1;l<10;l++){int n=TX>>l;mip[l].resize(n*n);float *p=mip[l-1].data();
 for(int j=0;j<n;j++)for(int i=0;i<n;i++){int o=4*n*j+2*i;mip[l][j*n+i]=.25f*(p[o]+p[o+1]+p[o+2*n]+p[o+2*n+1]);}}
 }
}tex[10];
float tn(float x,float y,int n,int seed=0){
 x*=n;y*=n;int i=floorf(x),j=floorf(y);float a=smooth(x-i),b=smooth(y-j);
 int i1=(i+1)%n,j1=(j+1)%n;
 return (1-b)*((1-a)*rnd(i,j,seed)+a*rnd(i1,j,seed))+b*((1-a)*rnd(i,j1,seed)+a*rnd(i1,j1,seed))-.5f;
}
float line(float u,float a,float b){return 1-smooth((fabsf(u)-a)/b);}
float blurline(float x,float a,float pixel){
 float p=max(pixel,.00001f);return sat(.5f+(a-fabsf(x))/p)*sat(2*a/p);
}
float edgewear(float x,float y,float a){
 return smooth((x-y)*a);
}
void initTex(){
 for(auto &t:tex)t.mip[0].resize(TX*TX);
 parallel(TX,[&](int j){for(int i=0;i<TX;i++){
 int id=j*TX+i;float x=float(i)/TX,y=float(j)/TX;
 float a=tn(x,y,5),b=tn(x,y,14,2),c=tn(x,y,48,3),d=tn(x,y,121,4),e=tn(x,y,390,5),f=tn(x,y,890,7),g=rnd(i,j,7)-.5f;
 float wet=smooth((a+.5f*b+.24f*c+.09f*d-.30f)*5);
 float track=tn(frac(x+0.001f*c),y*.035f,47,679)*.097f;
 float scuff=smooth((tn(x,y,9,99)+.35f*c+.1f*d+.07f*e-.42f)*12);
 float patch=1.04f+.23f*a+.25f*b+.18f*c+.19f*d+.26f*e+.45f*f+.63f*g-.23f*wet-.31f*scuff+track;
 float thread=rnd(i,j/3,88)-.5f;
 tex[FLOOR].mip[0][id]=max(.13f,patch+.37f*thread+.08f*cosf((i+.15f*sin(j*.45f))*2.2f));
 // Paired fronds and worn gilt threads in the print, with vertical backing seams.
 float u=x*32+.014f*c+.005f*d+.005f*e,v=y*28+.018f*c+.02f*d+.011f*e;
 float w=fabsf(frac(u)-.5f)*2;
 float q=frac(v-.449f*w-.025f*sin(w*PI))-.5f;
 float twig=line(q,.025f,.016f)*smooth((1-w)*7);
 float leaf=line(q-.085f,.058f,.02f)*(.75f+.25f*cosf(PI*15*(w+q*.5f)));
 float motif=twig+leaf+.63f*line(q+.106f,.021f,.02f)+.37f*line(q-.225f,.022f,.036f);
 float stripe=.74f*line(w,.027,.02)+.52f*line(w-1,.035,.02);
 float seam=frac(x*8+.0025f*c+.00065f*d+.00036f*e);
 float roll=rnd(int(x*8),5,888)-.5f;
 float longgrain=tn(x,y*.042f,420,411);
 float mottled=.084f*a+.066f*b+.062f*c+.062f*d+.096f*e+.11f*f+.189f*g-.09f*wet+.066f*longgrain;
 float flake=smooth((e+.5f*f+.4f*g-.32f)*6.f);
 float stain=smooth((tn(x,y,9,47)+.38f*c+.12f*d+.06f*e-.47f)*11.f);
 tex[WALL].mip[0][id]=1.034f+mottled-(.179f*motif+.113f*stripe)*(1-.68f*flake)-.35f*line(seam,.0016f,.004f)+.139f*line(1-seam,.002f,.0038f)+.089f*roll-.113f*stain;
 float crater=smooth((f+g*.6f-.30f)*7);
 float water=smooth((a+.42f*b+.17f*c+.064f*d-.475f)*16);
 float res=1.02f+.054f*b+.082f*c+.075f*d+.11f*e+.11f*g-.50f*crater-.18f*water-.23f*line(water-.53,.06,.24);
 float dx=min(frac(x*4),1-frac(x*4))*1.2f,dy=min(frac(y*8),1-frac(y*8))*.6f,dist=min(dx,dy);
 res*=1.f-.78f*line(dist-.013f,.0035f,.0035f)-.15f*line(dist-.022f,.001,.005f);
 if(dist<.0106f)res=1.01f+.09f*g+.12f*c;
 tex[CEIL].mip[0][id]=res;
 tex[3].mip[0][id]=1+.18f*a+.12f*b+.08f*c+.054f*d+.03f*e-.21f*wet;
 // Bleed marks left by a slow leak. Two mineral tide lines, separate fine stains.
 float m=tn(x,y,6,323)+.35f*tn(x,y,14,81)+.145f*c+.086f*d+.056f*e+.023f*f+.012f*g;
 tex[4].mip[0][id]=sat(.51f*smooth((m-.35f)*12)+.44f*line(m-.375f,.003f,.035f)+.21f*line(m-.30f,.001f,.014f)+.48f*stain);
 float gra=tn(x,y*.029f,104,448);
 float leach=(tn(x,y*.12f,19,443)+.46f*gra+.19f*d+.14f*e+.17f*g);
 tex[5].mip[0][id]=smooth((leach-.13f)*4.5f);
 float loops=frac(x*264+e*.29f+.83f*c+.45f*d+f*.42f+g*.26f);
 float fibers=tn(x,y,644,773)+.69f*f+.56f*g+.09f*sin(loops*PI*2);
 tex[6].mip[0][id]=clamp(.992f+.95f*fibers+.23f*e+.075f*c+.21f*(loops-.5f),.2f,1.8f);
 tex[7].mip[0][id]=.35f*a+.34f*b+.30f*c+.24f*d+.28f*e+.39f*f+.72f*g;
 tex[8].mip[0][id]=1.f+.17f*c+.07f*d+.23f*e+.184f*f+.28f*g+.125f*sinf(i*PI*.5f)*cosf(j*PI*.5f);
 tex[9].mip[0][id]=0;
 }});
 // Worn marks, seams, impact lines and chipped backing. Kept in wall coordinates.
 auto &imp=tex[9].mip[0];
 mt19937 gen(83472);auto r=[&](){return float(gen()/4294967296.);};
 auto rub=[&](float x,float y,float w,float h,float a){
 for(int i=int(x-w);i<=int(x+w);i++)for(int j=int(y-h);j<=int(y+h);j++){
 float t=1-sq((i-x)/w)-sq((j-y)/h);if(t<=0)continue;
 float &q=imp[(i&2047)+(j&2047)*TX];q=max(q,a*t*(.46f+.72f*r()));}};
 for(int k=0;k<117;k++){
 float x=r()*TX,y=TX*powf(r(),2.9f),v=r()-.5f;
 int ns=2+int(14*r());
 for(int s=0;s<ns;s++){
 float u=x+r()*26,w=y+r()*12,e=.05f+.79f*r()*r();
 int n=2+int(r()*r()*68);
 for(int j=0;j<n;j++){u+=1;w+=v+.86f*(r()-.5f);rub(u,w,.68f+r()*2,.75f+1.37f*r(),e);}
 }}
 for(auto &t:tex)t.build();
}
int main(){
 initTex();
 for(int k=0;k<5;k++){
   string file=string("/tmp/throughway-map")+to_string(k)+".ppm";
   FILE *fd=fopen(file.c_str(),"wb");
   fprintf(fd,"P6\n%d %d\n255\n",TX,TX);
   for(int j=0;j<TX;j++)for(int i=0;i<TX;i++){
     float u=i/2048.f,v=j/2048.f;
     float a=tex[3].get(u,v,0),water=tex[4].get(u,v,0),b=tex[7].get(u,v,0),f=tex[5].get(u,v,0);
     float n=rnd(i,j,k)-.5f,x=i/2048.f*4.8f,y=j/2048.f*4.8f;
     V color;
     if(!k){
       float edge=tex[9].get(u,v,0);
       float print=tex[0].get(u,v,0);
       float paper=1.135f+(print-1.10f)*1.51f;
       color=V{.978,.896,.533}*paper*(.99f-.11f*f+.09f*b-.88f*edge);
       color*=1-V{.23,.33,.41}*water;
       color+=V{.28,.217,.138}*edge;
     }else if(k==1){
       float pile=tex[6].get(u*3,v*3,0);
       float p=tex[1].get(u,v,0);
       // Short rows of tufting, wheel tracks and matted patches.
       float felt=tn(u,v,10,384)+.61f*tn(u,v,29,116)+.37f*tn(u,v,101,175)+.24f*n;
       float nap=.93f+.13f*smooth((felt+.19f)*1.91f);
       float grain=.53f+.39f*tn(frac(u+felt*.002f),v,319,11)+.24f*n;
       float ribs=cosf((x+.005f*felt)*PI*144)*.072f*grain;
       float q=(.952f+(p-1)*1.06f)*(1+.47f*(pile-1)+.14f*b+ribs)*nap;
       color=V{.745,.634,.407}*q*(1-V{.2,.25,.31}*water);
     }else if(k==2){
       float t=tex[2].get(u,v,0);
       color=V{.89,.865,.783}*t*(1-V{.16,.22,.33}*water);
     }else if(k==4){
       // A tiling sheet of aged plaster. Edge noise is integrated at several
       // scales so a tide line breaks down into salts and smaller flecks.
       float a0=tn(u,v,6,355),a1=tn(u,v,15,212),a2=tn(u,v,40,989);
       float a3=tn(u,v,128,245),a4=tn(u,v,304,145),a5=tn(u,v,720,45);
       float fade=a0+.42f*a1+.19f*a2+.093f*a3+.051f*a4+.032f*a5+.009f*n;
       float broken=smooth((a4+.43f*a5+.43f*n-.176f)*5);
       float ring=line(fade-.318f,.006f,.029f)*(.41f+.52f*broken)+line(fade-.213f,.001f,.011f)*.38f;
       float damp=smooth((fade-.21f)*5.2f);
       float mold=smooth((fade-.44f)*10)*(.39f+.85f*broken);
       float drop=tn(u,v*.043f,175,632)+.33f*tn(u,v*.036f,33,615);
       float run=smooth((fade+.23f*drop-.04f)*4.3f)*smooth((drop-.173f)*4.4f);
       float channel=sat(.49f*damp+.34f*ring+.4f*mold+.3f*run);
       float felt=tn(u,v,4,974)+.68f*tn(u,v,12,326)+.32f*tn(u,v,38,523)+.17f*a3+.137f*a4+.141f*n;
       float nap=.49f+.44f*felt+.25f*tn(u,v,256,553);
       float m=tex[9].get(u,v,0);
       color=V{channel,nap,sat(.5f+.31f*a3+.35f*a4+.32f*a5+.4f*n-.44f*m)}*1.235f;
     }else{
       color=V{.56f+.38f*b,.51f+.38f*b,.37f+.38f*b}*a*(1-V{.6,.68,.77}*water);
       color*=1.f-.21f*f;
     }
     for(int c=0;c<3;c++)fputc((int)clamp(color[c]*(k==0?192.f:204.f),0.f,255.f),fd);
   }
   fclose(fd);
 }
}
