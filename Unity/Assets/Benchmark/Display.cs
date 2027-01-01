using UnityEngine;
using static Covenant.Art;

namespace Covenant
{
    public sealed class Display
    {
        GUIStyle style;
        static readonly Color Ivory=new Color(1,.946f,.81f);
        static void Panel(float x,float y,float w,float h,Color color)
        {
            GUI.color=color;
            GUI.DrawTexture(new Rect(x,y,w,h),Texture2D.whiteTexture);
            GUI.color=Color.white;
        }
        void Text(float x,float y,float w,float h,string text,int size,Color color,TextAnchor align=TextAnchor.MiddleCenter)
        {
            style.fontSize=size; style.alignment=align; style.normal.textColor=color;
            GUI.Label(new Rect(x,y,w,h),text,style);
        }
        void Card(Fighter f,int level)
        {
            var color=Team(f.Slot);
            float x=f.Slot==0 ? 36 : 1084;
            Panel(x,28,320,86,Ink);
            Panel(x,28,4,86,color);
            Text(x+19,35,174,24,f.Slot==0 ? "P1    /    MOSES" : level>0 ? $"CPU {level}    /    MOSES" : "PRACTICE    /    MOSES",15,color,TextAnchor.MiddleLeft);
            Text(x+185,31,116,55,$"{Mathf.FloorToInt((float)f.Damage)}%",37,f.Damage>=100 ? Coral:Ivory,TextAnchor.MiddleRight);
            for (int i=0;i<3;i++) Panel(x+20+20*i,68,14,8,i<f.Stocks ? Ivory : Color.gray);
            Text(x+78,60,108,25,f.Meter>=100 ? "REVELATION" : $"{(int)f.Meter}%   R E V",13,f.Meter>=100 ? Gold : color);
            Panel(x+19,91,282,6,new Color(.18f,.23f,.27f));
            Panel(x+19,91,(float)f.Meter*2.82f,6,f.Meter>=100 ? Gold : color);
        }

        static Vector2 ScreenPoint(Camera lens,Vector3 point)
        {
            var v=lens.WorldToViewportPoint(point);
            return new Vector2(v.x*1440,(1-v.y)*810);
        }
        static void Outline(Camera lens,Box box,Color color)
        {
            var a=ScreenPoint(lens,Point(box.X-box.HalfWidth,box.Y-box.HalfHeight));
            var b=ScreenPoint(lens,Point(box.X+box.HalfWidth,box.Y+box.HalfHeight));
            Panel(a.x,a.y,b.x-a.x,2,color); Panel(a.x,b.y,b.x-a.x,2,color);
            Panel(a.x,a.y,2,b.y-a.y,color); Panel(b.x,a.y,2,b.y-a.y,color);
        }
        public void Draw(Match g,Camera lens,bool paused,bool boxes)
        {
            style??=new GUIStyle(GUI.skin.label){fontStyle=FontStyle.Bold};
            var matrix=GUI.matrix;
            GUI.matrix=Matrix4x4.Scale(new Vector3(Screen.width/1440f,Screen.height/810f,1));
            foreach (var f in g.Players)
            {
                Card(f,g.Cpu.Level);
                if (!f.Alive) continue;
                var at=ScreenPoint(lens,Point(f.X,f.Y-g.Kit.size-23));
                float x=Mathf.Clamp(at.x,42,1398),y=Mathf.Clamp(at.y,60,759);
                Panel(x-30,y-11,60,22,Ink);
                Text(x-30,y-11,60,22,f.Slot==0 ? "P1":"CPU",14,Team(f.Slot));
                if (f.Guard>0) Panel(x-30,y+11,(float)f.Shield*.6f,4,Cyan);
                if (f.Pose>0 && f.Action>=Move.Serpent && f.Ultimate==0)
                {
                    Panel(x-94,y-40,188,25,Ink);
                    Text(x-94,y-40,188,25,g.Kit.For(f.Action).name,15,Ivory);
                }
                if (!boxes) continue;
                Outline(lens,Hitboxes.Body(f,g.Kit.size),Cyan);
                if (f.Strike!=null && f.Strike.Age>=f.Strike.Data.startup)
                    Outline(lens,Hitboxes.Staff(f,f.Strike,g.Kit.size),Coral);
            }
            if (boxes) foreach (var s in g.Shots) Outline(lens,Hitboxes.Projectile(s),Gold);
            bool warning=g.Tick>=1260 && g.Tick<1920;
            Panel(560,28,320,52,Ink);
            Text(560,30,320,26,warning ? (g.Tick<1560 ? "THE SEA IS RETURNING" : "THE CROSSING BREAKS") : "RED SEA CROSSING",18,Gold);
            Text(560,55,320,18,warning ? (g.Tick<1560 ? $"BREAK IN  {(1619-g.Tick)/60}" : "RIDE THE RISING STONE") : "E X O D U S    1 4",12,Ivory);
            if (g.Cinematic>0)
            {
                Panel(0,625,1440,185,Ink);
                Text(0,650,1440,32,"R E V E L A T I O N",21,Gold);
                Text(0,685,1440,72,g.Kit.tide.name,48,Ivory);
            }
            else if (!paused && !g.Finished)
            {
                Panel(425,761,590,32,Ink);
                Text(425,761,590,32,"ESC   Pause & controls        [  ]   CPU level        R   Restart        H   Hitboxes",15,Ivory);
            }
            if (paused || g.Finished)
            {
                Panel(0,0,1440,810,new Color(.01f,.025f,.06f,.64f));
                Panel(382,174,676,462,Ink); Panel(382,174,676,3,Gold);
                Text(382,206,676,62,g.Finished ? (g.Players[0].Stocks==g.Players[1].Stocks ? "Draw" :
                    g.Players[0].Stocks>0 ? "Victory" : "Defeat") : "Crossing paused",40,Ivory);
                Text(382,277,676,35,"A D   Move     W S   Aim     Space   Jump     Shift   Guard / dodge",18,Cyan);
                Text(382,317,676,35,"J   Light     K   Charge     L   Special     U   Throw     I   Revelation",18,Ivory);
                Text(382,357,676,35,"Pad     A   Jump     X   Light     Y   Heavy     B   Special",18,Cyan);
                Text(382,397,676,35,"LB   Guard     RB   Throw     RT   Revelation     View   Restart",18,Ivory);
                Text(382,449,676,35,$"[  ]   CPU level   {g.Cpu.Level}     /     0   Stationary     F   Fill meter",18,Gold);
                Text(382,500,676,35,"W + L   Recover     S   Drop through     H   Show hitboxes",18,Ivory);
                Text(382,562,676,36,g.Finished ? "R / View   Play again" : "Esc / Start   Resume        R   Restart",21,Gold);
            }
            GUI.matrix=matrix;
        }
    }
}
