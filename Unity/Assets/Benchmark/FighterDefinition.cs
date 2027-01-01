using UnityEngine;

namespace Covenant
{
    [CreateAssetMenu(menuName="Covenant/Moses")]
    public sealed class FighterDefinition : ScriptableObject
    {
        public MosesKit kit=new MosesKit();
        public GameObject model;
        public Texture2D albedo;
        public bool stylized;
        public GameObject stylizedModel;
        public Texture2D costumePalette;
        public Shader inkShader;
    }
}
