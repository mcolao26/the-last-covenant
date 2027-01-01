using System.Collections.Generic;
using UnityEngine;
using static UnityEngine.Mathf;
using static Covenant.Art;

namespace Covenant
{
    // The FBX contains bind poses and skin weights only. All offsets are visual.
    public sealed class MosesView
    {
        sealed class Joint
        {
            public Transform Bone;
            public Quaternion Rest;
            public Joint(Transform t) { Bone=t; Rest=t.localRotation; }
            public void Aim(Transform child,Vector3 direction)
            {
                Bone.localRotation=Rest;
                Bone.rotation=Quaternion.FromToRotation(child.position-Bone.position,direction)*Bone.rotation;
            }
            public void Local(Vector3 axis,float angle)
            {
                Bone.localRotation=Quaternion.AngleAxis(angle,Bone.parent.InverseTransformDirection(axis))*Rest;
            }
        }
        readonly Dictionary<string,Joint> joints=new Dictionary<string,Joint>();
        readonly Transform root,body,staff,shadow,guard,gem;
        readonly Material skin;
        readonly bool stylized;
        readonly TrailRenderer trail;
        readonly string near,far;
        readonly Quaternion correction;
        float stride,run,bend,reach,staffAngle,jump,crouch,yaw;
        Vector3 lastPosition;
        public Transform Root=>root;

        public MosesView(Art art,FighterDefinition definition,int slot)
        {
            root=art.Node(slot==0 ? "Moses" : "Opponent");
            stylized=definition.stylized;
            body=Object.Instantiate(stylized ? definition.stylizedModel : definition.model,root).transform;
            var renderer=body.GetComponentInChildren<SkinnedMeshRenderer>();
            renderer.updateWhenOffscreen=true;
            if (stylized)
            {
                skin=art.Own(new Material(definition.inkShader));
                skin.mainTexture=definition.costumePalette;
                skin.SetFloat("_Costume",slot);
            }
            else
            {
                skin=art.Paint(slot==0 ? Color.white : new Color(1f,.81f,.76f),true,definition.albedo);
                skin.SetColor("_Rim",Team(slot)*.63f);
            }
            renderer.sharedMaterial=skin;
            foreach (var bone in body.GetComponentsInChildren<Transform>())
                joints[bone.name]=new Joint(bone);
            var palm=joints["PalmA"].Bone;
            var hip=joints["Hips"].Bone;
            // Correct the FBX forward axis using the wrist's offset from the hips.
            correction=Quaternion.Euler(0,palm.position.z>hip.position.z ? 180 : 0,0);
            body.rotation=correction;
            near=palm.position.x<hip.position.x ? "A":"B";
            far=near=="A" ? "B":"A";
            float modelHeight=(joints["Head"].Bone.position.y-body.position.y)/(stylized ? 65f/106f : .84f);
            body.localScale*=((float)definition.kit.size/100)/modelHeight;
            var gold=art.Paint(Gold,true);
            var glow=art.Paint(Team(slot)*1.4f);
            staff=art.Node("Olive staff",root);
            if (stylized) staff.localScale=new Vector3(1.18f,.94f,1.18f);
            var shaft=art.Shape(PrimitiveType.Cylinder,staff,art.Paint(new Color(.51f,.25f,.11f),true),new Vector3(.046f,.64f,.046f));
            shaft.localPosition=Vector3.up*.16f;
            for (int i=0;i<5;i++)
            {
                var band=art.Shape(PrimitiveType.Cylinder,staff,gold,new Vector3(.063f,.023f,.063f));
                band.localPosition=Vector3.up*new[]{-.45f,-.09f,.095f,.69f,.78f}[i];
            }
            var hook=art.Line(staff,gold,.047f,15);
            for (int i=0;i<15;i++)
            {
                float angle=PI-i*.34f;
                hook.SetPosition(i,new Vector3(.088f+.088f*Cos(angle),.786f+.115f*Sin(angle),0));
            }
            gem=art.Shape(PrimitiveType.Sphere,staff,glow,Vector3.one*.08f);
            gem.localPosition=new Vector3(.09f,.795f,0);
            trail=gem.gameObject.AddComponent<TrailRenderer>();
            trail.sharedMaterial=art.Paint(new Color(Team(slot).r,Team(slot).g,Team(slot).b,.59f),false,null,true);
            trail.time=.12f; trail.startWidth=.119f; trail.endWidth=.004f;
            trail.minVertexDistance=.025f; trail.emitting=false;
            shadow=art.Shape(PrimitiveType.Sphere,root,art.Paint(new Color(.012f,.027f,.05f,.7f),false,null,true),
                new Vector3(.88f,.035f,.49f));
            var ring=art.Ring(shadow,glow,.014f);
            ring.transform.localRotation=Quaternion.Euler(90,0,0);
            ring.transform.localScale=Vector3.one*.52f;
            guard=art.Ring(root,glow,.035f).transform;
            guard.localPosition=new Vector3(0,.57f,-.28f);
            guard.localScale=Vector3.one*.76f;
        }

        public void Draw(Match match,Fighter f,float alpha,float dt)
        {
            root.gameObject.SetActive(f.Alive);
            if (!f.Alive) return;
            var point=Point(f.X,f.Y,-f.Slot*.024f);
            root.position=Vector3.Distance(lastPosition,point)>1.2f ? point : Vector3.Lerp(lastPosition,point,alpha);
            shadow.gameObject.SetActive(f.Ground!=null);
            if (f.Ground!=null) shadow.rotation=Quaternion.Euler(0,0,-Atan2((float)f.Ground.Rise,(float)f.Ground.Width)*Rad2Deg);
            guard.gameObject.SetActive(f.Guard>0 || f.Dodge>0);
            skin.SetFloat("_Flash",f.Blink>2 ? .67f : f.Invincible>0 ? .12f : 0);
            float t=match.Tick+alpha;
            float poseClock=t+(match.Cinematic>0 ? (match.Kit.cinematic-match.Cinematic) : 0);
            float ease=1-Exp(-dt*19);
            stride+=dt*(6+Abs((float)f.VX)*1.3f);
            run=Lerp(run,f.Ground==null || f.Stun>0 ? 0 : Clamp01(Abs((float)f.VX)/6.76f),ease);
            jump=Lerp(jump,f.Ground==null ? 1 : 0,ease);
            float swing=Sin(stride)*run, lift=Max(0,Sin(stride*2))*run;
            bool cast=f.Pose>0 && f.Action>=Move.Serpent;
            float aim=6+Sin(t*.065f)*3, thrust=0, lean=0;
            bool striking=false;
            if (f.Hold>0) { aim=-64; lean=-13; thrust=-.4f; }
            else if (f.Cool>0 && f.Action>=Move.Light && f.Action<=Move.Throw)
            {
                var data=match.Kit.For(f.Action);
                float age=t-f.Started+1;
                float wind=SmoothStep(0,1,age/data.startup);
                float contact=SmoothStep(0,1,(age-data.startup+1.65f)/2.1f);
                float returnToRest=SmoothStep(0,1,(age-data.startup-data.span*.52f)/7);
                float angle=f.Direction<0 ? -8 : f.Direction>0 ? (f.Ground==null ? 156 : 117) : 90;
                aim=Lerp(Lerp(9,-61,wind),angle,contact);
                aim=Lerp(aim,9,returnToRest);
                thrust=Lerp(-.42f*wind,1,contact)*(1-returnToRest);
                lean=Lerp(-12*wind,17,contact)*(1-returnToRest);
                striking=age>=data.startup-1 && age<=data.startup+data.span;
            }
            else if (cast)
            {
                float age=t-f.Started;
                thrust=Sin(PI*Clamp01(age/match.Kit.For(f.Action).pose));
                bool raised=f.Action==Move.Tide || f.Action==Move.Pillar;
                aim=raised ? 6 : f.Action==Move.Tablets ? 137 : Lerp(-45,88,SmoothStep(0,1,(age-3)/5));
                if (raised) thrust=1;
                lean=raised ? -10 : 10*thrust;
                striking=true;
            }
            if (f.Stun>0) { aim=-66; lean=-27; thrust=-.5f; }
            if (f.Ledge>0) { aim=36; thrust=.82f; }
            if (f.Guard>0) { aim=28; thrust=.4f; }
            crouch=Lerp(crouch,f.Guard>0 || f.Dodge>0 || f.Hold>0 ? 1 : 0,ease);
            bend=Lerp(bend,lean+run*11+crouch*16,ease);
            reach=Lerp(reach,thrust,1-Exp(-dt*38));
            staffAngle=Lerp(staffAngle,aim,1-Exp(-dt*(striking ? 83 : 46)));
            yaw=LerpAngle(yaw,(stylized ? -36 : -53)*f.Face,ease);
            body.rotation=Quaternion.Euler(0,yaw,0)*correction;
            body.localPosition=Vector3.up*(lift*.038f-crouch*.068f+.008f*Sin(poseClock*.076f));
            Vector3 axis=Vector3.back*f.Face;
            joints["Chest"].Local(axis,bend);
            joints["Head"].Local(axis,-bend*.56f);
            joints["Mantle"].Local(axis,run*15+Sin(poseClock*.089f)*3+5*jump);
            joints["Leg"+near].Local(axis,-swing*33-jump*27-crouch*20);
            joints["Leg"+far].Local(axis,swing*33+jump*8-crouch*21);
            joints["Knee"+near].Local(axis,Max(0,swing)*38+jump*43+crouch*44);
            joints["Knee"+far].Local(axis,Max(0,-swing)*38+jump*35+crouch*41);
            joints["Arm"+far].Local(axis,-swing*34+reach*28-crouch*23);
            joints["Elbow"+far].Local(axis,-38-jump*16);
            float raise=(cast && (f.Action==Move.Tide || f.Action==Move.Pillar)) || f.Ledge>0 ? 1 : 0;
            if (f.Action==Move.Tide && match.Cinematic>0) raise*=SmoothStep(0,1,(match.Kit.cinematic-match.Cinematic)/30f);
            var elbow=joints["Elbow"+near];
            var hand=joints["Palm"+near].Bone;
            Vector3 forward=new Vector3(f.Face,0,-.23f);
            Vector3 upper=forward*((stylized ? .83f : .48f)+reach*.43f-.19f*swing)+Vector3.up*(-.92f+.94f*reach+.53f*raise);
            Vector3 lower=forward+Vector3.up*(.06f+.88f*raise-.31f*f.Direction*Max(reach,0));
            joints["Arm"+near].Aim(elbow.Bone,upper);
            elbow.Aim(hand,lower);
            staff.position=hand.position+(hand.position-elbow.Bone.position)*.31f;
            if (stylized) staff.position+=Vector3.back*.035f;
            staff.rotation=Quaternion.Euler(0,f.Face<0 ? 180 : 0,-staffAngle);
            gem.localScale=Vector3.one*(.078f+.075f*(f.Hold/56f)+(cast ? .04f : 0));
            trail.emitting=striking && dt>0;
        }
        public void Snapshot(Fighter f) => lastPosition=Point(f.X,f.Y,-f.Slot*.024f);
    }
}
