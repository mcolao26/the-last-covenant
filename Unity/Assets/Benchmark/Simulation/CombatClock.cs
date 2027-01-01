using System;

namespace Covenant
{
    // Carries fractional ticks across renders. Match.Step owns freezes and cinematic time.
    public sealed class CombatClock
    {
        double pending;
        public float Alpha => (float)pending;
        public int Advance(double seconds)
        {
            pending+=Math.Clamp(seconds,0,.085)*Match.Hz;
            int ticks=(int)Math.Floor(pending+1e-10);
            pending=Math.Max(0,pending-ticks);
            return ticks;
        }
    }
}
