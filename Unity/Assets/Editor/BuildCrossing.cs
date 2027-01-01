using Covenant;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEditor.Build.Reporting;
using UnityEngine;
using UnityEngine.SceneManagement;

public static class BuildCrossing
{
    const string ScenePath="Assets/Scenes/Crossing.unity";
    [MenuItem("Covenant/Generate benchmark")]
    public static void Generate()
    {
        var definition=AssetDatabase.LoadAssetAtPath<FighterDefinition>("Assets/Moses.asset");
        if (!definition)
        {
            definition=ScriptableObject.CreateInstance<FighterDefinition>();
            definition.stylized=true;
            AssetDatabase.CreateAsset(definition,"Assets/Moses.asset");
        }
        definition.model=Resources.Load<GameObject>("Deliverer");
        definition.albedo=Resources.Load<Texture2D>("Mantle");
        AssignStylizedMoses(definition);
        EditorUtility.SetDirty(definition);
        AssetDatabase.SaveAssets();
        var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
        var camera=new GameObject("Main Camera",typeof(Camera),typeof(AudioListener));
        camera.tag="MainCamera";
        var game=new GameObject("Red Sea Crossing").AddComponent<Benchmark>();
        game.fighter=definition; game.lens=camera.GetComponent<Camera>();
        if (!EditorSceneManager.SaveScene(scene,ScenePath)) throw new System.Exception("Scene save failed");
        EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene(ScenePath,true)};
        Debug.Log("Benchmark generated with "+definition.model.GetComponentInChildren<SkinnedMeshRenderer>().bones.Length+" bones");
    }

    [MenuItem("Covenant/Refresh stylized Moses")]
    public static void RefreshMoses()
    {
        var definition=AssetDatabase.LoadAssetAtPath<FighterDefinition>("Assets/Moses.asset");
        AssignStylizedMoses(definition);
        definition.stylized=true;
        EditorUtility.SetDirty(definition);
        AssetDatabase.SaveAssets();
    }

    static void AssignStylizedMoses(FighterDefinition definition)
    {
        var importer=(TextureImporter)AssetImporter.GetAtPath("Assets/Resources/DelivererPalette.png");
        importer.textureCompression=TextureImporterCompression.Uncompressed;
        importer.mipmapEnabled=false;
        importer.filterMode=FilterMode.Point;
        importer.SaveAndReimport();
        definition.stylizedModel=Resources.Load<GameObject>("MosesInk");
        definition.costumePalette=Resources.Load<Texture2D>("DelivererPalette");
        definition.inkShader=Resources.Load<Shader>("DelivererInk");
        if (!definition.stylizedModel || !definition.costumePalette || !definition.inkShader)
            throw new System.Exception("Stylized Moses asset missing");
    }

    public static void Web()
    {
        var report=BuildPipeline.BuildPlayer(new BuildPlayerOptions {
            scenes=new[]{ScenePath},target=BuildTarget.WebGL,
            locationPathName="Builds/Web",options=BuildOptions.None
        });
        if (report.summary.result!=BuildResult.Succeeded) throw new System.Exception(report.summary.result.ToString());
    }

    [MenuItem("Covenant/Build Windows x64")]
    public static void Windows()
    {
        if (!System.IO.File.Exists(ScenePath)) Generate();
        var report=BuildPipeline.BuildPlayer(new BuildPlayerOptions {
            scenes=new[]{ScenePath},target=BuildTarget.StandaloneWindows64,
            locationPathName="Builds/Windows/Crossing.exe",options=BuildOptions.None
        });
        if (report.summary.result!=BuildResult.Succeeded) throw new System.Exception(report.summary.result.ToString());
    }
}
