using System.Collections.Generic;
using UnityEngine;
using static UnityEngine.Mathf;

namespace Covenant
{
    public sealed class Art
    {
        public static readonly Color Cyan=new Color(.26f,.89f,1f);
        public static readonly Color Coral=new Color(1f,.39f,.23f);
        public static readonly Color Gold=new Color(1f,.79f,.41f);
        public static readonly Color Ink=new Color(.019f,.052f,.095f,.93f);
        public static Color Team(int slot)=>slot==0 ? Cyan : Coral;
        public static Vector3 Point(double x,double y,float z=0)=>new Vector3((float)(x-720)*.01f,(float)(405-y)*.01f,z);
        public readonly Transform Root;
        readonly List<Object> owned=new List<Object>();
        readonly Shader shader=Resources.Load<Shader>("Crossing");
        public Art(Transform root) { Root=root; }
        public void Dispose() { foreach (var o in owned) Object.Destroy(o); }
        public T Own<T>(T o) where T:Object { owned.Add(o); return o; }
        public Transform Node(string name,Transform parent=null)
        {
            var t=new GameObject(name).transform;
            t.SetParent(parent ? parent : Root,false);
            return t;
        }
        public Material Paint(Color color,bool lit=false,Texture map=null,bool transparent=false)
        {
            var m=Own(new Material(shader));
            m.color=color;
            if (map) m.mainTexture=map;
            m.SetFloat("_Lit",lit ? 1 : 0);
            if (transparent) { m.SetInt("_Depth",0); m.renderQueue=3000; }
            return m;
        }
        public Transform Shape(PrimitiveType kind,Transform parent,Material m,Vector3 scale)
        {
            var go=GameObject.CreatePrimitive(kind);
            Object.Destroy(go.GetComponent<Collider>());
            go.transform.SetParent(parent ? parent : Root,false);
            go.transform.localScale=scale;
            go.GetComponent<Renderer>().sharedMaterial=m;
            return go.transform;
        }
        public LineRenderer Line(Transform parent,Material mat,float width,int count,bool loop=false)
        {
            var l=Node("Stroke",parent).gameObject.AddComponent<LineRenderer>();
            l.sharedMaterial=mat; l.positionCount=count; l.loop=loop;
            l.useWorldSpace=false; l.widthMultiplier=width; l.numCapVertices=3;
            return l;
        }
        public LineRenderer Ring(Transform parent,Material m,float width)
        {
            var l=Line(parent,m,width,48,true);
            for (int i=0;i<48;i++) l.SetPosition(i,new Vector3(Cos(i*PI/24),Sin(i*PI/24),0));
            return l;
        }
        public Transform Plate(Transform parent,string map,Rect uv,int order=0)
        {
            var mat=Paint(Color.white,false,Resources.Load<Texture2D>(map),true);
            mat.mainTextureScale=uv.size;
            mat.mainTextureOffset=new Vector2(uv.x,1-uv.yMax);
            var t=Shape(PrimitiveType.Quad,parent,mat,Vector3.one);
            t.name=map;
            t.GetComponent<Renderer>().sortingOrder=order;
            return t;
        }
    }
}
