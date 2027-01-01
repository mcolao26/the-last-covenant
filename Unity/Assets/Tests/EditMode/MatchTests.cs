using Covenant;
using NUnit.Framework;

public class MatchTests
{
    [TestCase(30),TestCase(60),TestCase(90),TestCase(144),TestCase(240)]
    public void RenderRateDoesNotChangeGroundTraversal(int fps)
    {
        var game=new Match(new MosesKit());
        var clock=new CombatClock();
        for (int frame=0;frame<fps*2;frame++)
        {
            int ticks=clock.Advance(1.0/fps);
            for (int i=0;i<ticks;i++)
                game.Step(new Command{X=game.Tick<71 ? 1 : 0},default(Command));
        }
        Assert.AreEqual(120,game.Tick);
        Assert.AreEqual(390+71*6.76,game.Players[0].X,.00001);
        Assert.AreEqual(538,game.Players[0].Y);
    }

    [Test]
    public void PerfectGuardReflectsBeforeDamage()
    {
        var game=new Match(new MosesKit());
        var target=game.Players[1];
        target.X=547; target.Y=638; target.Ground=game.Arena.Platforms[1];
        game.Step(new Command { Special=true },default(Command));
        for (int i=0;i<6;i++) game.Step(default,default(Command));
        for (int i=0;i<3;i++) game.Step(default,new Command { Guard=true });
        Assert.AreEqual(1,game.Shots.Count);
        Assert.AreSame(target,game.Shots[0].Owner);
        Assert.That(game.Shots[0].VX,Is.EqualTo(-15.6).Within(1e-8));
        Assert.AreEqual(0,target.Damage);
        for (int i=0;i<8;i++) game.Step(default,default(Command));
        Assert.That(game.Players[0].Damage,Is.EqualTo(15.51).Within(1e-8));
    }

    [Test]
    public void ShiftTransfersHangingFighterAndCarriesRunner()
    {
        var game=new Match(new MosesKit());
        var a=game.Players[0]; var b=game.Players[1];
        a.X=158; a.Y=697; a.Ledge=39; a.LedgeDir=1; a.Hanging=a.Ground; a.Ground=null;
        b.Ground=game.Arena.Platforms[1]; b.X=510; b.Y=638;
        for (int tick=1560;tick<=1920;tick++) game.Arena.Update(tick,game.Players);
        Assert.AreEqual("pinnacle",a.Hanging.Key);
        Assert.AreEqual(461,a.Y,1e-7);
        Assert.AreEqual("channel",b.Ground.Key);
        Assert.AreEqual(588,b.X,1e-7);
        Assert.AreEqual(558,b.Y,1e-7);
    }

    [Test]
    public void BlastRespawnAndFinalStock()
    {
        var game=new Match(new MosesKit());
        var f=game.Players[0];
        for (int stock=3;stock>0;stock--)
        {
            f.Ground=null; f.Y=995;
            game.Step(default,default(Command));
            Assert.AreEqual(stock-1,f.Stocks);
            if (stock==1) break;
            for (int i=0;i<76;i++) game.Step(default,default(Command));
            Assert.AreEqual(112,f.Invincible);
            Assert.AreEqual(208,f.Y);
        }
        Assert.IsTrue(game.Finished);
        int end=game.Tick;
        game.Step(new Command{Jump=true});
        Assert.AreEqual(end,game.Tick);
    }

    [Test]
    public void CpuAndStageStayFiniteThroughAFullShift()
    {
        var g=new Match(new MosesKit());
        for (int i=0;i<3600 && !g.Finished;i++)
        {
            g.Step(default);
            foreach (var f in g.Players)
            {
                Assert.IsFalse(double.IsNaN(f.X+f.Y+f.VX+f.VY));
                if (f.Alive && f.Ground!=null) Assert.Contains(f.Ground,g.Arena.Platforms);
            }
            if (g.Tick>2000) break;
        }
        Assert.IsTrue(g.Tick>2000 || g.Finished);
    }
}
