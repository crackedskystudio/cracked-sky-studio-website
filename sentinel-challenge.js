/* Static, synthetic examples; no input fields, uploads, requests or telemetry. */
(function(){
"use strict";
const examples=[
{id:"craft",label:"Small business",task:"Draft a friendly email explaining a delayed customer order.",fields:[
["Customer name","Jordan Sample",true,"Use a neutral greeting; the customer's identity is not needed to draft the email."],
["Customer email","jordan@example.test",true,"The AI can draft the message without the recipient’s email address."],
["Home address","123 Example Lane, Exampleville",true,"A street address is unnecessary to explain a two-day delay."],
["Product","Handmade candle set",false,"The item helps the recipient understand which order is delayed."],
["Delay","2 days — supplies delayed",false,"The timeframe and reason are central to the requested message."]
],output:"Draft a friendly email about a handmade candle set order delayed by two days because supplies are late. Use a neutral greeting and apologize for the inconvenience."},
{id:"admin",label:"Freelance work",task:"Turn a project description into a concise, professional invoice line item.",fields:[
["Client contact","Avery Example",true,"The contact's identity is not needed for the wording of the line item."],
["Client phone","555-0104 (fictional)",true,"A phone number does not affect the invoice description."],
["Internal reference","DEMO-CLIENT-045",true,"Internal identifiers can be added to the finished invoice outside the AI."],
["Service","Product photo editing",false,"The service is what the line item must describe."],
["Quantity","3 photo edits",false,"Quantity is necessary to describe the scope accurately."]
],output:"Write a concise, professional invoice line item for editing three product photos. Keep the wording specific and avoid adding other services."},
{id:"planning",label:"Everyday AI",task:"Create a simple event-planning checklist.",fields:[
["Organizer's name","Riley Example",true,"The checklist doesn't depend on the organizer's identity."],
["Organizer email","riley@example.test",true,"A checklist can be drafted without a contact address."],
["Exact venue address","77 Fictional Crescent",true,"A precise location isn't necessary for a general checklist."],
["Event size","About 30 attendees",false,"Estimated attendance helps scale supplies and tasks."],
["Event type","Community bake sale",false,"The event type determines the relevant planning steps."]
],output:"Create a simple checklist for a community bake sale for about 30 attendees. Include preparation, supplies, setup and cleanup."}
];
function evaluate(example, selected){
 const set=new Set(selected);
 const decisions=example.fields.map((f,i)=>{
  const removed=set.has(i), shouldRemove=f[2];
  return {removed,shouldRemove,correct:removed===shouldRemove,
   verdict:removed===shouldRemove?"correct":shouldRemove?"missed":"unneeded",
   feedback:removed===shouldRemove?(removed?"Correct — you removed it":"Correct — you kept it"):(shouldRemove?"Missed — you kept it; remove it":"Over-removed — you removed it; keep it")};
 });
 const unnecessary=example.fields.filter(f=>f[2]).length, needed=example.fields.length-unnecessary;
 const missed=decisions.filter(d=>d.verdict==="missed").length, overRemoved=decisions.filter(d=>d.verdict==="unneeded").length;
 return {correct:example.fields.length-missed-overRemoved,unnecessary,needed,missed,overRemoved,correctRemoved:unnecessary-missed,correctKept:needed-overRemoved,decisions,verdicts:decisions.map(d=>d.verdict)};
}
function retainedPrompt(example,selected){
 const set=new Set(selected), remaining=example.fields.filter((f,i)=>!set.has(i));
 return example.task+"\n\n"+(remaining.length?remaining.map(f=>f[0]+": "+f[1]).join("\n"):"[No details retained]");
}
if(typeof module!=="undefined"&&module.exports){module.exports={examples,evaluate,retainedPrompt};return}
const root=document.getElementById("challenge");if(!root)return;
const qs=s=>root.querySelector(s), qsa=s=>Array.from(root.querySelectorAll(s));
const fields=qs("#sl-fields"), task=qs("#sl-task"), result=qs("#sl-result"), placeholder=qs("#sl-placeholder"), reasons=qs("#sl-reasons"), prompt=qs("#sl-minimized"), userPrompt=qs("#sl-user-prompt"), summary=qs("#sl-summary"), feedback=qs("#sl-feedback"), removeScore=qs("#sl-remove-score"), keepScore=qs("#sl-keep-score"), reveal=qs("#sl-reveal"), next=qs("#sl-next"), retry=qs("#sl-retry"), count=qs("#sl-count"), resultTitle=qs("#sl-result-title"), resultsActions=qs("#sl-results-actions");
let index=0, selected=new Set(), revealed=false;
function el(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
function render(){
 const ex=examples[index];selected=new Set();revealed=false;result.hidden=true;placeholder.hidden=false;resultsActions.hidden=true;next.hidden=true;retry.hidden=true;reveal.hidden=false;reveal.disabled=false;fields.replaceChildren();task.textContent=ex.task;count.textContent="0 marked for removal";resultTitle.textContent="Your result";
 qsa("[data-sl-scenario]").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
 ex.fields.forEach((f,i)=>{
  const b=el("button","","sl-token");b.type="button";b.setAttribute("aria-pressed","false");
  const div=el("span");div.append(el("small",f[0]),el("strong",f[1]));b.append(div);
  b.addEventListener("click",()=>{if(revealed)return;selected.has(i)?selected.delete(i):selected.add(i);b.setAttribute("aria-pressed",String(selected.has(i)));count.textContent=selected.size+" marked for removal"});
  fields.append(b);
 });
}
function showResult(){
 if(revealed)return;revealed=true;
 const ex=examples[index], score=evaluate(ex,[...selected]);
 summary.textContent=score.correct+" of "+ex.fields.length+" decisions correct";
 summary.dataset.perfect=String(score.correct===ex.fields.length);
 removeScore.textContent=score.correctRemoved+" / "+score.unnecessary;
 keepScore.textContent=score.correctKept+" / "+score.needed;
 feedback.textContent=score.correct===ex.fields.length?"Nice work! You removed the unnecessary details and retained the information needed for this task.":"Unnecessary details left in: "+score.missed+". Needed details removed: "+score.overRemoved+". See what your choices changed below.";
 userPrompt.textContent=retainedPrompt(ex,[...selected]);prompt.textContent=ex.output;
 reasons.replaceChildren();
 ex.fields.forEach((f,i)=>{
  const d=score.decisions[i], li=el("li");
  li.dataset.verdict=d.verdict;
  const title=el("b",f[0]);
  const outcome=el("span",d.feedback,d.correct?"sl-correct":"sl-incorrect");
  li.append(title,outcome,document.createTextNode(f[3]));reasons.append(li);
  const b=fields.children[i];b.disabled=true;b.dataset.verdict=d.verdict;b.firstElementChild.append(el("small",d.feedback,d.correct?"sl-correct":"sl-incorrect"));
 });
 placeholder.hidden=true;result.hidden=false;reveal.hidden=true;resultsActions.hidden=false;retry.hidden=false;next.hidden=false;
 summary.focus({preventScroll:true});resultTitle.scrollIntoView({behavior:"instant",block:"start"});
}
qsa("[data-sl-scenario]").forEach((b,i)=>b.addEventListener("click",()=>{index=i;render()}));
reveal.addEventListener("click",showResult);
retry.addEventListener("click",()=>{render();fields.firstElementChild.focus()});
next.addEventListener("click",()=>{index=(index+1)%examples.length;render();fields.firstElementChild.focus()});
render();
})();
