using UnityEngine;
[RequireComponent(typeof(Rigidbody2D),typeof(Animator))]
public class TravelerController:MonoBehaviour{
 public float walkSpeed=4.2f,runSpeed=6.4f,dashDistance=2.4f;
 Rigidbody2D rb;Animator anim;Vector2 move,facing=Vector2.right;bool running;
 void Awake(){rb=GetComponent<Rigidbody2D>();anim=GetComponent<Animator>();rb.gravityScale=0;rb.freezeRotation=true;}
 public void SetMove(Vector2 v,bool run=false){move=Vector2.ClampMagnitude(v,1);running=run;if(move.sqrMagnitude>.01f)facing=move.normalized;}
 void FixedUpdate(){rb.linearVelocity=move*(running?runSpeed:walkSpeed);anim.SetFloat("Speed",move.magnitude);anim.SetFloat("MoveX",facing.x);anim.SetFloat("MoveY",facing.y);anim.SetBool("Running",running);}
 public void Attack()=>anim.SetTrigger("Attack");
 public void Dash(){rb.MovePosition(rb.position+facing*dashDistance);anim.SetTrigger("Dash");}
 public void Hurt()=>anim.SetTrigger("Hurt");
 public void Die()=>anim.SetTrigger("Die");
}
