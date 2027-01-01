Shader "Covenant/MosesInk"
{
    Properties
    {
        [MainTexture] _BaseMap ("Costume palette", 2D) = "white" {}
        _Costume ("Costume", Float) = 0
        _Flash ("Hit", Float) = 0
        _Stroke ("Ink width", Float) = 0.012
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        TEXTURE2D(_BaseMap);
        SAMPLER(sampler_BaseMap);
        CBUFFER_START(UnityPerMaterial)
            half _Costume, _Flash, _Stroke;
        CBUFFER_END
        struct Vertex { float4 position:POSITION; float2 uv:TEXCOORD0; float3 normal:NORMAL; };
        struct Pixel { float4 position:SV_POSITION; float2 uv:TEXCOORD0; float3 normal:TEXCOORD1; };
        Pixel surface(Vertex v)
        {
            Pixel o;
            o.position=TransformObjectToHClip(v.position.xyz);
            o.normal=TransformObjectToWorldNormal(v.normal);
            o.uv=v.uv+float2(0,_Costume*.5);
            return o;
        }
        ENDHLSL
        Pass
        {
            Name "Paint"
            Tags { "LightMode"="UniversalForwardOnly" }
            Cull Back
            HLSLPROGRAM
            #pragma vertex surface
            #pragma fragment shade
            half4 shade(Pixel p) : SV_Target
            {
                half3 color=SAMPLE_TEXTURE2D(_BaseMap,sampler_BaseMap,p.uv).rgb;
                if (p.uv.x>=.25)
                {
                    half3 n=normalize(p.normal);
                    half light=dot(n,half3(-.28,.66,-.69));
                    half band=smoothstep(.18,.21,light);
                    half3 shadow=half3(.48,.49,.65);
                    color*=lerp(shadow,half3(1.03,1,.94),band);
                    half edge=smoothstep(.78,.84,dot(n,half3(.65,.74,.13)));
                    color=lerp(color,half3(1,.80,.45),edge*.60);
                }
                return half4(lerp(color,half3(1,.93,.70),_Flash),1);
            }
            ENDHLSL
        }
        Pass
        {
            Name "Ink"
            Tags { "LightMode"="SRPDefaultUnlit" }
            Cull Front
            HLSLPROGRAM
            #pragma vertex shell
            #pragma fragment outline
            Pixel shell(Vertex v)
            {
                Pixel o=surface(v);
                // Bias the expanded shell behind the original surface. Keep fine
                // facial graphics unexpanded so the whites and irises stay clear.
                float width=v.uv.x<.25 ? .0003 : _Stroke;
                float3 ws=TransformObjectToWorld(v.position.xyz)+o.normal*width;
                ws-=GetWorldSpaceNormalizeViewDir(ws)*.016;
                o.position=TransformWorldToHClip(ws);
                return o;
            }
            half4 outline(Pixel p) : SV_Target { return half4(.008,.006,.025,1); }
            ENDHLSL
        }
    }
}
