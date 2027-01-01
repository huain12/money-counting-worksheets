
(function(){
"use strict";
var SMARTLINK="https://asiafilm.org/4/a94b6b0340372cd20a1033f086a19c17";
/* Simplified, labeled drawings of US denominations - not copies of real
   currency artwork. All values are in cents so totals stay exact. */
var DENOMS={
 penny:{label:"Penny",plural:"pennies",cents:1,display:"1¢",kind:"coin",r:22,fill:"#c47b4a",edge:"#8f4f24",ink:"#fff7ea"},
 nickel:{label:"Nickel",plural:"nickels",cents:5,display:"5¢",kind:"coin",r:24,fill:"#c9ced4",edge:"#7d858f",ink:"#2c333b"},
 dime:{label:"Dime",plural:"dimes",cents:10,display:"10¢",kind:"coin",r:19,fill:"#dde1e6",edge:"#8a929c",ink:"#2c333b"},
 quarter:{label:"Quarter",plural:"quarters",cents:25,display:"25¢",kind:"coin",r:27,fill:"#b9c0c9",edge:"#6f7885",ink:"#232a33"},
 one:{label:"$1 bill",plural:"$1 bills",cents:100,display:"$1",kind:"bill",words:"ONE DOLLAR",fill:"#8fbf8a",edge:"#3f7a45",ink:"#17351f"},
 five:{label:"$5 bill",plural:"$5 bills",cents:500,display:"$5",kind:"bill",words:"FIVE DOLLARS",fill:"#7fb069",edge:"#356b3a",ink:"#17351f"},
 ten:{label:"$10 bill",plural:"$10 bills",cents:1000,display:"$10",kind:"bill",words:"TEN DOLLARS",fill:"#6aa84f",edge:"#2d5c31",ink:"#ffffff"}
};
var ORDER=["ten","five","one","quarter","dime","nickel","penny"];
var DIFFS={
 easy:{coins:["penny","nickel","dime"],bills:[]},
 quarters:{coins:["penny","nickel","dime","quarter"],bills:[]},
 bills:{coins:["penny","nickel","dime","quarter"],bills:["one","five","ten"]},
 harder:{coins:["penny","nickel","dime","quarter"],bills:["one","five","ten"]}
};
var THEMES={
 mint:{bg:"#f4f9ec",head:"#1e7a3c",accent:"#e9b949",ink:"#17351f",cell:"#ffffff",cellAlt:"#eef6df",grid:"#c9dcb0"},
 lemon:{bg:"#fffbe8",head:"#b9821e",accent:"#1e7a3c",ink:"#3d2c05",cell:"#ffffff",cellAlt:"#fdf3cf",grid:"#ecd9a0"},
 berry:{bg:"#fdf0f6",head:"#9c2b63",accent:"#e9b949",ink:"#43122e",cell:"#ffffff",cellAlt:"#fbe3ef",grid:"#efc3d9"},
 ocean:{bg:"#eef7ff",head:"#1565a6",accent:"#e9b949",ink:"#12324a",cell:"#ffffff",cellAlt:"#e3f0fb",grid:"#bcd6ec"}
};
function formatMoney(cents){var d=Math.floor(cents/100),c=cents%100;return "$"+d+"."+(c<10?"0":"")+c;}
function totalCents(items){var t=0;items.forEach(function(k){t+=DENOMS[k].cents;});return t;}
function allowedKeys(diff){var d=DIFFS[diff]||DIFFS.easy;return d.bills.concat(d.coins);}
function randInt(rng,min,max){return min+Math.floor(rng()*(max-min+1));}
function pick(rng,arr){return arr[Math.floor(rng()*arr.length)];}
function pickBill(rng,harder){var x=rng();if(harder)return x<0.35?"one":(x<0.7?"five":"ten");return x<0.5?"one":(x<0.82?"five":"ten");}
function sortItems(items){return items.slice().sort(function(a,b){return DENOMS[b].cents-DENOMS[a].cents;});}
function generateSet(mode,diff,rng){
 rng=rng||Math.random;var items=[],i,n;
 var make=(mode==="make");
 if(diff==="easy"){
   n=make?randInt(rng,3,5):randInt(rng,3,6);
   for(i=0;i<n;i++)items.push(pick(rng,DIFFS.easy.coins));
   if(items.every(function(k){return k===items[0];}))items[0]=items[0]==="dime"?"nickel":"dime";
 }else if(diff==="quarters"){
   n=make?randInt(rng,4,6):randInt(rng,4,7);
   items.push("quarter");
   for(i=1;i<n;i++)items.push(pick(rng,DIFFS.quarters.coins));
 }else if(diff==="bills"){
   var nb=make?randInt(rng,1,2):randInt(rng,1,3);
   var nc=make?randInt(rng,3,4):randInt(rng,2,5);
   for(i=0;i<nb;i++)items.push(pickBill(rng,false));
   for(i=0;i<nc;i++)items.push(pick(rng,DIFFS.bills.coins));
 }else{ /* harder */
   var hb=make?randInt(rng,2,3):randInt(rng,2,4);
   var hc=make?randInt(rng,4,6):randInt(rng,4,7);
   items.push(rng()<0.5?"five":"ten");
   for(i=1;i<hb;i++)items.push(pickBill(rng,true));
   for(i=0;i<hc;i++)items.push(pick(rng,DIFFS.harder.coins));
 }
 return sortItems(items);
}
function generateProblems(mode,diff,count,rng){
 rng=rng||Math.random;var out=[],seen={};
 for(var i=0;i<count;i++){
   var items=null,tries=0;
   do{items=generateSet(mode,diff,rng);tries++;}
   while(seen[items.join(",")]&&tries<25);
   seen[items.join(",")]=1;
   var total=totalCents(items);
   /* For make-the-amount the target is built from a real combination of
      allowed denominations, so it is always achievable; that combination
      is what the answer key shows as one correct way. */
   out.push({items:items,total:total,target:total});
 }
 return out;
}
function breakdown(items){
 var counts={};items.forEach(function(k){counts[k]=(counts[k]||0)+1;});
 var parts=[];
 ORDER.forEach(function(k){if(counts[k])parts.push(counts[k]+" × "+(counts[k]===1?DENOMS[k].label.toLowerCase():DENOMS[k].plural));});
 return parts.join(", ");
}
var api={DENOMS:DENOMS,DIFFS:DIFFS,formatMoney:formatMoney,totalCents:totalCents,
 allowedKeys:allowedKeys,generateSet:generateSet,generateProblems:generateProblems,breakdown:breakdown};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
if(typeof window!=="undefined")window.PennyPractice=api;
if(typeof document==="undefined")return;

function $(id){return document.getElementById(id);}
var problems=[];
function settings(){
 return {mode:$("modeSel").value,diff:$("diffSel").value,count:parseInt($("countSel").value,10)||8,
  theme:$("themeSel").value,paper:$("paperSel").value,
  title:($("titleInput").value||"Counting Money").trim()||"Counting Money",
  name:($("nameInput").value||"").trim(),date:$("dateInput").value||""};
}
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function drawCoin(ctx,key,cx,cy,scale){
 var d=DENOMS[key],r=d.r*scale;
 ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=d.fill;ctx.fill();
 ctx.lineWidth=Math.max(2,r*0.11);ctx.strokeStyle=d.edge;ctx.stroke();
 ctx.beginPath();ctx.arc(cx,cy,r*0.8,0,Math.PI*2);ctx.lineWidth=1.4;ctx.setLineDash([3,3]);ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle=d.ink;ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.font="900 "+Math.max(11,r*0.62)+"px Verdana,sans-serif";
 ctx.fillText(d.display,cx,cy-r*0.18);
 ctx.font="800 "+Math.max(6.5,r*0.3)+"px Verdana,sans-serif";
 ctx.fillText(d.label.toUpperCase(),cx,cy+r*0.42);
}
function drawBill(ctx,key,x,y,w,h){
 var d=DENOMS[key];
 ctx.fillStyle=d.fill;roundRect(ctx,x,y,w,h,6);ctx.fill();
 ctx.lineWidth=2.4;ctx.strokeStyle=d.edge;roundRect(ctx,x,y,w,h,6);ctx.stroke();
 ctx.lineWidth=1.2;roundRect(ctx,x+4,y+4,w-8,h-8,4);ctx.stroke();
 ctx.fillStyle=d.ink;ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.font="900 "+Math.round(h*0.44)+"px Verdana,sans-serif";
 ctx.fillText(d.display,x+w/2,y+h*0.4);
 ctx.font="800 "+Math.max(6.5,h*0.2)+"px Verdana,sans-serif";
 ctx.fillText(d.words,x+w/2,y+h*0.76);
 ctx.font="900 "+Math.max(8,h*0.26)+"px Verdana,sans-serif";
 ctx.textAlign="left";ctx.fillText(d.display,x+7,y+h*0.3);
 ctx.textAlign="right";ctx.fillText(d.display,x+w-7,y+h*0.3);
}
function itemSize(key,scale){
 var d=DENOMS[key];
 return d.kind==="bill"?{w:96*scale,h:44*scale}:{w:d.r*2*scale,h:d.r*2*scale};
}
function layoutItems(items,innerW,scale){
 var rows=[[]],x=0,rowH=0,gap=7;
 items.forEach(function(k){
   var s=itemSize(k,scale);
   if(x>0&&x+s.w>innerW){rows.push([]);x=0;rowH=0;}
   rows[rows.length-1].push({key:k,x:x,w:s.w,h:s.h});
   x+=s.w+gap;rowH=Math.max(rowH,s.h);
   rows[rows.length-1].height=rowH;
 });
 var totalH=0;rows.forEach(function(r){totalH+=(r.height||0)+gap;});
 return {rows:rows,height:totalH-gap};
}
function drawItems(ctx,items,x,y,innerW,availH){
 var scale=1,lay=layoutItems(items,innerW,scale);
 while(lay.height>availH&&scale>0.6){scale-=0.07;lay=layoutItems(items,innerW,scale);}
 var cy=y+Math.max(0,(availH-lay.height)/2);
 lay.rows.forEach(function(row){
   var rowW=0;row.forEach(function(it){rowW=Math.max(rowW,it.x+it.w);});
   var startX=x+(innerW-rowW)/2;
   row.forEach(function(it){
     if(DENOMS[it.key].kind==="bill")drawBill(ctx,it.key,startX+it.x,cy+(row.height-it.h)/2,it.w,it.h);
     else drawCoin(ctx,it.key,startX+it.x+it.w/2,cy+row.height/2,scale);
   });
   cy+=row.height+7;
 });
}
function wrapText(ctx,text,x,y,maxW,lineH){
 var words=text.split(" "),line="",yy=y;
 words.forEach(function(w){
   var test=line?line+" "+w:w;
   if(ctx.measureText(test).width>maxW&&line){ctx.fillText(line,x,yy);line=w;yy+=lineH;}
   else line=test;
 });
 if(line)ctx.fillText(line,x,yy);
 return yy;
}
function prettyDate(iso){
 if(!iso)return "";
 var p=iso.split("-");if(p.length!==3)return iso;
 var months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
 return months[parseInt(p[1],10)-1]+" "+parseInt(p[2],10)+", "+p[0];
}
function drawSheet(cv,isKey){
 var s=settings(),ctx=cv.getContext("2d"),W=cv.width,H=cv.height;
 var th=THEMES[s.theme]||THEMES.mint;
 ctx.fillStyle=th.bg;ctx.fillRect(0,0,W,H);
 ctx.fillStyle=th.head;ctx.fillRect(0,0,W,104);
 drawCoin(ctx,"penny",58,52,1.15);drawCoin(ctx,"quarter",W-58,52,1.15);
 ctx.fillStyle="#ffffff";ctx.textAlign="center";ctx.textBaseline="middle";
 var title=s.title+(isKey?" — Answer Key":"");
 var fs=42;ctx.font="900 "+fs+"px Verdana,sans-serif";
 while(ctx.measureText(title).width>W-210&&fs>22){fs-=2;ctx.font="900 "+fs+"px Verdana,sans-serif";}
 ctx.fillText(title,W/2,40);
 var sub=isKey?"Check each answer. Other correct combinations count too.":
   (s.mode==="make"?"Make each amount. Draw or write the coins and bills you would use.":
    "Count the money in each box. Write the total in dollars and cents.");
 var sfs=19;ctx.font="700 "+sfs+"px Verdana,sans-serif";ctx.fillStyle=th.accent;
 while(ctx.measureText(sub).width>W-190&&sfs>12){sfs-=1;ctx.font="700 "+sfs+"px Verdana,sans-serif";}
 ctx.fillText(sub,W/2,78);
 /* name / date line */
 ctx.fillStyle=th.ink;ctx.textAlign="left";ctx.font="800 19px Verdana,sans-serif";
 ctx.fillText("Name: "+(s.name||"________________________"),44,130);
 ctx.textAlign="right";
 ctx.fillText("Date: "+(prettyDate(s.date)||"________________"),W-44,130);
 /* allowed denominations strip */
 var allowed=allowedKeys(s.diff).slice().sort(function(a,b){return DENOMS[a].cents-DENOMS[b].cents;});
 var strip="US money on this sheet: "+allowed.map(function(k){return DENOMS[k].label+" "+DENOMS[k].display;}).join("  •  ");
 ctx.textAlign="center";var tfs=16;ctx.font="700 "+tfs+"px Verdana,sans-serif";ctx.fillStyle=th.ink;
 while(ctx.measureText(strip).width>W-90&&tfs>10){tfs-=1;ctx.font="700 "+tfs+"px Verdana,sans-serif";}
 ctx.fillText(strip,W/2,158);
 /* grid */
 var cols=2,rows=Math.ceil(problems.length/cols);
 var gx=36,gy=176,gw=W-72,gh=H-gy-44;
 var cw=gw/cols,ch=gh/rows;
 problems.forEach(function(p,i){
   var cx=gx+(i%cols)*cw,cy=gy+Math.floor(i/cols)*ch;
   ctx.fillStyle=(Math.floor(i/cols)+i%cols)%2?th.cellAlt:th.cell;
   roundRect(ctx,cx+5,cy+5,cw-10,ch-10,14);ctx.fill();
   ctx.strokeStyle=th.grid;ctx.lineWidth=2;roundRect(ctx,cx+5,cy+5,cw-10,ch-10,14);ctx.stroke();
   /* problem number badge */
   ctx.beginPath();ctx.arc(cx+30,cy+30,17,0,Math.PI*2);ctx.fillStyle=th.accent;ctx.fill();
   ctx.fillStyle="#17351f";ctx.textAlign="center";ctx.font="900 19px Verdana,sans-serif";
   ctx.fillText(String(i+1),cx+30,cy+31);
   var innerX=cx+18,innerW=cw-36;
   if(isKey){
     ctx.fillStyle=th.ink;ctx.textAlign="left";
     ctx.font="900 30px Verdana,sans-serif";
     ctx.fillText(formatMoney(p.total)+"  ("+p.total+" cents)",cx+58,cy+32);
     ctx.font="700 18px Verdana,sans-serif";
     wrapText(ctx,(s.mode==="make"?"One way: ":"Coins and bills: ")+breakdown(p.items),
       innerX,cy+72,innerW,25);
   }else if(s.mode==="count"){
     drawItems(ctx,p.items,innerX,cy+16,innerW,ch-78);
     ctx.fillStyle=th.ink;ctx.textAlign="left";ctx.font="900 21px Verdana,sans-serif";
     var ay=cy+ch-34;
     ctx.fillText("Total:  $",innerX,ay);
     ctx.strokeStyle=th.ink;ctx.lineWidth=2;
     ctx.beginPath();ctx.moveTo(innerX+112,ay+9);ctx.lineTo(innerX+168,ay+9);ctx.stroke();
     ctx.fillText(".",innerX+172,ay);
     ctx.beginPath();ctx.moveTo(innerX+188,ay+9);ctx.lineTo(innerX+240,ay+9);ctx.stroke();
     ctx.font="700 17px Verdana,sans-serif";
     ctx.fillText("( ______ cents )",innerX+252,ay);
   }else{ /* make the amount */
     ctx.fillStyle=th.ink;ctx.textAlign="left";ctx.font="900 27px Verdana,sans-serif";
     ctx.fillText("Make: "+formatMoney(p.target),cx+58,cy+32);
     ctx.font="700 16px Verdana,sans-serif";ctx.textAlign="right";
     ctx.fillText("("+p.target+" cents)",cx+cw-20,cy+32);
     var hasBills=DIFFS[s.diff].bills.length>0;
     var shapeY=cy+52,shapeBottom=cy+ch-42;
     ctx.strokeStyle=th.grid;ctx.lineWidth=2.2;ctx.setLineDash([6,5]);
     if(hasBills){
       var billH=Math.min(40,(shapeBottom-shapeY)*0.36);
       for(var b=0;b<3;b++){roundRect(ctx,innerX+b*((innerW-16)/3+8),shapeY,(innerW-16)/3,billH,6);ctx.stroke();}
       shapeY+=billH+8;
     }
     var circles=8,perRow=hasBills?8:4;
     var rowsOfCircles=Math.ceil(circles/perRow);
     var cr=Math.min(innerW/(perRow*2)-3,(shapeBottom-shapeY-(rowsOfCircles-1)*7)/(rowsOfCircles*2),26);
     cr=Math.max(11,cr);
     for(var c=0;c<circles;c++){
       var ccx=innerX+innerW*( (c%perRow)+0.5 )/perRow;
       var ccy=shapeY+cr+Math.floor(c/perRow)*(cr*2+7);
       ctx.beginPath();ctx.arc(ccx,ccy,cr,0,Math.PI*2);ctx.stroke();
     }
     ctx.setLineDash([]);
     ctx.fillStyle=th.ink;ctx.textAlign="left";ctx.font="800 17px Verdana,sans-serif";
     var wy=cy+ch-26;
     ctx.fillText("My combination:",innerX,wy);
     ctx.strokeStyle=th.ink;ctx.lineWidth=2;
     ctx.beginPath();ctx.moveTo(innerX+152,wy+8);ctx.lineTo(cx+cw-20,wy+8);ctx.stroke();
   }
 });
 ctx.fillStyle=th.ink;ctx.textAlign="center";ctx.font="700 15px Verdana,sans-serif";
 ctx.fillText("PennyPractice • US dollars and cents • "+(isKey?"Answer key (page 2)":"Worksheet (page 1)"),W/2,H-20);
}
function drawAll(){
 drawSheet($("sheetCanvas"),false);
 drawSheet($("keyCanvas"),true);
 var showKey=$("keyToggle").checked;
 $("sheetCanvas").style.display=showKey?"none":"block";
 $("keyCanvas").style.display=showKey?"block":"none";
 $("previewLabel").textContent=showKey?"Preview: answer key (page 2)":"Preview: worksheet (page 1)";
 save();
}
function regenerate(){
 var s=settings();
 problems=generateProblems(s.mode,s.diff,s.count);
 drawAll();
}
function save(){
 try{var s=settings();s.key=$("keyToggle").checked;
  localStorage.setItem("pennypractice_v1",JSON.stringify(s));}catch(e){}
}
function load(){
 try{var d=JSON.parse(localStorage.getItem("pennypractice_v1")||"null");if(!d)return;
  if(d.mode)$("modeSel").value=d.mode;
  if(d.diff)$("diffSel").value=d.diff;
  if(d.count)$("countSel").value=String(d.count);
  if(d.theme)$("themeSel").value=d.theme;
  if(d.paper)$("paperSel").value=d.paper;
  if(d.title)$("titleInput").value=d.title;
  if(d.name)$("nameInput").value=d.name;
  if(d.date)$("dateInput").value=d.date;
 }catch(e){}
}
/* ad gate */
var pendingDownload=null;
function loadGateAd(){var el=document.getElementById('gateAdSlot');if(!el)return;el.innerHTML='<div class="ad-label">Advertisement</div>';window.atOptions={key:'be7ffe4332e1e87ba5976d1004d75a06',format:'iframe',height:250,width:300,params:{}};var s=document.createElement('script');s.src='https://www.highperformanceformat.com/be7ffe4332e1e87ba5976d1004d75a06/invoke.js';el.appendChild(s);}
function openGate(kind){loadGateAd();pendingDownload=kind;$("gateModal").classList.add("open");$("gateStep2").disabled=true;$("gateStep2").textContent="Step 2: Download "+kind.toUpperCase();}
function closeGate(){$("gateModal").classList.remove("open");pendingDownload=null;}
function doDownload(){
 var s=settings();
 if(pendingDownload==="png"){
   $("sheetCanvas").toBlob(function(b){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="money-counting-worksheet.png";a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);},"image/png");
 }else{
   if(window.jspdf&&window.jspdf.jsPDF){
     var doc=new window.jspdf.jsPDF({orientation:"portrait",unit:"mm",format:s.paper});
     var pw=doc.internal.pageSize.getWidth(),ph=doc.internal.pageSize.getHeight();
     doc.addImage($("sheetCanvas").toDataURL("image/png"),"PNG",8,8,pw-16,ph-16);
     doc.addPage();
     doc.addImage($("keyCanvas").toDataURL("image/png"),"PNG",8,8,pw-16,ph-16);
     doc.save("money-counting-worksheet.pdf");
   }else{printSheet();}
 }
 closeGate();
}
function printSheet(){
 var s=settings();
 var size=s.paper==="a4"?"A4":"letter";
 var w=window.open("","_blank");
 if(!w){window.print();return;}
 w.document.write("<html><head><title>Money Counting Worksheet</title><style>@page{size:"+size+" portrait;margin:8mm}body{margin:0}img{width:100%;page-break-after:always}img:last-child{page-break-after:auto}</style></head><body>"+
  "<img src='"+$("sheetCanvas").toDataURL("image/png")+"'>"+
  "<img src='"+$("keyCanvas").toDataURL("image/png")+"' onload='setTimeout(function(){window.print()},200)'></body></html>");
 w.document.close();
}
document.addEventListener("DOMContentLoaded",function(){
 if(!$("sheetCanvas"))return;
 load();
 if(!$("dateInput").value){
   var t=new Date();
   $("dateInput").value=t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0");
 }
 regenerate();
 ["modeSel","diffSel","countSel"].forEach(function(id){$(id).addEventListener("change",regenerate);});
 ["themeSel","paperSel","titleInput","nameInput","dateInput","keyToggle"].forEach(function(id){
   $(id).addEventListener("input",drawAll);$(id).addEventListener("change",drawAll);});
 $("btnRegen").addEventListener("click",regenerate);
 $("btnPrint").addEventListener("click",printSheet);
 $("btnPdf").addEventListener("click",function(){openGate("pdf");});
 $("btnPng").addEventListener("click",function(){openGate("png");});
 $("gateStep1").addEventListener("click",function(){window.open(SMARTLINK,"_blank","noopener");$("gateStep2").disabled=false;});
 $("gateStep2").addEventListener("click",doDownload);
 $("gateClose").addEventListener("click",closeGate);
 $("gateModal").addEventListener("click",function(e){if(e.target===this)closeGate();});
});
})();
