Shader "Covenant/Crossing"
{
    Properties {
        [MainTexture] _BaseMap("Albedo", 2D) = "white" {}
        [MainColor] _BaseColor("Tint", Color) = (1,1,1,1)
        _Rim("Rim",Color) = (0.18,0.09,0.04,1)
        _Lit("Lighting",Float) = 0
        _Flash("Hit",Float) = 0
        _Depth("Depth",Int) = 1
        _Feather("Tide falloff",Float) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Blend SrcAlpha OneMinusSrcAlpha
            ZWrite [_Depth]
            Cull Off
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            TEXTURE2D(_BaseMap);
            SAMPLER(sampler_BaseMap);
            CBUFFER_START(UnityPerMaterial)
                float4 _BaseMap_ST;
                half4 _BaseColor, _Rim;
                half _Lit, _Flash, _Feather;
            CBUFFER_END
            struct Vertex { float4 pos:POSITION; float2 uv:TEXCOORD0; float3 normal:NORMAL; };
            struct Varyings { float4 pos:SV_POSITION; float2 uv:TEXCOORD0; half3 normal:TEXCOORD1; };
            Varyings vert(Vertex v)
            {
                Varyings o;
                o.pos=TransformObjectToHClip(v.pos.xyz);
                o.uv=TRANSFORM_TEX(v.uv,_BaseMap);
                o.normal=TransformObjectToWorldNormal(v.normal);
                return o;
            }
            half4 frag(Varyings i):SV_Target
            {
                half4 base=SAMPLE_TEXTURE2D(_BaseMap,sampler_BaseMap,i.uv)*_BaseColor;
                if (_Lit>0.5)
                {
                    half3 n=normalize(i.normal);
                    half key=saturate(dot(n,half3(-.42,.72,-.55)));
                    half edge=pow(1-saturate(abs(n.z)),3);
                    base.rgb=base.rgb*(half3(.50,.54,.63)+key*half3(1.1,1,.84))
                        +_Rim.rgb*(edge*.7+saturate(dot(n,half3(.58,.72,.35)))*.26);
                    base.rgb=lerp(base.rgb,half3(1,.92,.72),_Flash);
                }
                if (_Feather>0.5)
                {
                    float2 uv=(i.uv-_BaseMap_ST.zw)/_BaseMap_ST.xy;
                    base.a*=smoothstep(0,.22,min(uv.x,1-uv.x))*smoothstep(0,.55,uv.y)*.84;
                }
                return base;
            }
            ENDHLSL
        }
    }
}
