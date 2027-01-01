using System;
using System.Collections.Generic;
using static System.Math;

namespace Covenant
{
    public sealed class Surface
    {
        public readonly string Key;
        public readonly bool Solid;
        public double X,Y,Width,Rise;
        public double End => X + Width;
        public bool Tablet => Owner >= 0;
        public int Owner = -1, Expires;
        public Surface(string key, double x,double y,double width,double rise=0,bool solid=true)
        {
            Key=key; X=x; Y=y; Width=width; Rise=rise; Solid=solid;
        }
        public double Height(double x) => Y+Rise*Clamp((x-X)/Width,0,1);
        public double Line(double x) => Y+Rise*(x-X)/Width;
        public bool Spans(double x) => x>=X-6 && x<=End+6;
    }

    public sealed class Crossing
    {
        public const int Warning=1260, Split=1560, Break=1620, Collapse=1680, Rise=1740, Settle=1920;
        public readonly List<Surface> Platforms = new List<Surface>(7);
        public readonly List<Surface> Walls = new List<Surface>(2);
        readonly Dictionary<string, Surface> previous = new Dictionary<string, Surface>();
        public static double Ease(int from,int to, double tick)
        {
            double u=Clamp((tick-from)/(to-from),0,1);
            return u*u*(3-2*u);
        }
        public Surface Before(Surface p) => previous.TryGetValue(p.Key,out var old) ? old : p;

        public void Update(int t, Fighter[] players)
        {
            if (t<=Settle+1)
            {
                previous.Clear();
                foreach (var p in Platforms) previous[p.Key]=p;
                Platforms.Clear();
                Platforms.Add(new Surface("floor",825,538,450));
                if (t<Split)
                {
                    Platforms.Add(new Surface("bank",177,638,475));
                    Platforms.Add(new Surface("ramp",652,638,173,-100));
                    Platforms.Add(new Surface("shelf",430,517,180,0,false));
                }
                else
                {
                    double y=638-100*Ease(Split,Break,t), gap=Ease(Break,Collapse,t);
                    double rise=Ease(Collapse,Settle,t), shelf=Ease(Rise,Settle,t);
                    Platforms.Add(new Surface("pinnacle",177,y-136*rise,230));
                    Platforms.Add(new Surface("channel",407+78*gap,y+20*rise,245));
                    Platforms.Add(t<Break ? new Surface("ramp",652,y,173,538-y)
                        : new Surface("remnant",652+118*gap,538-152*rise,173));
                    Platforms.Add(new Surface("shelf",430+15*shelf,517-212*shelf,180,0,false));
                }
            }
            else Platforms.RemoveAll(p=>p.Tablet);
            Walls.RemoveAll(p=>p.Expires<=t);
            Platforms.AddRange(Walls);
            foreach (var f in players)
            {
                if (f==null || !f.Alive) continue;
                var old=f.Ledge>0 ? f.Hanging : f.Ground;
                if (old==null) continue;
                double foot=f.Ledge==0 ? f.X : f.LedgeDir<0 ? old.End : old.X;
                string key=old.Key;
                if (t>=Split && key=="bank") key=foot<407 ? "pinnacle":"channel";
                if (t>=Break && key=="ramp") key="remnant";
                Surface next=null;
                foreach (var p in Platforms)
                    if (old.Tablet ? p==old : p.Key==key) { next=p; break; }
                if (next==null)
                {
                    f.Ground=null; f.Ledge=0; f.Coyote=6; f.Jumps=1;
                    continue;
                }
                double target=f.Ledge>0 ? (f.LedgeDir<0 ? next.End : next.X)
                    : foot+(old.Key==key ? next.X-old.X : 0);
                f.X+=target-foot;
                f.Y+=next.Height(target)-old.Height(foot);
                if (f.Ledge>0) f.Hanging=next;
                else f.Ground=next;
            }
        }

        static bool Linked(string a,string b) =>
            (a=="bank" && b=="ramp") || (a=="ramp" && b=="floor") ||
            (a=="pinnacle" && b=="channel") || (a=="channel" && (b=="ramp" || b=="remnant")) ||
            (a=="remnant" && b=="floor");

        public Surface Connection(Surface p, double edge,int direction)
        {
            foreach (var q in Platforms)
            {
                if (!Linked(p.Key,q.Key) && !Linked(q.Key,p.Key)) continue;
                if (edge<q.X-2 || edge>q.End+2 || Abs(q.Rise)>Tan(35*PI/180)*q.Width) continue;
                if (((direction>0 ? q.End : q.X)-edge)*direction<=.01) continue;
                double step=q.Height(edge)-p.Height(edge);
                if (step>=-10 && step<=12) return q;
            }
            return null;
        }

        // Return the last supported point even if the remaining motion leaves a ledge.
        public Surface Follow(Surface p, double from,double to,out double edge,out Surface departed)
        {
            int d=Sign(to-from);
            edge=to; departed=null;
            for (int i=0;i<Platforms.Count;i++)
            {
                if (to>=p.X-.01 && to<=p.End+.01) return p;
                edge=d>0 ? p.End : p.X;
                if (d==0 || (edge-from)*d < -2) return null;
                var next=Connection(p,edge,d);
                if (next==null)
                {
                    if ((to-edge)*d<=2) return p;
                    departed=p;
                    return null;
                }
                p=next; from=edge;
            }
            return null;
        }

        public Surface Sweep(Fighter f,double x,double y,Surface departed,out double contact)
        {
            Surface best=null;
            double earliest=double.PositiveInfinity;
            contact=x;
            foreach (var p in Platforms)
            {
                if (p==departed || (f.Drop>0 && !p.Solid)) continue;
                var old=p.Tablet ? p : Before(p);
                double start=y-old.Line(x), end=f.Y-p.Line(f.X);
                if (start>2 || end<0 || end<=start) continue;
                double at=Clamp(-start/(end-start),0,1), cross=x+(f.X-x)*at;
                if (cross<old.X+(p.X-old.X)*at-2 || cross>old.End+(p.End-old.End)*at+2) continue;
                if (at<earliest-1e-7 || (Abs(at-earliest)<=1e-7 && p.Height(cross)<best.Height(contact)))
                {
                    best=p; earliest=at; contact=cross;
                }
            }
            return best;
        }
    }
}
