using System;
using System.Collections.Generic;

namespace Covenant
{
    public enum Move { None, Light, Heavy, Throw, Serpent, Locust, Pillar, Tablets, Tide }

    [Serializable]
    public class Attack
    {
        public string name;
        public int cooldown, startup, span, pose, lifetime;
        public double reach, power, force, speed;

        public Attack(string name, int cooldown, int startup, int span, double reach,
            double power, double force, int pose = 0, int lifetime = 0, double speed = 0)
        {
            this.name = name;
            this.cooldown = cooldown;
            this.startup = startup;
            this.span = span;
            this.reach = reach;
            this.power = power;
            this.force = force;
            this.pose = pose;
            this.lifetime = lifetime;
            this.speed = speed;
        }
    }

    [Serializable]
    public class MosesKit
    {
        public int id = 1, power = 7, speed = 4, weight = 6, range = 10, recovery = 6;
        public double size = 121, groundedMultiplier = .86;
        public double baseLift = 17.3, liftPerRating = .81, horizontalSpeed = 8, burstRadius = 89, burstDamage = 8;
        public Attack light = new Attack("Staff",15,3,6,76,6,.84);
        public Attack heavy = new Attack("Heavy strike",34,9,9,97,14,1.17);
        public Attack grab = new Attack("Throw",29,5,6,75,11,1.16);
        public Attack serpent = new Attack("Serpent Staff",38,6,0,48,15,1,24,30,12);
        public Attack swarm = new Attack("Plague of Locusts",50,0,0,24,3,.55,17,68,7);
        public Attack pillar = new Attack("Pillar of Fire",40,0,0,54,12,1,17,30,-6);
        public Attack tablets = new Attack("Stone Tablets",90,0,0,53,10,1,17,240);
        public Attack tide = new Attack("Parting of the Red Sea",76,0,0,188,30,1.37,70,64,13);
        public int cinematic = 90, duration = 74, burstDelay = 61, swarmCount = 7, swarmInterval = 4;
        public double finaleRadius = 220, finalePower = 24, finaleForce = 1.33, blockRadius = 55, wallWidth = 150;
        public Attack For(Move kind) => kind switch {
            Move.Light => light, Move.Heavy => heavy, Move.Throw => grab, Move.Serpent => serpent,
            Move.Locust => swarm, Move.Pillar => pillar, Move.Tablets => tablets, Move.Tide => tide,
            _ => throw new ArgumentOutOfRangeException(nameof(kind))
        };
    }

    public struct Command
    {
        public int X, Y;
        public bool Jump, Light, Heavy, Special, Grab, Guard, Revelation;
    }

    public sealed class Fighter
    {
        public readonly int Slot;
        public Fighter(int slot) { Slot = slot; }
        public double X, Y, VX, VY, Damage, Meter, Shield = 100;
        public int Face, Jumps, Coyote, Ledge, LedgeDir, Wall, Drop, Guard, Parry, Dodge, Stun, Invincible;
        public int Stocks = 3, Spawn, LastHit, Cool, Hold, Aim, Pose, Chain, Combo, Ultimate, Blink;
        public bool Recovered, AirDodge, Casting, PendingKO, FinisherPlayed;
        public int FinisherAt = -100;
        public Surface Ground, Hanging;
        public Command Previous;
        public Strike Strike;
        public Move Action;
        public int Started, Direction, Charge;
        public bool Alive => Stocks > 0 && Spawn == 0 && !PendingKO;
        public void Gain(double amount) { if (Ultimate == 0) Meter = Math.Min(100, Meter + amount); }
        public void Timers()
        {
            void Dec(ref int n) { if (n > 0) n--; }
            Dec(ref Stun); Dec(ref Invincible); Dec(ref Drop); Dec(ref Parry); Dec(ref Cool);
            Dec(ref Pose); Dec(ref Dodge); Dec(ref Wall); Dec(ref Ultimate); Dec(ref LastHit);
            Dec(ref Chain); Dec(ref Coyote); Dec(ref Blink);
            if (Guard == 0) Shield = Math.Min(100, Shield + .36);
            Gain(.01);
        }
    }

    public sealed class Strike
    {
        public Attack Data;
        public Move Kind;
        public int Age, Facing, Aim;
        public bool Air, Hit;
        public double Reach, Power, Force;
    }

    public sealed class Shot
    {
        public Move Kind;
        public Fighter Owner;
        public Attack Data;
        public double X, Y, VX, VY;
        public int Life, Age;
        public bool Hit;
    }

    public readonly struct Cue
    {
        public readonly string Sound;
        public readonly double X,Y,Radius;
        public Cue(string sound,double x,double y,double radius = 0)
        {
            Sound = sound; X = x; Y = y; Radius = radius;
        }
    }
}
