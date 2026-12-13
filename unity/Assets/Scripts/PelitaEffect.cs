using UnityEngine;
public class PelitaEffect:MonoBehaviour{
 public Light pointLight;public ParticleSystem embers;public float pulseSpeed=2f,pulseAmount=.18f;float baseIntensity;
 void Start(){if(pointLight)baseIntensity=pointLight.intensity;if(embers)embers.Play();}
 void Update(){if(pointLight)pointLight.intensity=baseIntensity+Mathf.Sin(Time.time*pulseSpeed)*pulseAmount;}
}
