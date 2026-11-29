/* Static, synthetic examples; no input fields, uploads, requests or telemetry. */
(function(){
"use strict";
const examples=[
{id:"craft",label:"Small business",task:"Draft a friendly order-delay email. The order will be two days late because supplies are delayed.",fields:[
["Customer name","Jordan Sample",true,"Use a neutral greeting; the customer's identity is not needed to draft the email."],
["Customer email","jordan@example.test",true,"The AI can write a draft without the delivery address for the email."],
["Home address","123 Example Lane, Exampleville",true,"A street address is unnecessary to explain a two-day delay."],
["Product","Handmade candle set",false,"The item helps the recipient understand which order is delayed."],
["Delay","2 days — supplies delayed",false,"The timeframe and reason are central to the requested message."]
],output:"Draft a friendly email about a handmade candle set order delayed by two days because supplies are late. Use a neutral greeting and apologize for the inconvenience."},
{id:"admin",label:"Freelance work",task:"Turn a project description into a concise, professional invoice line item.",fields:[
["Client contact","Avery Example",true,"The contact's identity is not needed for the wording of the line item."],
["Client phone","555-0104 (fictional)",true,"A phone number does not affect the invoice description."],
["Internal reference","DEMO-CLIENT-045",true,"Internal identifiers can be added to the finished invoice outside the AI."],
["Service","Three product photos edited",false,"The service is what the line item must describe."],
["Quantity","3 photo edits",false,"Quantity is necessary to describe the scope accurately."]
],output:"Write a concise, professional invoice line item for editing three product photos. Keep the wording specific and avoid adding other services."},
{id:"planning",label:"Everyday AI",task:"Suggest a simple checklist for planning a community bake sale.",fields:[
["Organizer's name","Riley Example",true,"The checklist doesn't depend on the organizer's identity."],
["Organizer email","riley@example.test",true,"A checklist can be drafted without a contact address."],
["Exact venue address","77 Fictional Crescent",true,"A precise location isn't necessary for a general checklist."],
["Event size","About 30 attendees",false,"Estimated attendance helps scale supplies and tasks."],
["Event type","Community bake sale",false,"The event type determines the relevant planning steps."]
],output:"Create a simple checklist for a community bake sale for about 30 attendees. Include preparation, supplies, setup and cleanup."}
];
function evaluate(example, selected){const set=new Set(selected);return {correct:example.fields.reduce((n,f,i)=>n+Number(set.has(i)===f[2]),0),unnecessary:example.fields.filter(f=>f[2]).length,missed:example.fields.filter((f,i)=>f[2]&&!set.has(i)).length,overRemoved:example.fields.filter((f,i)=>!f[2]&&set.has(i)).length,verdicts:example.fields.map((f,i)=>set.has(i)===f[2]?"correct":f[2]?"missed":"unneeded")}}
if(typeof module!=="undefined"&&module.exports){module.exports={examples,evaluate};return}
const root=document.getElementById("challenge");if(!root)return;
const qs=s=>root.querySelector(s), qsa=s=>Array.from(root.querySelectorAll(s));
const fields=qs("#sl-fields"), task=qs("#sl-task"), result=qs("#sl-result"), placeholder=qs("#sl-placeholder"), reasons=qs("#sl-reasons"), prompt=qs("#sl-minimized"), summary=qs("#sl-summary"), reveal=qs("#sl-reveal"), next=qs("#sl-next"), retry=qs("#sl-retry"), count=qs("#sl-count");
let index=0, selected=new Set(), revealed=false;
function el(tag,text,cls){const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e}
function render(){const ex=examples[index];selected=new Set();revealed=false;result.hidden=true;placeholder.hidden=false;next.hidden=true;retry.hidden=true;reveal.hidden=false;reveal.disabled=false;fields.replaceChildren();task.textContent=ex.task;count.textContent="0 selected";qsa("[data-sl-scenario]").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
ex.fields.forEach((f,i)=>{const b=el("button","","sl-token");b.type="button";b.setAttribute("aria-pressed","false");const div=el("span");div.append(el("small",f[0]),el("strong",f[1]));b.append(div);b.addEventListener("click",()=>{if(revealed)return;selected.has(i)?selected.delete(i):selected.add(i);b.setAttribute("aria-pressed",String(selected.has(i)));count.textContent=selected.size+" selected"});fields.append(b)});
}
function showResult(){if(revealed)return;revealed=true;const ex=examples[index], score=evaluate(ex,[...selected]);summary.textContent=score.correct+" of "+ex.fields.length+" choices match this task. "+(score.correct===ex.fields.length?"Nice work.":"Review the suggested decisions below.");prompt.textContent=ex.output;reasons.replaceChildren();ex.fields.forEach(f=>{const li=el("li");const title=el("b",(f[2]?"REMOVE · ":"KEEP · ")+f[0],f[2]?"sl-remove":"sl-retain");li.append(title,document.createTextNode(f[3]));reasons.append(li)});Array.from(fields.children).forEach((b,i)=>{b.disabled=true;b.dataset.verdict=score.verdicts[i]});placeholder.hidden=true;result.hidden=false;reveal.hidden=true;retry.hidden=false;next.hidden=false;summary.focus({preventScroll:true});result.scrollIntoView({behavior:"instant",block:"nearest"});}
qsa("[data-sl-scenario]").forEach((b,i)=>b.addEventListener("click",()=>{index=i;render()}));reveal.addEventListener("click",showResult);retry.addEventListener("click",()=>{render();fields.firstElementChild.focus()});next.addEventListener("click",()=>{index=(index+1)%examples.length;render();fields.firstElementChild.focus()});render();
})();
