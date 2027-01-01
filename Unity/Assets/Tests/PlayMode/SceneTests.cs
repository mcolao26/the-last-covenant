using System.Collections;
using Covenant;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.SceneManagement;
using UnityEngine.TestTools;

public sealed class SceneTests
{
    [UnityTest]
    public IEnumerator LoadsRigAndRunsTicks()
    {
        yield return SceneManager.LoadSceneAsync("Crossing");
        var b=Object.FindFirstObjectByType<Benchmark>();
        Assert.NotNull(b);
        Assert.AreEqual(JsonUtility.ToJson(new MosesKit()),JsonUtility.ToJson(b.fighter.kit));
        int tick=b.Game.Tick;
        yield return new WaitForSecondsRealtime(.15f);
        Assert.Greater(b.Game.Tick,tick);
        Assert.IsTrue(b.fighter.stylized);
        for (int slot=0;slot<b.Models.Length;slot++)
        {
            var model=b.Models[slot];
            var mesh=model.Root.GetComponentInChildren<SkinnedMeshRenderer>();
            Assert.AreEqual("Covenant/MosesInk",mesh.sharedMaterial.shader.name);
            Assert.AreEqual(slot,mesh.sharedMaterial.GetFloat("_Costume"));
            Assert.GreaterOrEqual(mesh.bones.Length,12);
            Assert.IsNotNull(mesh.sharedMaterial.mainTexture);
            Assert.IsNotNull(model.Root.GetComponentInChildren<TrailRenderer>());
            Assert.That(mesh.bounds.size.y,Is.InRange(.8f,1.8f));
        }
        Assert.IsNotNull(Resources.Load<AudioClip>("hit"));
        b.Restart();
        b.Step(new Command{Special=true},default(Command));
        for (int i=0;i<6;i++) b.Step(default,default(Command));
        b.Render(1,.016f);
        Assert.AreEqual(1,b.Game.Shots.Count);
        Assert.IsNotNull(GameObject.Find("Serpent"));
        b.Restart();
        b.Step(new Command{Y=-1,Special=true},default(Command));
        Assert.Less(b.Game.Players[0].VY,-20);
        yield return null;
        foreach (var r in Object.FindObjectsByType<Renderer>(FindObjectsSortMode.None))
        {
            Assert.IsTrue(r.transform.IsChildOf(b.transform),r.name+" leaked across restart");
            Assert.IsNotNull(r.sharedMaterial,r.name);
        }
    }

}

public sealed class InputTests : InputTestFixture
{
    [Test]
    public void VirtualGamepadAndKeyboardDriveMotor()
    {
        var match=new Match(new MosesKit());
        var pad=InputSystem.AddDevice<Gamepad>();
        var keys=InputSystem.AddDevice<Keyboard>();
        var adapter=new Covenant.PlayerInput();
        Set(pad.leftStick,Vector2.right);
        Press(keys.spaceKey);
        adapter.Read();
        var command=adapter.Sample(match);
        Assert.IsTrue(command.Jump);
        Assert.AreEqual(1,command.X);
        match.Step(command,default(Command));
        Assert.Greater(match.Players[0].X,390);
        Assert.Less(match.Players[0].Y,638);
        Release(keys.spaceKey);
        Set(pad.leftStick,Vector2.up);
        Press(pad.buttonEast);
        adapter.Read();
        match.Step(adapter.Sample(match),default(Command));
        Assert.IsTrue(match.Players[0].Recovered);
    }
}
