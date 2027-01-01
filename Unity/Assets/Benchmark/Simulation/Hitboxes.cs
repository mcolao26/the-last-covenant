using static System.Math;

namespace Covenant
{
    public readonly struct Box
    {
        public readonly double X,Y,HalfWidth,HalfHeight;
        public Box(double x,double y,double w,double h) { X=x; Y=y; HalfWidth=w; HalfHeight=h; }
        public bool Overlaps(Box b) => Abs(X-b.X)<=HalfWidth+b.HalfWidth && Abs(Y-b.Y)<=HalfHeight+b.HalfHeight;
    }

    public static class Hitboxes
    {
        public static Box Body(Fighter f,double h,bool ranged=false) => ranged
            ? new Box(f.X,f.Y-h*.48,h*.19,h*.4) : new Box(f.X,f.Y-h*.5,h*.21,h*.38);
        public static Box Staff(Fighter f,Strike m,double h) => new Box(
            f.X+m.Facing*m.Reach*(m.Aim<0 ? .15 : .52),
            f.Y-h*.49+(m.Aim<0 ? -67 : m.Aim>0 ? (m.Air ? 63 : 30) : 0),
            m.Reach*.58,m.Aim!=0 ? 55 : 37);
        public static Box Projectile(Shot s) => new Box(s.X,s.Y,s.Data.reach,s.Data.reach);
        public static bool InBurst(double x,double y,double r,Fighter f,double h) =>
            Pow(f.X-x,2)+Pow(f.Y-h*.5-y,2)<Pow(r+h*.25,2);

        public static bool Blocked(Shot wall,Shot shot,double radius)
        {
            double dx=shot.VX,dy=shot.VY*.8, px=wall.X-shot.X+dx,py=(wall.Y-shot.Y)*.8+dy;
            double len=dx*dx+dy*dy;
            double t=len==0 ? 0 : Clamp((px*dx+py*dy)/len,0,1);
            return Pow(px-t*dx,2)+Pow(py-t*dy,2)<radius*radius;
        }
    }
}
