// Run via node art/lot-ambient.mjs. The bakery stays outside the player.
// Compute hemispherical visibility against the real, double-sided triangles.
// Distances here, including the offset near a seam, are in metres.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <vector>
using namespace std;

using V=array<float,3>;
using Vertex=array<float,12>;
V operator+(V a,V b){ return {a[0]+b[0],a[1]+b[1],a[2]+b[2]}; }
V operator-(V a,V b){ return {a[0]-b[0],a[1]-b[1],a[2]-b[2]}; }
V operator*(V a,float k){ return {a[0]*k,a[1]*k,a[2]*k}; }
float dot(V a,V b){ return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]; }
V cross(V a,V b){
  return {a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]};
}
V unit(V a){return a*(1.f/sqrtf(max(1.e-19f,dot(a,a))));}
V xyz(const Vertex &q){return {q[0],q[1],q[2]};}

struct Face{V p,u,v,n,mid;};
struct Box{
  V lo={1.e5f,1.e5f,1.e5f},hi={-1.e5f,-1.e5f,-1.e5f};
  int a=0,b=0,child=-1,split=0;
};
struct Tree{
  vector<Face> faces;
  vector<Box> boxes;
  int build(int begin,int end){
    int i=(int)boxes.size();
    Box range;
    range.a=begin;range.b=end;
    for(int k=begin;k<end;k++){
      auto& f=faces[k];
      for(const auto& v:{f.p,f.p+f.u,f.p+f.v})for(int j=0;j<3;j++){
        range.lo[j]=min(v[j]-.000001f,range.lo[j]);
        range.hi[j]=max(v[j]+.000001f,range.hi[j]);
      }
    }
    boxes.push_back(range);
    if(end-begin>5){
      V d=range.hi-range.lo;
      int r=d[0]>d[1]?0:1;
      if(d[r]<d[2])r=2;
      int mid=(begin+end)/2;
      nth_element(faces.begin()+begin,faces.begin()+mid,faces.begin()+end,
        [=](const Face&a,const Face&b){return a.mid[r]<b.mid[r];});
      build(begin,mid); // depth first, near child is i+1
      int right=build(mid,end);
      boxes[i].child=right;
      boxes[i].split=r;
    }
    return i;
  }
  float query(int i,V p,V d,V inv,float high)const{
    const auto& box=boxes[i];
    float low=.000075f,far=high;
    for(int j=0;j<3;j++){
      float a=(box.lo[j]-p[j])*inv[j],b=(box.hi[j]-p[j])*inv[j];
      low=max(low,min(a,b));
      far=min(far,max(a,b));
    }
    if(far<low)return high;
    if(box.child>=0){
      int a=i+1,b=box.child;
      if(d[box.split]<0)swap(a,b);
      high=query(a,p,d,inv,high);
      return query(b,p,d,inv,high);
    }
    for(int k=box.a;k<box.b;k++){
      const Face& f=faces[k];
      float h=dot(f.n,d);
      if(fabsf(h)<1.e-12f)continue;
      float t=dot(f.n,f.p-p)/h;
      if(t<.000075f||t>=high)continue;
      V x=p+d*t-f.p;
      V q=cross(f.n,x);
      float u=dot(f.v,q),v=-dot(f.u,q);
      if(u>=0&&v>=0&&u+v<=dot(f.n,f.n))high=t;
    }
    return high;
  }
};

float evaluate(const Tree& tree,V p,V n,V centre,const vector<V>& samples){
  float cover=0;
  V tx=unit(cross(n,fabsf(n[2])>.83f?V{0,1,0}:V{0,0,1}));
  V ty=cross(n,tx);
  // Move a small distance away from a vertex shared by several panels.
  // Large triangles need a little interior weight. Otherwise a single
  // occluded screw at a corner can darken an entire desktop.
  V start=p+n*.00023f;
  V delta=centre-p;
  float reach=sqrtf(dot(delta,delta));
  int k=0;
  for(auto q:samples){
    V ray=tx*q[0]+ty*q[1]+n*q[2];
    V inv;
    for(int j=0;j<3;j++)inv[j]=1.f/(fabsf(ray[j])<1.e-12f?1.e-12f:ray[j]);
    float inset=(k++&1)?.046f:.29f;
    V pos=start+delta*inset;
    float t=tree.query(0,pos,ray,inv,.42f);
    if(t<.42f){
      float z=1-t/.42f;
      cover+=z*z/(1+3.16f*t);
    }
  }
  return min(1.f,(cover/samples.size())*(1-.37f*min(1.f,reach/.3f)));
}

int main(int argc,char **argv){
  int sampleCount=argc>1?atoi(argv[1]):192;
  if(sampleCount<1)return 2;
  vector<V> samples;
  for(int j=0;j<sampleCount;j++){
    float s=(j+.5f)/sampleCount,r=sqrtf(s);
    double a=2.39996322972865332*j;
    samples.push_back({float(r*cos(a)),float(r*sin(a)),sqrtf(1-s)});
  }
  uint32_t nv,nt;
  int records=argc>2?atoi(argv[2]):0;
  for(int index=0;index<records;index++){
    if(fread(&nv,4,1,stdin)!=1)return 2;
    if(fread(&nt,4,1,stdin)!=1||nv>65535||nt>150000)return 2;
    vector<Vertex> verts(nv);
    vector<array<uint16_t,3>> ids(nt);
    if(fread(verts.data(),sizeof(Vertex),nv,stdin)!=nv)return 3;
    if(fread(ids.data(),sizeof(ids[0]),nt,stdin)!=nt)return 4;
    Tree tree;
    vector<V> centre(nv,{0,0,0});
    vector<int> counts(nv,0);
    for(auto at:ids){
      const auto &v=verts[at[0]];
      V p=xyz(v),u=xyz(verts[at[1]])-p,w=xyz(verts[at[2]])-p;
      V mid=p+(u+w)*(1.f/3);
      for(int q:at){centre[q]=centre[q]+mid;counts[q]++;}
      V n=cross(u,w);
      // A printed transfer, cloth label or painted luminous filament
      // does not form an extra solid slab above the backing.
      if(v[9]==16||v[9]==17||dot(n,n)<1.e-20f)continue;
      tree.faces.push_back({p,u,w,n,mid});
    }
    tree.build(0,int(tree.faces.size()));
    for(size_t i=0;i<verts.size();i++){
      const auto& v=verts[i];
      V p=xyz(v),n=unit({v[3],v[4],v[5]});
      V centreHere=counts[i]?centre[i]*(1.f/counts[i]):p;
      float amount=v[9]==17?0.f:evaluate(tree,p,n,centreHere,samples);
      if(!isfinite(amount))return 5;
      putchar(int(roundf(63*amount)));
    }
    fflush(stdout);
  }
}
