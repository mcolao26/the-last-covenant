using System;
using static System.Math;

namespace Covenant
{
    public sealed class Cpu
    {
        int delay;
        Command held;
        public int Level=5; // Zero is a stationary training partner.
        public Command Decide(Match match,Fighter f,Fighter b)
        {
            if (Level==0) return default;
            var rng=match.Random;
            int n=Level;
            Surface nearest=null;
            double best=double.PositiveInfinity;
            foreach (var p in match.Arena.Platforms)
            {
                double dist=Abs(Clamp(f.X,p.X,p.End)-f.X);
                if (!p.Tablet && dist<best) { best=dist; nearest=p; }
            }
            Command c=default;
            if (best>0 || f.Ledge>0)
            {
                c.X=f.X<nearest.X+nearest.Width/2 ? 1 : -1;
                if (f.Ledge>0) c.Jump=true;
                else if (f.VY>-3 && f.Y>nearest.Height(f.X)-68-6*n && f.Stun<3)
                {
                    if (f.Jumps<2 && !f.Previous.Jump) c.Jump=true;
                    else if (!f.Recovered && f.VY>0) { c.Special=true; c.Y=-1; }
                }
                return c;
            }
            if (--delay>0)
            {
                c=held; c.Heavy &= f.Hold>0;
                return c;
            }
            if (!b.Alive) return c;
            double dx=b.X-f.X,dy=b.Y-f.Y,ax=Abs(dx);
            int s=dx<0 ? -1 : 1;
            delay=(int)(5+rng.NextDouble()*7+(10-n)*2.55);
            bool will=rng.NextDouble()<.49+n*.048;
            c.X=ax>63 ? s : 0;
            if (f.Meter>=100 && ax<550 && will) c.Revelation=true;
            else if (dy< -98 && ax<390 && f.VY>=0) { c.Jump=true; c.X=s; }
            else if (dy>77 && f.Ground!=null && f.Ground.Key!="floor") c.Y=1;
            else if (will && Abs(dy)<112 && ax<126)
            {
                double v=rng.NextDouble();
                c.X=s;
                if ((b.Strike!=null || b.Hold>0 || b.Pose>0) && v<n*.065) { c.Guard=true; c.X=0; }
                else if (v<.12 || b.Guard>0) c.Grab=true;
                else if (v<.35) { c.Special=true; c.Y=rng.Next(2); c.X=0; f.Face=s; }
                else if (v<.66 || b.Damage>104) c.Heavy=true;
                else { c.Light=true; c.Y=dy< -40 ? -1 : 0; }
            }
            else if (ax<590 && will && Abs(dy)<102 && rng.NextDouble()<.78)
            {
                f.Face=s; c.Special=true; c.X=rng.NextDouble()<.74 ? 0 : s;
            }
            else if (rng.NextDouble()<.095) c.Jump=true;
            foreach (var shot in match.Shots)
                if (shot.Owner!=f && Pow(shot.X-f.X,2)+Pow((shot.Y-f.Y)*.8,2)<126*126)
                {
                    if (rng.NextDouble()<n*.076) { c.Guard=true; c.X=0; }
                    break;
                }
            if (!will && rng.NextDouble()<.52) c.X=0;
            if (ax<140 && f.X>365 && f.X<1075 && !c.Light && !c.Special && rng.NextDouble()<.3) c.X=-s;
            held=new Command { X=c.X,Y=c.Y,Guard=c.Guard,Heavy=c.Heavy && rng.NextDouble()<.34 };
            return c;
        }
    }
}
