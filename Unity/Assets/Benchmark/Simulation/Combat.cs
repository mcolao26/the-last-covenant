using static System.Math;

namespace Covenant
{
    public sealed partial class Match
    {
        void Attack(Fighter f,Move kind,int x,int y,int amount=0)
        {
            bool light=kind==Move.Light,heavy=kind==Move.Heavy;
            var a=Kit.For(kind);
            if (f.Invincible>28) f.Invincible=0;
            if (x!=0) f.Face=x;
            f.Combo=light && f.Chain>0 ? (f.Combo+1)%3 : 0;
            f.Chain=light ? 35 : 0;
            f.Action=kind; f.Started=Tick; f.Direction=y; f.Charge=amount;
            f.Strike=new Strike {
                Data=a,Kind=kind,Facing=f.Face,Aim=y,Air=f.Ground==null,
                Reach=a.reach+Kit.range*(light ? 3 : heavy ? 4 : 0),
                Power=a.power+amount*.14+f.Combo*2,
                Force=f.Combo==2 ? 1.08 : a.force+amount*.003
            };
            f.Cool=f.Combo==2 ? 23 : a.cooldown;
            f.VX+=f.Face*(heavy ? 3 : 2);
            Emit(heavy ? "strike":"swing",f.X,f.Y);
        }

        void Melee(Fighter f)
        {
            var m=f.Strike;
            if (m==null) return;
            if (++m.Age>m.Data.startup+m.Data.span) { f.Strike=null; return; }
            if (m.Age<m.Data.startup || m.Hit) return;
            var b=Other(f);
            if (!b.Alive || !Hitboxes.Staff(f,m,Kit.size).Overlaps(Hitboxes.Body(b,Kit.size))) return;
            m.Hit=true;
            double lift=m.Aim<0 ? 1.15 : m.Aim>0 ? (m.Air ? -.96 : .32) : .61;
            if (m.Kind==Move.Throw && !Protected(b)) { b.X=f.X+45*m.Facing; b.Y=f.Y-15; }
            Harm(f,b,m.Power,m.Facing,lift,m.Force,m.Kind);
        }

        static bool Protected(Fighter b) => !b.Alive || b.Invincible>0 || b.Dodge>0 || b.Ultimate>0;

        void Harm(Fighter f,Fighter b,double power,int dir,double lift,double force,Move kind)
        {
            if (Protected(b)) return;
            bool grab=kind==Move.Throw;
            if (!grab && (b.Parry>0 || b.Guard>0))
            {
                Emit("parry",b.X,b.Y-57,92);
                if (b.Parry>0) { b.Gain(3); b.Invincible=12; f.Stun=19; }
                else
                {
                    b.Shield-=power*2.3; b.VX+=dir*3;
                    if (b.Shield<=0) { b.Guard=0; b.Stun=75; b.Shield=25; }
                }
                return;
            }
            double damage=power*(.81+Kit.power*.032);
            b.Damage+=damage; b.LastHit=420; f.Gain(damage*.30);
            double strength=(3.7+power*.32+Pow(b.Damage,1.1)*(.038+power*.0016))*force*
                (1.21-Kit.weight*.036)*(b.Ground!=null ? Kit.groundedMultiplier : 1);
            b.Casting=false;
            b.VX=dir*strength*(lift>.94 ? .34 : 1); b.VY=-strength*lift;
            b.Stun=(int)Floor(Clamp(strength*1.53+power*.44,9,57)+.5);
            b.Ground=null; b.Ledge=b.Hold=b.Cool=b.Guard=0; b.Strike=null;
            if (b.VY>0) b.Drop=7;
            b.Blink=6; b.Invincible=grab ? 12 : 4;
            Stop=Max(Stop,power>15 ? 6 : 3);
            Emit(power>=14 ? "heavy":"hit",b.X,b.Y-Kit.size*.49,Clamp(power*5,46,150));
            b.FinisherPlayed=false;
            b.FinisherAt=kind==Move.Tide || strength>23 ? Tick : -100;
            if (b.FinisherAt==Tick && WillExit(b)) FreezeImpact(b);
        }

        static bool WillExit(Fighter f)
        {
            double x=f.X,y=f.Y,vx=f.VX,vy=f.VY;
            int d=Sign(vx);
            for (int i=1;i<=Min(12,f.Stun-1);i++)
            {
                vx=vx*.977-d*.092; vy+=.695+.059;
                if (vy>=0) return false;
                x+=vx; y+=vy;
                if (y< -190 || d>0 && x>1600 || d<0 && x< -160) return true;
            }
            return false;
        }

        void FreezeImpact(Fighter f)
        {
            impact=f.FinisherPlayed=true;
            Stop=Max(Stop,8);
        }
    }
}
