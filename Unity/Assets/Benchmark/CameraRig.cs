using UnityEngine;
using static UnityEngine.Mathf;

namespace Covenant
{
    public sealed class CameraRig
    {
        public readonly Camera Lens;
        public Vector3 Center {get;private set;}
        public float Width=>Lens.orthographicSize*Lens.aspect*2;
        public float Height=>Lens.orthographicSize*2;
        float shake;
        public CameraRig(Camera camera)
        {
            Lens=camera; camera.orthographic=true;
            camera.clearFlags=CameraClearFlags.SolidColor;
            camera.backgroundColor=Art.Ink;
            camera.transform.rotation=Quaternion.Euler(6,0,0);
            camera.orthographicSize=3.95f;
        }
        public void OnCue(Cue c)
        {
            if (c.Sound=="hit" || c.Sound=="heavy" || c.Sound=="ko" || c.Sound=="blast")
                shake=Max(shake,Min(.055f,(float)c.Radius*.00052f));
        }

        public void Follow(Match g,float dt)
        {
            var a=g.Players[0]; var b=g.Players[1];
            var p=Art.Point(a.X,a.Y-60); var q=Art.Point(b.X,b.Y-60);
            if (!a.Alive) p=q;
            if (!b.Alive) q=p;
            float aspect=Max(.45f,Lens.aspect);
            var target=(p+q)*.5f;
            target.x=Clamp(target.x*.76f,-4,4);
            target.y=Clamp(target.y*.56f,-2,2.8f);
            float separation=Abs(p.x-q.x);
            float size=Max(2.95f+separation*.12f,(separation*.5f+1.8f)/aspect,Abs(p.y-q.y)*.62f+1.85f);
            float flood=(float)(Crossing.Ease(1260,1730,g.Tick)*(1-Crossing.Ease(1860,2040,g.Tick)));
            target=Vector3.Lerp(target,Vector3.zero,flood);
            size=Max(size,Lerp(0,Max(4.72f,8.2f/aspect),flood));
            if (g.Cinematic>0)
            {
                target=Art.Point(g.Caster.X,g.Caster.Y-60);
                size=1.54f;
            }
            else if (a.Ultimate>0 || b.Ultimate>0)
            {
                target=Vector3.zero;
                size=Max(4.1f,7.35f/aspect);
            }
            float ease=1-Exp(-dt*6);
            Center=Vector3.Lerp(Center,target,ease);
            Lens.orthographicSize=Lerp(Lens.orthographicSize,size,ease);
            shake*=Exp(-dt*15);
            var offset=new Vector3(Sin(g.Tick*3.1f),Cos(g.Tick*1.7f)*.66f,0)*shake;
            Lens.transform.position=Center-Lens.transform.forward*18+offset;
        }
    }
}
