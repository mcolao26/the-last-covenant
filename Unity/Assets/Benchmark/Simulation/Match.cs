using System;
using System.Collections.Generic;
using static System.Math;

namespace Covenant
{
    // Only Step advances time. All world coordinates and velocities retain Canvas units.
    public sealed partial class Match
    {
        public const int Hz=60;
        public readonly MosesKit Kit;
        public readonly Fighter[] Players = new Fighter[2];
        public readonly List<Shot> Shots = new List<Shot>();
        public readonly Crossing Arena = new Crossing();
        public readonly Cpu Cpu = new Cpu();
        public readonly Random Random;
        public event Action<Cue> Feedback;
        public int Tick, Stop, Cinematic;
        public Fighter Caster;
        public bool Finished => Players[0].Stocks==0 || Players[1].Stocks==0;
        bool impact;
        readonly List<(int at, Action fire)> events=new List<(int, Action)>();

        public Match(MosesKit kit,int seed=7689047)
        {
            Kit=kit; Random=new Random(seed);
            Arena.Update(0,Players);
            Players[0]=new Fighter(0){ X=390,Y=638,Face=1,Ground=Arena.Platforms[1] };
            Players[1]=new Fighter(1){ X=1060,Y=538,Face=-1,Ground=Arena.Platforms[0] };
        }
        Fighter Other(Fighter f) => Players[1-f.Slot];
        void Emit(string sound,double x,double y,double radius=0) => Feedback?.Invoke(new Cue(sound,x,y,radius));
        void After(int delay, Action fire) => events.Add((Tick+delay,fire));

        public void Step(Command player,Command? opponent=null)
        {
            if (Finished) return;
            if (Stop>0) { Stop--; return; }
            if (impact)
            {
                impact=false;
                foreach (var f in Players) if (f.PendingKO) Knockout(f);
                return;
            }
            if (Cinematic>0)
            {
                if (--Cinematic==0) Unleash(Caster);
                return;
            }
            Tick++;
            Arena.Update(Tick,Players);
            if (Tick==Crossing.Split) Emit("water",720,538);
            for (int i=0;i<events.Count;)
            {
                var e=events[i];
                if (e.at>Tick) { i++; continue; }
                events.RemoveAt(i);
                e.fire();
            }
            foreach (var f in Players)
            {
                if (f.Spawn>0)
                {
                    if (--f.Spawn==0) Respawn(f);
                    continue;
                }
                f.Timers();
                Act(f,f.Slot==0 ? player : opponent ?? Cpu.Decide(this,f,Players[0]));
                if (Cinematic>0) return;
                Melee(f);
                Motor.Advance(f,Arena);
            }
            CheckBounds();
            Projectiles();
            CheckBounds();
        }

        void Act(Fighter f,Command c)
        {
            int x=c.X,y=c.Y;
            bool ground=f.Ground!=null, through=ground && !f.Ground.Solid;
            if (f.Ledge>0)
            {
                if (--f.Ledge==0 || c.Jump || x!=0 || c.Light)
                {
                    f.VY=-15; f.Ground=null; f.VX=f.LedgeDir*6; f.Ledge=0; f.Jumps=1; f.Wall=55;
                }
                else { f.Previous=c; return; }
            }
            bool free=f.Stun==0 && f.Ultimate==0 && f.Dodge==0;
            if (free && f.Cool==0 && f.Hold==0 && c.Guard && f.Guard==0 && !f.Previous.Guard && x!=0 && !f.AirDodge)
            {
                f.Dodge=15; f.VX=x*14; f.Cool=27;
                if (!ground) { f.AirDodge=true; f.VY=-2; }
            }
            if (!c.Guard || !ground || f.Stun>0) f.Guard=0;
            if (free && f.Dodge==0)
            {
                if (f.Hold>0)
                {
                    if (!c.Heavy || f.Hold>=56) { Attack(f,Move.Heavy,x,f.Aim,f.Hold); f.Hold=0; }
                    else f.Hold++;
                }
                else if (f.Cool==0)
                {
                    if (c.Revelation && f.Meter>=100)
                    {
                        f.Meter=0; f.Ultimate=Kit.duration; f.Cool=Kit.tide.cooldown; f.Pose=Kit.tide.pose;
                        f.VX=f.VY=0; f.Action=Move.Tide; f.Started=Tick;
                        Caster=f; Cinematic=Kit.cinematic; Emit("ult1",f.X,f.Y);
                        return;
                    }
                    if (c.Guard && ground)
                    {
                        if (f.Guard==0 && !f.Previous.Guard) f.Parry=6;
                        f.Guard++; f.Shield-=.28;
                        if (f.Shield<=0) { f.Stun=64; f.Guard=0; f.Shield=25; }
                    }
                    else if (c.Special) Special(f,x,y);
                    else if (c.Grab) Attack(f,Move.Throw,x,y);
                    else if (c.Light) Attack(f,Move.Light,x,y);
                    else if (c.Heavy) { f.Hold=1; f.Aim=y; if (x!=0) f.Face=x; }
                }
                if (c.Jump && !f.Previous.Jump && f.Guard==0 && f.Hold==0 && f.Cool<23)
                {
                    if (y>0 && through) { f.Drop=14; f.Ground=null; f.VY=3; }
                    else if (ground || f.Coyote>0 || f.Jumps<2)
                    {
                        if (ground || f.Coyote>0) f.Jumps=0;
                        f.Jumps++; f.Ground=null; f.Coyote=0;
                        f.VY=f.Jumps==1 ? -17.8 : -16.3;
                        Emit("jump",f.X,f.Y);
                    }
                }
                if (y>0 && through && !c.Special && !c.Light && !c.Heavy && f.Hold==0 && f.Strike==null)
                { f.Drop=12; f.Ground=null; f.VY=3; }
                if (x!=0 && f.Hold==0 && f.Strike==null && f.Pose==0) f.Face=x;
            }
            Motor.Steer(f,c,ground,Kit);
        }

        void CheckBounds()
        {
            foreach (var f in Players)
            {
                if (!f.Alive || (f.X>=-160 && f.X<=1600 && f.Y>=-190 && f.Y<=990)) continue;
                if (f.Stun>0 && Tick-f.FinisherAt<=57 && (!f.FinisherPlayed || impact))
                {
                    f.PendingKO=true;
                    FreezeImpact(f);
                }
                else Knockout(f);
            }
        }

        void Knockout(Fighter f)
        {
            if (f.LastHit>0) Other(f).Gain(8);
            f.PendingKO=f.Casting=false;
            f.Stocks--; f.Spawn=f.Stocks==0 ? 0 : 76; f.Meter*=.75; f.Damage=0;
            Emit("ko",Clamp(f.X,58,1382),Clamp(f.Y,110,686),170);
        }

        static void Respawn(Fighter f)
        {
            f.X=620+62*f.Slot; f.Y=208; f.Face=1; f.VX=f.VY=0;
            f.Stun=f.Blink=f.Cool=f.Guard=f.Drop=f.Wall=f.Ledge=f.Jumps=f.Hold=0;
            f.Parry=f.Dodge=f.Ultimate=f.LastHit=f.Charge=0;
            f.Shield=100; f.Invincible=112; f.Recovered=f.AirDodge=false;
            f.Strike=null; f.Ground=null; f.Previous=default; f.Action=Move.None; f.FinisherAt=-100;
        }
    }
}
