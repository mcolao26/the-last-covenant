using UnityEngine.InputSystem;

namespace Covenant
{
    // Poll devices once per rendered frame. Consume edges only on simulation ticks.
    public sealed class PlayerInput
    {
        Command held;
        readonly int[] pending=new int[6];
        readonly Command[] aim=new Command[6];
        public bool Pause,Restart,Fill,Debug,Next,Previous;
        public void Read()
        {
            var k=Keyboard.current;
            var p=Gamepad.current;
            bool Down(Key key)=>k!=null && k[key].isPressed;
            bool Tap(Key key)=>k!=null && k[key].wasPressedThisFrame;
            var stick=p==null ? default : p.leftStick.ReadUnprocessedValue();
            bool left=Down(Key.A)||stick.x<-.46f||p?.dpad.left.isPressed==true;
            bool right=Down(Key.D)||stick.x>.46f||p?.dpad.right.isPressed==true;
            bool up=Down(Key.W)||stick.y>.55f||p?.dpad.up.isPressed==true;
            bool down=Down(Key.S)||stick.y<-.55f||p?.dpad.down.isPressed==true;
            held=new Command {
                X=(right?1:0)-(left?1:0), Y=(down?1:0)-(up?1:0),
                Jump=Down(Key.Space)||p?.buttonSouth.isPressed==true,
                Light=Down(Key.J)||p?.buttonWest.isPressed==true,
                Heavy=Down(Key.K)||p?.buttonNorth.isPressed==true,
                Special=Down(Key.L)||p?.buttonEast.isPressed==true,
                Grab=Down(Key.U)||p?.rightShoulder.isPressed==true,
                Guard=Down(Key.LeftShift)||p?.leftShoulder.isPressed==true,
                Revelation=Down(Key.I)||p?.rightTrigger.isPressed==true
            };
            void Queue(int index,bool press)
            {
                if (press) { pending[index]=8; aim[index]=held; }
            }
            Queue(0,Tap(Key.Space)||p?.buttonSouth.wasPressedThisFrame==true);
            Queue(1,Tap(Key.J)||p?.buttonWest.wasPressedThisFrame==true);
            Queue(2,Tap(Key.K)||p?.buttonNorth.wasPressedThisFrame==true);
            Queue(3,Tap(Key.U)||p?.rightShoulder.wasPressedThisFrame==true);
            Queue(4,Tap(Key.L)||p?.buttonEast.wasPressedThisFrame==true);
            Queue(5,Tap(Key.I)||p?.rightTrigger.wasPressedThisFrame==true);
            Pause=Tap(Key.Escape)||p?.startButton.wasPressedThisFrame==true;
            Restart=Tap(Key.R)||p?.selectButton.wasPressedThisFrame==true;
            Next=Tap(Key.RightBracket);
            Previous=Tap(Key.LeftBracket);
            Fill=Tap(Key.F);
            Debug=Tap(Key.H);
        }

        public void Clear() => System.Array.Clear(pending,0,pending.Length);
        public Command Sample(Match g)
        {
            var c=held;
            if (g.Stop>0 || g.Cinematic>0) return c;
            var f=g.Players[0];
            for (int i=0;i<pending.Length;i++)
            {
                if (pending[i]==0) continue;
                pending[i]--;
                if (f.Stun>0 || f.Cool>=(i==0 ? 23 : 1) || f.Hold>0 || f.Dodge>0 || f.Ultimate>0) continue;
                if (i!=0) { c.X=aim[i].X; c.Y=aim[i].Y; }
                switch (i)
                {
                    case 0: c.Jump=true; break;
                    case 1: c.Light=true; break;
                    case 2: c.Heavy=true; break;
                    case 3: c.Grab=true; break;
                    case 4: c.Special=true; break;
                    case 5: c.Revelation=true; break;
                }
                pending[i]=0;
            }
            return c;
        }
    }
}
