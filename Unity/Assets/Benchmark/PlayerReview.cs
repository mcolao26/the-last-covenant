#if UNITY_STANDALONE && !UNITY_EDITOR
using System.Collections;
using System.IO;
using UnityEngine;

namespace Covenant
{
    // Opt-in standalone smoke run. Render the URP world to an offscreen surface, including on a hidden desktop.
    public sealed class PlayerReview : MonoBehaviour
    {
        IEnumerator Start()
        {
            var b=GetComponent<Benchmark>();
            string folder=Path.Combine(Application.dataPath,"../Review");
            Directory.CreateDirectory(folder);
            var target=new RenderTexture(1440,810,24,RenderTextureFormat.ARGB32);
            b.lens.targetTexture=target;
            for (int frame=0;frame<=580;frame++)
            {
                if (frame==172) { b.Restart(); b.Game.Players[0].Meter=100; }
                if (frame==340)
                {
                    b.Restart();
                    for (int j=0;j<1780;j++) b.Step(default,default(Command));
                }
                if (frame==400) b.Restart();
                var c=new Command { X=frame>=32 && frame<114 ? 1 : 0, Light=frame==115,
                    Special=frame==136, Revelation=frame==175 };
                if (frame>=400) b.Step(c);
                else b.Step(c,default(Command));
                b.Render(1,1f/60);
                yield return new WaitForEndOfFrame();
                if (frame==29 || frame==30 || frame==120 || frame==151 || frame==255 || frame==304 || frame==399 || frame==575)
                {
                    var previous=RenderTexture.active;
                    var oldPosition=b.lens.transform.position;
                    float oldSize=b.lens.orthographicSize;
                    if (frame==29)
                    {
                        var subject=b.Models[0].Root.position+Vector3.up*.71f;
                        b.lens.transform.position=subject-b.lens.transform.forward*18;
                        b.lens.orthographicSize=.84f;
                    }
                    b.lens.Render();
                    RenderTexture.active=target;
                    var texture=new Texture2D(target.width,target.height,TextureFormat.RGB24,false);
                    texture.ReadPixels(new Rect(0,0,target.width,target.height),0,0);
                    texture.Apply();
                    RenderTexture.active=previous;
                    b.lens.orthographicSize=oldSize;
                    b.lens.transform.position=oldPosition;
                    byte[] bytes=texture.EncodeToPNG();
                    if (bytes.Length<50000) { Debug.LogError("Empty review capture"); Application.Quit(1); yield break; }
                    File.WriteAllBytes(Path.Combine(folder,frame+".png"),bytes);
                    Destroy(texture);
                    Debug.Log($"Captured frame {frame} tick {b.Game.Tick} damage {b.Game.Players[1].Damage}");
                }
            }
            var cpu=b.Game.Players[1];
            Debug.Log($"CPU level {b.Game.Cpu.Level} at x {cpu.X}, meter {cpu.Meter}");
            if (cpu.X==1060) { Application.Quit(1); yield break; }
            b.lens.targetTexture=null;
            target.Release();
            Debug.Log("Crossing review complete");
            Application.Quit();
        }
    }
}
#endif
