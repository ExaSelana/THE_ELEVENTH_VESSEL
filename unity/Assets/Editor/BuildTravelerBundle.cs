using UnityEditor;using UnityEngine;using System.IO;
public static class BuildTravelerBundle{
 [MenuItem("THE ELEVENTH VESSEL/Build Traveler AssetBundle")]
 public static void Build(){
  string dir="Assets/AssetBundles";Directory.CreateDirectory(dir);
  var builds=new[]{new AssetBundleBuild{assetBundleName="hero_traveler.unity3d",assetNames=new[]{"Assets/Prefabs/Traveler.prefab"}}};
  BuildPipeline.BuildAssetBundles(dir,builds,BuildAssetBundleOptions.None,BuildTarget.Android);
  Debug.Log("Traveler bundle built: "+dir+"/hero_traveler.unity3d");
 }
}
