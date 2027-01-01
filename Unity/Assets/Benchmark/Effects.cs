using System.Collections.Generic;
using UnityEngine;
using static UnityEngine.Mathf;
using static Covenant.Art;

namespace Covenant
{
    public sealed class SoundBank
    {
        readonly AudioSource source;
        readonly Dictionary<string,AudioClip> clips=new Dictionary<string,AudioClip>();
        public SoundBank(GameObject host)
        {
            source=host.AddComponent<AudioSource>();
            foreach (var clip in Resources.LoadAll<AudioClip>("")) clips[clip.name]=clip;
        }
        public void Play(Cue c)
        {
            if (clips.TryGetValue(c.Sound,out var clip)) source.PlayOneShot(clip,.48f);
        }
    }

    public sealed class Effects
    {
        readonly Art art;
        readonly List<(Transform ring,int start,float size)> pulses=new List<(Transform,int,float)>();
        readonly List<Transform> rings=new List<Transform>();
        readonly Dictionary<Move,List<Transform>> pool=new Dictionary<Move,List<Transform>>();
        readonly int[] counts=new int[9];
        readonly Material cyan,gold,blue,fire,stone;
        readonly Match match;
        public Effects(Art art,Match match)
        {
            this.art=art; this.match=match;
            gold=art.Paint(Gold*1.3f);
            cyan=art.Paint(Cyan*1.35f);
            blue=art.Paint(new Color(.03f,.49f,.71f),true);
            fire=art.Paint(new Color(1,.27f,.06f));
            stone=art.Paint(new Color(.46f,.54f,.63f),true);
        }
        public void Impact(Cue c)
        {
            if (c.Radius<=0) return;
            Transform ring=null;
            foreach (var r in rings) if (!r.gameObject.activeSelf) { ring=r; break; }
            if (!ring)
            {
                ring=art.Ring(null,gold,.026f).transform;
                rings.Add(ring);
                for (int i=0;i<10;i++)
                {
                    float a=PI*i/5+.2f;
                    var shard=art.Shape(PrimitiveType.Cube,ring,i%2==0 ? cyan : gold,new Vector3(.31f,.031f,.02f));
                    shard.localRotation=Quaternion.Euler(0,0,a*Rad2Deg);
                    shard.localPosition=new Vector3(Cos(a),Sin(a),0)*(1.2f+.2f*Sin(i*65));
                }
            }
            ring.gameObject.SetActive(true);
            ring.position=Point(c.X,c.Y,-.55f);
            pulses.Add((ring,match.Tick,(float)c.Radius*.01f));
        }
        public void Draw()
        {
            for (int i=pulses.Count-1;i>=0;i--)
            {
                var p=pulses[i];
                float u=(match.Tick-p.start)/14f;
                if (u>=1) { p.ring.gameObject.SetActive(false); pulses.RemoveAt(i); continue; }
                p.ring.localScale=Vector3.one*(.17f+p.size*SmoothStep(0,1,u));
                p.ring.GetComponent<LineRenderer>().widthMultiplier=.055f*(1-u);
            }
            System.Array.Clear(counts,0,counts.Length);
            foreach (var s in match.Shots)
            {
                if (!pool.TryGetValue(s.Kind,out var list)) pool[s.Kind]=list=new List<Transform>();
                int n=counts[(int)s.Kind]++;
                if (n==list.Count) list.Add(Create(s.Kind));
                var root=list[n];
                root.gameObject.SetActive(true);
                root.position=Point(s.X,s.Y,s.Kind==Move.Tablets ? .24f : s.Kind==Move.Tide ? .42f : -.42f);
                root.localScale=new Vector3(s.VX<0 ? -1 : 1,1,1);
                if (s.Kind==Move.Serpent)
                {
                    for (int j=0;j<root.childCount;j++)
                        root.GetChild(j).localPosition=new Vector3(-j*.076f,.104f*Sin(j*.68f-s.Age*.55f),0);
                }
                if (s.Kind==Move.Locust) root.rotation=Quaternion.Euler(0,0,Sin(s.Age*1.6f)*31);
                if (s.Kind==Move.Pillar) root.localScale=new Vector3(1+.16f*Sin(s.Age),1,1);
            }
            foreach (var pair in pool)
                for (int i=counts[(int)pair.Key];i<pair.Value.Count;i++) pair.Value[i].gameObject.SetActive(false);
        }
        Transform Create(Move kind)
        {
            var t=art.Node(kind.ToString());
            Transform Part(PrimitiveType type,Material m,float x,float y,float w,float h,float z)
            {
                var part=art.Shape(type,t,m,new Vector3(w,h,.13f));
                part.localPosition=new Vector3(x,y,z);
                return part;
            }
            if (kind==Move.Tablets)
            {
                for (int d=-1;d<=1;d+=2)
                {
                    Part(PrimitiveType.Cube,stone,d*.35f,-.096f,.67f,.63f,0);
                    for (int j=0;j<4;j++)
                        Part(PrimitiveType.Cube,gold,d*.35f,.08f-.11f*j,.43f-.07f*(j%3),.026f,-.02f);
                }
                Part(PrimitiveType.Cube,cyan,0,.22f,1.5f,.04f,-.04f);
            }
            if (kind==Move.Serpent)
            {
                for (int j=0;j<14;j++)
                {
                    float size=.23f-j*.013f;
                    Part(PrimitiveType.Sphere,j==0 ? gold : j%3==1 ? blue : cyan,0,0,size*1.35f,size,0);
                }
            }
            if (kind==Move.Pillar)
                for (int j=-3;j<=3;j++)
                    Part(PrimitiveType.Capsule,j%2==0 ? gold : fire,j*.092f,-.22f,.16f,.94f-Abs(j)*.16f,j*.02f);
            if (kind==Move.Locust)
            {
                Part(PrimitiveType.Sphere,stone,0,0,.28f,.12f,0);
                for (int d=-1;d<=1;d+=2)
                    Part(PrimitiveType.Sphere,gold,-.09f,d*.09f,.23f,.09f,-.01f).localRotation=Quaternion.Euler(0,0,-d*39);
            }
            if (kind==Move.Tide)
            {
                var wave=art.Plate(t,"sea",new Rect(.006f,.054f,.987f,.279f),-25);
                wave.localRotation=Quaternion.Euler(0,0,-90);
                wave.localScale=new Vector3(4.55f,3.12f,1);
                wave.GetComponent<Renderer>().sharedMaterial.SetFloat("_Feather",1);
                for (int j=0;j<3;j++)
                    Part(PrimitiveType.Sphere,cyan,.62f+.15f*j,.12f,.026f,2.45f-.38f*j,-.15f);
            }
            return t;
        }
    }
}
