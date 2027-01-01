using System.Collections.Generic;
using UnityEngine;
using static UnityEngine.Mathf;
using static Covenant.Art;

namespace Covenant
{
    public sealed class SeaView
    {
        readonly Art art;
        readonly Transform passage,dawn,reef,water,breakers;
        readonly Material dawnTint;
        readonly Dictionary<string,Land> land=new Dictionary<string,Land>();
        readonly Rect full=new Rect(0,0,1,1);

        public SeaView(Art art)
        {
            this.art=art;
            passage=art.Plate(null,"passage",full,-100);
            passage.GetComponent<Renderer>().sharedMaterial.color=new Color(.65f,.71f,.8f);
            dawn=art.Plate(null,"aftermath",full,-90);
            dawnTint=dawn.GetComponent<Renderer>().sharedMaterial;
            reef=art.Plate(null,"reef",full,-80);
            var crop=new Rect(.006f,.054f,.987f,.279f);
            water=art.Plate(null,"sea",crop,-5);
            breakers=art.Plate(null,"sea",crop,-65);
        }

        public void Draw(Match g,CameraRig rig)
        {
            float t=g.Tick;
            float height=Max(rig.Height,rig.Width*9/16)*1.04f;
            passage.localScale=dawn.localScale=new Vector3(height*16/9,height,1);
            passage.position=dawn.position=rig.Center+rig.Lens.transform.forward*8;
            passage.rotation=dawn.rotation=rig.Lens.transform.rotation;
            float change=(float)Crossing.Ease(1560,1820,t);
            dawnTint.color=new Color(.88f,.91f,.98f,change);
            reef.position=Point(720,585+change*260,3)+rig.Center*.32f;
            reef.localScale=new Vector3(19,5.85f,1);
            water.position=Point(720+Sin(t*.013f)*45,826-change*63+6*Sin(t*.045f),.36f);
            water.localScale=new Vector3(25,3.6f,1);
            water.GetComponent<Renderer>().sharedMaterial.color=new Color(.7f,.81f,.85f,.94f);
            breakers.gameObject.SetActive(t>=1260 && t<=1920);
            breakers.position=Point(720,995-373*Sin(PI*Clamp01((t-1260)/660))+12*Sin(t*.08f),1);
            breakers.localScale=new Vector3(-23,3.45f,1);
            breakers.GetComponent<Renderer>().sharedMaterial.color=new Color(.86f,.96f,1f,1-(float)Crossing.Ease(1730,1840,t));
            foreach (var pair in land) pair.Value.Active=false;
            foreach (var p in g.Arena.Platforms)
            {
                if (p.Tablet) continue;
                string key=p.Key=="shelf" && t>=1560 ? "high" : p.Key;
                if (!land.TryGetValue(key,out var part)) land[key]=part=new Land(art,key);
                part.Active=true; part.Draw(p,t);
            }
            foreach (var pair in land) pair.Value.Sync();
        }

        sealed class Land
        {
            public bool Active;
            readonly Transform pivot;
            readonly Material lip;
            readonly Transform foundation;
            readonly bool shelf;
            public Land(Art art,string key)
            {
                pivot=art.Node(key);
                shelf=key=="shelf" || key=="high";
                int index=System.Array.IndexOf(new[]{"pinnacle","channel","remnant","high"},key);
                string map="terrain";
                Rect rect;
                float height;
                if (index>=0)
                {
                    map="formations"; rect=new Rect((16+288*index)/1152f,8/256f,256/1152f,248/256f);
                    height=new[]{2.36f,1.48f,1.94f,.68f}[index];
                }
                else if (key=="floor")
                {
                    map="bluff"; rect=new Rect(54/1536f,193/1024f,1424/1536f,707/1024f); height=2.24f;
                }
                else if (shelf)
                {
                    map="shelves"; rect=new Rect(32/1440f,8/108f,416/1440f,98/108f); height=.49f;
                }
                else if (key=="ramp")
                { rect=new Rect(263/1536f,90/1024f,1076/1536f,280/1024f); height=.69f; }
                else { rect=new Rect(29/1536f,441/1024f,1476/1536f,274/1024f); height=1.14f; }
                // Relief mesh spanning the actual collision edge. Recess the lower strata.
                var face=art.Plate(pivot,map,rect,-10);
                const int cols=24,rows=6;
                var mesh=art.Own(new Mesh());
                var vertices=new Vector3[(cols+1)*(rows+1)];
                var uv=new Vector2[vertices.Length];
                var triangles=new List<int>();
                for (int j=0;j<=rows;j++)
                for (int i=0;i<=cols;i++)
                {
                    float u=(float)i/cols,v=(float)j/rows;
                    int n=i+(cols+1)*j;
                    vertices[n]=new Vector3(u,-height*v,-.28f+v*(.3f+.15f*Sin(i*13+j)));
                    uv[n]=new Vector2(u,1-v);
                    if (i>0 && j>0) triangles.AddRange(new[]{n-cols-2,n-cols-1,n,n,n-1,n-cols-2});
                }
                mesh.vertices=vertices; mesh.uv=uv; mesh.triangles=triangles.ToArray(); mesh.RecalculateNormals();
                face.GetComponent<MeshFilter>().sharedMesh=mesh;
                if (key=="bank" || key=="ramp")
                {
                    bool ramp=key=="ramp";
                    foundation=art.Plate(null,"shoal",ramp ? new Rect(.655f,.09375f,.21625f,.90625f)
                        : new Rect(.06125f,.484375f,.59375f,.515625f),-20);
                    foundation.localScale=new Vector3(ramp ? 1.73f : 4.75f,ramp ? 2.32f : 1.32f,1);
                    foundation.position=ramp ? Point(738.5,654,.1f) : Point(414.5,704,.1f);
                }
                var stone=art.Paint(shelf ? new Color(.56f,.77f,.86f):new Color(.96f,.84f,.69f),
                    true,Resources.Load<Texture2D>(shelf ? "shelves":"terrain"));
                stone.mainTextureScale=shelf ? new Vector2(.255f,.095f) : new Vector2(.83f,.039f);
                stone.mainTextureOffset=shelf ? new Vector2(.038f,.75f) : new Vector2(.075f,.51f);
                var cap=art.Shape(PrimitiveType.Cube,pivot,stone,new Vector3(1,.038f,.57f));
                cap.localPosition=new Vector3(.5f,-.021f,0);
                lip=art.Paint(Gold);
                var strip=art.Shape(PrimitiveType.Cube,pivot,lip,new Vector3(1,.016f,.022f));
                strip.localPosition=new Vector3(.5f,-.016f,-.29f);
            }
            public void Sync()
            {
                if (pivot.gameObject.activeSelf!=Active) pivot.gameObject.SetActive(Active);
                if (foundation && !Active) foundation.gameObject.SetActive(false);
            }
            public void Draw(Surface p,float tick)
            {
                if (foundation) foundation.gameObject.SetActive(tick<Crossing.Split);
                pivot.position=Point(p.X,p.Y);
                pivot.rotation=Quaternion.Euler(0,0,-Atan2((float)p.Rise,(float)p.Width)*Rad2Deg);
                pivot.localScale=new Vector3((float)System.Math.Sqrt(p.Width*p.Width+p.Rise*p.Rise)*.01f,1,1);
                lip.color=shelf ? Cyan : tick>=1260 && tick<1620 && p.Key!="floor"
                    ? Color.Lerp(Gold,Coral,.5f+.5f*Sin(tick*.15f)) : Gold;
            }
        }
    }
}
