using System;
using UnityEngine;

namespace Covenant
{
    public sealed class Benchmark : MonoBehaviour
    {
        public FighterDefinition fighter;
        public Camera lens;
        [Range(0,9)] public int cpuLevel=5;
        public Match Game {get;private set;}
        public bool Paused {get;private set;}
        public bool Reviewing {get;private set;}
        public readonly MosesView[] Models=new MosesView[2];
        readonly PlayerInput input=new PlayerInput();
        readonly Display hud=new Display();
        CameraRig cameraRig;
        SeaView sea;
        Art art;
        SoundBank sound;
        Effects effects;
        CombatClock clock;
        bool boxes;

        void Awake()
        {
            Application.targetFrameRate=120;
            sound=new SoundBank(gameObject);
            Restart();
#if UNITY_STANDALONE && !UNITY_EDITOR
            if (Array.IndexOf(Environment.GetCommandLineArgs(),"-crossingReview")>=0)
            {
                Application.runInBackground=true;
                Reviewing=true;
                gameObject.AddComponent<PlayerReview>();
            }
#endif
        }

        public void Restart()
        {
            if (art!=null)
            {
                art.Root.gameObject.SetActive(false);
                Destroy(art.Root.gameObject);
                art.Dispose();
            }
            Paused=false; clock=new CombatClock(); input.Clear();
            Game=new Match(fighter.kit);
            Game.Cpu.Level=cpuLevel;
            var world=new GameObject("Crossing").transform;
            world.SetParent(transform,false);
            art=new Art(world);
            cameraRig=new CameraRig(lens);
            sea=new SeaView(art);
            effects=new Effects(art,Game);
            Game.Feedback+=sound.Play;
            Game.Feedback+=effects.Impact;
            Game.Feedback+=cameraRig.OnCue;
            for (int i=0;i<2;i++)
            {
                Models[i]=new MosesView(art,fighter,i);
                Models[i].Snapshot(Game.Players[i]);
            }
            Render(1,.1f);
        }
        void OnDestroy() => art?.Dispose();

        void Update()
        {
            if (Reviewing) return;
            input.Read();
            if (input.Restart) { Restart(); return; }
            if (input.Pause) { Paused=!Paused; input.Clear(); }
            if (input.Next || input.Previous)
                Game.Cpu.Level=cpuLevel=Mathf.Clamp(cpuLevel+(input.Next ? 1 : -1),0,9);
            if (input.Debug) boxes=!boxes;
            if (input.Fill) Game.Players[0].Meter=100;
            if (Paused || Game.Finished) { input.Clear(); return; }
            double dt=Math.Min(.085,Time.unscaledDeltaTime);
            int ticks=clock.Advance(dt);
            for (int i=0;i<ticks;i++) Step(input.Sample(Game));
            Render(clock.Alpha,(float)dt);
        }

        public void Step(Command command,Command? cpu=null)
        {
            for (int i=0;i<2;i++) Models[i].Snapshot(Game.Players[i]);
            Game.Step(command,cpu);
        }
        public void Render(float alpha,float dt)
        {
            cameraRig.Follow(Game,dt);
            sea.Draw(Game,cameraRig);
            for (int i=0;i<2;i++) Models[i].Draw(Game,Game.Players[i],alpha,dt);
            effects.Draw();
        }
        void OnGUI()
        {
            if (Game!=null && Event.current.type==EventType.Repaint) hud.Draw(Game,lens,Paused,boxes);
        }
    }
}
