using static System.Math;

namespace Covenant
{
    public static class Motor
    {
        public static void Steer(Fighter f, Command c, bool grounded, MosesKit kit)
        {
            if (f.Stun>0)
            {
                f.VX=f.VX*.977+c.X*.092;
                f.VY+=c.Y*.059;
            }
            else if (f.Dodge==0 && f.Ledge==0)
            {
                double target=f.Guard>0 || f.Hold>0 ? 0 : c.X*(4.6+kit.speed*.54);
                if (f.Ultimate==0) f.VX+=(target-f.VX)*(grounded ? .27 : .105);
                else f.VX*=.91;
                if (c.Y>0 && f.VY>0) f.VY+=.94;
            }
            f.Previous=c;
        }

        public static void Advance(Fighter f,Crossing arena)
        {
            if (f.Ledge>0) return;
            double oldX=f.X, oldY=f.Y;
            f.X+=f.VX;
            f.VY=Min(23,f.VY+.695);
            f.Y+=f.VY;
            var p=f.Ground;
            Surface departed=null;
            if (p!=null && f.VY>=0 && Abs(oldY-p.Height(oldX))<=(p.Tablet ? 6 : 3))
            {
                if (p.Tablet && p.Spans(f.X)) { f.Y=p.Y; f.VY=0; return; }
                if (!p.Tablet)
                {
                    var support=arena.Follow(p,oldX,f.X,out double edge,out departed);
                    if (support!=null)
                    {
                        f.Ground=support; f.Y=support.Height(f.X); f.VY=0;
                        return;
                    }
                    if (departed!=null)
                    {
                        double left=Clamp(Abs(f.X-edge)/Abs(f.X-oldX),0,1);
                        oldX=edge; oldY=departed.Height(edge); f.Y=oldY+f.VY*left;
                    }
                }
            }
            if (p!=null) { f.Coyote=6; f.Jumps=1; f.Ground=null; }
            if (f.VY>=0)
            {
                var hit=arena.Sweep(f,oldX,oldY,departed,out double x);
                if (hit!=null)
                {
                    var landing=arena.Follow(hit,x,f.X,out double edge,out var lost);
                    if (landing!=null)
                    {
                        f.Y=landing.Height(f.X);
                        if (f.Stun>6 && f.VY>13)
                        {
                            f.VY*=-.6; f.VX*=.86; f.Stun=9;
                            return;
                        }
                        f.VY=0; f.Ground=landing; f.Jumps=0; f.Coyote=f.Wall=0;
                        f.Recovered=f.AirDodge=false;
                        return;
                    }
                    if (lost!=null) { f.Y=lost.Height(edge); f.VY=0; f.Coyote=6; }
                }
            }
            if (f.Stun==0 && f.Wall==0 && f.Previous.Y!=1) TryHang(f,arena);
            if (f.Y>618 && f.Y<694 && f.Stun>0 &&
                ((f.X<177 && f.X>157 && f.VX>0) || (f.X>1275 && f.X<1295 && f.VX<0)))
            {
                f.VX*=-.75; f.VY=-12;
            }
        }

        static void TryHang(Fighter f,Crossing arena)
        {
            foreach (var p in arena.Platforms)
            {
                if (p.Tablet) continue;
                int d=f.X<p.X+p.Width/2 ? 1 : -1;
                double x=d==1 ? p.X : p.End, y=p.Height(x), hand=x-d*19;
                if (Abs(f.X-x)>=29 || f.Y<=y || f.Y>=y+102) continue;
                if ((f.X-x)*d<0 && f.VX*d<0 || arena.Connection(p,x,-d)!=null) continue;
                bool blocked=false;
                foreach (var q in arena.Platforms)
                    if (q!=p && q.Spans(hand) && Abs(q.Height(hand)-y)<24) blocked=true;
                if (blocked) continue;
                f.Ledge=39; f.Hanging=p; f.LedgeDir=d; f.Invincible=29;
                f.VX=f.VY=0; f.Y=y+59; f.X=hand; f.Recovered=f.AirDodge=false;
                return;
            }
        }
    }
}
