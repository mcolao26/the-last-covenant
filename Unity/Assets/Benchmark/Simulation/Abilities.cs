using static System.Math;

namespace Covenant
{
    public sealed partial class Match
    {
        void Special(Fighter f,int x,int y)
        {
            var kind=y<0 ? Move.Pillar : y>0 ? Move.Tablets : x!=0 ? Move.Locust : Move.Serpent;
            if (kind==Move.Pillar && f.Recovered) return;
            if (f.Invincible>28) f.Invincible=0;
            if (x!=0) f.Face=x;
            int d=f.Face;
            var a=Kit.For(kind);
            f.Action=kind; f.Started=Tick; f.Direction=y; f.Cool=a.cooldown; f.Pose=a.pose;
            if (a.startup>0)
            {
                f.Casting=true;
                After(a.startup,()=>{
                    if (!f.Casting) return;
                    f.Casting=false;
                    if (f.Alive && f.Stun==0 && f.Dodge==0 && f.Ultimate==0) Release(f,kind,d,x);
                });
            }
            else Release(f,kind,d,x);
        }

        void Release(Fighter f,Move kind,int d,int x)
        {
            var a=Kit.For(kind);
            double origin=f.X,y=f.Y-55;
            Emit(kind==Move.Pillar ? "jump":"shot",origin,y);
            switch (kind)
            {
                case Move.Serpent:
                    Shoot(f,kind,origin+d*40,y,a.speed*d,0);
                    break;
                case Move.Locust:
                    for (int i=0;i<Kit.swarmCount;i++)
                        After(i*Kit.swarmInterval,()=>Shoot(f,kind,origin+d*40,y,a.speed*d,Random.NextDouble()*2.4-1.2));
                    break;
                case Move.Pillar:
                    f.Recovered=true; f.Ground=null; f.Coyote=0;
                    f.VY=-Kit.baseLift-Kit.recovery*Kit.liftPerRating;
                    f.VX=x*Kit.horizontalSpeed;
                    Shoot(f,kind,origin,y,0,a.speed);
                    Burst(f,kind,origin,y,Kit.burstRadius,Kit.burstDamage,1,.7);
                    break;
                case Move.Tablets:
                    double center=origin+d*72;
                    Arena.Walls.RemoveAll(p=>p.Owner==f.Slot);
                    Shots.RemoveAll(s=>s.Kind==Move.Tablets && s.Owner==f);
                    Arena.Walls.Add(new Surface("tablets"+f.Slot,center-Kit.wallWidth/2,y-22,Kit.wallWidth,0,false)
                        { Owner=f.Slot,Expires=Tick+a.lifetime });
                    Shoot(f,kind,center,y,0,0);
                    break;
            }
        }

        void Shoot(Fighter f,Move kind,double x,double y,double vx,double vy)
        {
            var data=Kit.For(kind);
            Shots.Add(new Shot { Kind=kind,Data=data,Owner=f,X=x,Y=y,VX=vx,VY=vy,Life=data.lifetime });
        }

        void Burst(Fighter f,Move kind,double x,double y,double radius,double power,double force,double lift)
        {
            var b=Other(f);
            Emit(kind==Move.Tide ? "blast":"fire",x,y,radius);
            if (Hitboxes.InBurst(x,y,radius,b,Kit.size))
                Harm(f,b,power,b.X<x ? -1 : 1,lift,force,kind);
        }

        void Unleash(Fighter f)
        {
            Emit("water",720,415);
            for (int d=-1;d<=1;d+=2) Shoot(f,Move.Tide,720-810*d,415,d*Kit.tide.speed,0);
            After(Kit.burstDelay,()=>Burst(f,Move.Tide,720,460,Kit.finaleRadius,Kit.finalePower,Kit.finaleForce,.83));
        }

        void Projectiles()
        {
            foreach (var s in Shots)
            {
                s.Age++; s.Life--; s.X+=s.VX; s.Y+=s.VY;
                bool tide=s.Kind==Move.Tide, single=!tide && s.Kind!=Move.Tablets;
                if (single)
                {
                    bool blocked=false;
                    foreach (var wall in Shots)
                        if (wall.Kind==Move.Tablets && wall.Life>0 && wall.Owner!=s.Owner &&
                            Hitboxes.Blocked(wall,s,Kit.blockRadius)) { blocked=true; break; }
                    if (blocked) { s.Life=0; continue; }
                }
                var b=Other(s.Owner);
                if (s.Hit || !b.Alive || b.Invincible>0 || b.Dodge>0 ||
                    !Hitboxes.Projectile(s).Overlaps(Hitboxes.Body(b,Kit.size,true))) continue;
                if (!tide && s.VX!=0 && b.Parry>0)
                {
                    s.VX*=-1.3; s.VY*=-1; s.Owner=b; s.Life+=28;
                    b.Gain(3); Emit("parry",s.X,s.Y,55);
                    continue;
                }
                s.Hit=true;
                int dir=s.VX==0 ? (b.X<s.X ? -1 : 1) : Sign(s.VX);
                Harm(s.Owner,b,s.Data.power,dir,tide ? .78 : .59,s.Data.force,s.Kind);
                if (single) s.Life=0;
            }
            Shots.RemoveAll(s=>s.Life<=0 || s.X<=-465 || s.X>=1905);
        }
    }
}
