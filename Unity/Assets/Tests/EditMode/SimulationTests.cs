using Covenant;
using System;
using System.IO;
using System.Globalization;
using NUnit.Framework;

public class SimulationTests
{
    [TestCase("run"),TestCase("jump"),TestCase("light"),TestCase("heavy"),TestCase("throw")]
    [TestCase("serpent"),TestCase("recovery"),TestCase("ledge"),TestCase("shift"),TestCase("revelation")]
    [TestCase("tablet"),TestCase("parry"),TestCase("dodge")]
    public void JavaScriptTrace(string test)
    {
        var g=new Match(new MosesKit());
        var a=g.Players[0]; var b=g.Players[1];
        if (test=="light" || test=="heavy" || test=="throw" || test=="parry" || test=="revelation" || test=="serpent")
        {
            b.X=test=="serpent" ? 628 : 492; b.Y=638; b.Face=1; b.Ground=g.Arena.Platforms[1];
        }
        if (test=="ledge") { a.X=160; a.Y=650; a.Ground=null; a.Recovered=true; a.Jumps=2; }
        if (test=="revelation") a.Meter=100;
        int i=0;
        foreach (var line in File.ReadLines("Assets/Tests/EditMode/baseline.csv"))
        {
            var row=line.Split(',');
            if (row[0]!=test) continue;
            int end=int.Parse(row[1]);
            for (;i<=end;i++)
            {
                Command c=default,q=default;
                switch (test)
                {
                    case "run": c.X=i<85 ? 1 : 0; break;
                    case "jump": c.Jump=i==0 || i==29; c.X=i<45 ? 1 : 0; break;
                    case "parry": q.Guard=i<14; goto case "light";
                    case "light": c.Light=i<48; break;
                    case "heavy": c.Heavy=i<24; c.Y=-1; break;
                    case "throw": c.Grab=i==0; break;
                    case "serpent": c.Special=i==0; break;
                    case "recovery": c.Special=i==0 || i==42; c.Y=-1; c.X=1; break;
                    case "ledge": c.Jump=i==3; break;
                    case "revelation": c.Revelation=i==0; break;
                    case "tablet": if (i==0) { c.Special=true; c.Y=1; } break;
                    case "dodge": if (i==0) { c.Guard=true; c.X=1; } break;
                }
                g.Step(c,q);
            }
            int column=2;
            void Check(double value)
            {
                double expected=double.Parse(row[column],CultureInfo.InvariantCulture);
                Assert.That(value,Is.EqualTo(expected).Within(1e-7),$"{test} frame {end} column {column}");
                column++;
            }
            Check(g.Tick); Check(g.Stop); Check(g.Cinematic); Check(g.Shots.Count); Check(g.Arena.Platforms.Count);
            foreach (var f in g.Players)
            {
                Check(f.X); Check(f.Y); Check(f.VX); Check(f.VY); Check(f.Damage); Check(f.Meter);
                Check(f.Shield); Check(f.Stun); Check(f.Invincible); Check(f.Cool); Check(f.Ledge);
                Check(f.Jumps); Check(f.Recovered ? 1 : 0); Check(g.Arena.Platforms.IndexOf(f.Ground));
            }
        }
        Assert.Greater(i,0);
    }

    [Test]
    public void SweptShelfAndDrop()
    {
        var g=new Match(new MosesKit());
        var f=g.Players[0]; f.X=510; f.Y=507; f.VY=20; f.Ground=null; f.Recovered=true;
        g.Step(default,default(Command));
        Assert.AreEqual("shelf",f.Ground.Key);
        Assert.IsFalse(f.Recovered);
        g.Step(new Command{Y=1},default(Command));
        Assert.IsNull(f.Ground);
        for (int i=0;i<40;i++) g.Step(default,default(Command));
        Assert.AreEqual("bank",f.Ground.Key);
    }

    [Test]
    public void SwarmAndWall()
    {
        var g=new Match(new MosesKit());
        g.Step(new Command{Special=true,X=1},new Command{Special=true,Y=1});
        for (int i=0;i<24;i++) g.Step(default,default(Command));
        Assert.AreEqual(7,g.Shots.FindAll(s=>s.Kind==Move.Locust).Count);
        var wall=g.Shots[0];
        Assert.IsTrue(Hitboxes.Blocked(wall,new Shot{X=wall.X+100,Y=wall.Y,VX=200},55));
    }

    [Test]
    public void GroundedResistanceAndStartupInterruption()
    {
        double Launch(bool ground)
        {
            var g=new Match(new MosesKit());
            var b=g.Players[1]; b.X=470; b.Y=638; b.Ground=ground ? g.Arena.Platforms[1] : null;
            b.VY=ground ? 0 : -2;
            g.Step(new Command{Light=true},new Command{Special=true});
            for (int i=0;i<2;i++) g.Step(default,default(Command));
            Assert.IsFalse(b.Casting);
            return b.VX;
        }
        Assert.That(Launch(true)/Launch(false),Is.EqualTo(.86).Within(1e-8));
    }
}
