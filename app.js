/* Chtara · par Abdelhadi Nait Tahar · logique de l’application */
var $=function(s){return document.querySelector(s)};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};
var DAYS=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"],SL=["Petit-déj.","Déjeuner","Dîner"];
var CUR=[["MAD","DH"],["EUR","€"],["USD","$"],["GBP","£"],["DZD","DA"],["TND","DT"],["XOF","FCFA"],["CAD","$ CA"],["CUSTOM","Autre…"]];
function def(){return{v:2,goal:2000,cur:"MAD",cs:"",bud:400,ppl:1,id:11,meals:[[1,"🫓","Msemen et thé",8,250],[2,"🍳","Œufs et pain",12,320],[3,"🍗","Tajine de poulet",35,550],[4,"🥘","Couscous",30,600],[5,"🍲","Lentilles",15,380],[6,"🥪","Sandwich au thon",18,420],[7,"🍝","Pâtes sauce tomate",14,450],[8,"🥣","Harira et dattes",10,300],[9,"🥗","Salade marocaine",12,90],[10,"🍳","Omelette",10,220]].map(function(m){return{id:m[0],e:m[1],n:m[2],p:m[3],k:m[4]}}),plan:{"0-0":1,"0-1":3,"0-2":8,"1-0":2,"1-1":5,"1-2":7,"2-0":1,"2-1":4,"2-2":9}}}
var S;try{S=JSON.parse(localStorage.getItem("mbp"))}catch(e){}if(!S||S.v!==2)S=def();
function save(){try{localStorage.setItem("mbp",JSON.stringify(S))}catch(e){}}
function sym(){if(S.cur==="CUSTOM")return S.cs||"¤";for(var i=0;i<CUR.length;i++)if(CUR[i][0]===S.cur)return CUR[i][1];return""}
function fmt(n){return n.toLocaleString("fr-FR",{maximumFractionDigits:2})+" "+sym()}
function meal(id){return S.meals.filter(function(m){return m.id==id})[0]}
function cost(d,s){var m=meal(S.plan[d+"-"+s]);return m?m.p*S.ppl:0}
function kc(d,s){var m=meal(S.plan[d+"-"+s]);return m?m.k:0}
function render(){
 $("#cur").innerHTML=CUR.map(function(c){return'<option value="'+c[0]+'"'+(c[0]===S.cur?" selected":"")+">"+(c[0]==="CUSTOM"?c[1]:c[0]+" ("+c[1]+")")+"</option>"}).join("");
 $("#cw").hidden=S.cur!=="CUSTOM";$("#cs").value=S.cs;$("#bud").value=S.bud;$("#ppl").value=S.ppl;$("#goal").value=S.goal;
 var opts='<option value="">—</option>'+S.meals.map(function(m){return'<option value="'+m.id+'">'+esc(m.e+" "+m.n)+" ("+fmt(m.p)+" · "+m.k+" kcal)</option>"}).join("");
 var h="<thead><tr><th>Jour</th>"+SL.map(function(s){return"<th>"+s+"</th>"}).join("")+"<th>Total</th><th>Calories par personne</th></tr></thead><tbody>";
 DAYS.forEach(function(d,i){h+="<tr><td><b>"+d+"</b></td>"+SL.map(function(_,j){return'<td><select data-d="'+i+'" data-s="'+j+'">'+opts.replace('value="'+S.plan[i+"-"+j]+'"','value="'+S.plan[i+"-"+j]+'" selected')+"</select></td>"}).join("")+'<td class="tot" id="dt'+i+'"></td><td id="dk'+i+'"></td></tr>'});
 $("#plan").innerHTML=h+"</tbody>";
 $("#meals").innerHTML=S.meals.map(function(m){return'<tr><td><input class="em" type="text" data-f="e" data-id="'+m.id+'" value="'+esc(m.e)+'"></td><td><input type="text" data-f="n" data-id="'+m.id+'" value="'+esc(m.n)+'"></td><td><input type="number" min="0" step="any" data-f="p" data-id="'+m.id+'" value="'+m.p+'"></td><td><input type="number" min="0" step="10" data-f="k" data-id="'+m.id+'" value="'+m.k+'"></td><td>'+(m.p>0?Math.round(m.k/m.p*10)/10:"—")+'</td><td><button data-del="'+m.id+'" title="Supprimer">🗑️</button></td></tr>'}).join("");
 calc()}
function calc(){
 var tot=0,ks=0,dn=0;DAYS.forEach(function(_,i){var t=0,k=0;for(var j=0;j<3;j++){t+=cost(i,j);k+=kc(i,j)}tot+=t;ks+=k;$("#dt"+i).textContent=fmt(t);var r=k/S.goal;$("#dk"+i).textContent=k?k+" kcal "+(r<.85?"🔻 trop peu":r>1.15?"🔺 trop":"✅ équilibré"):"—";if(k)dn++});
 var ka=dn?Math.round(ks/dn):0;
 var rest=S.bud-tot,pc=S.bud>0?Math.min(100,tot/S.bud*100):(tot>0?100:0);
 $("#sum").innerHTML=[["Total de la semaine",fmt(tot)],["Budget",fmt(S.bud)],["Reste",fmt(rest)],["Moyenne par jour",fmt(tot/7)],["Par personne",fmt(tot/S.ppl)],["Calories moyennes par jour",ka+" kcal"],["Objectif calories",S.goal+" kcal"]].map(function(k){return'<div class="k"><span>'+k[0]+"</span><b>"+k[1]+"</b></div>"}).join("");
 $("#bar").className="bar"+(rest<0?" over":"");$("#bar i").style.width=pc+"%";
 $("#wn").hidden=rest>=0;$("#wn").textContent="⚠️ Budget dépassé de "+fmt(-rest)+" : changez un repas ou augmentez le budget."}
document.addEventListener("change",function(e){var t=e.target;
 if(t.id==="cur"){S.cur=t.value;save();render();return}
 if(t.id==="cs"){S.cs=t.value.trim();save();render();return}
 if(t.id==="bud"){S.bud=Math.max(0,parseFloat(t.value)||0);save();calc();return}
 if(t.id==="goal"){S.goal=Math.max(500,parseInt(t.value)||2000);save();render();return}
 if(t.id==="ppl"){S.ppl=Math.max(1,parseInt(t.value)||1);save();render();return}
 if(t.dataset.d!==undefined){S.plan[t.dataset.d+"-"+t.dataset.s]=t.value?+t.value:null;save();calc();return}
 if(t.dataset.f){var m=meal(t.dataset.id);m[t.dataset.f]=t.dataset.f==="p"?Math.max(0,parseFloat(t.value)||0):t.dataset.f==="k"?Math.max(0,parseInt(t.value)||0):t.value;save();render()}});
document.addEventListener("click",function(e){var t=e.target;
 if(t.dataset.del){var id=+t.dataset.del;S.meals=S.meals.filter(function(m){return m.id!==id});for(var k in S.plan)if(S.plan[k]===id)S.plan[k]=null;save();render()}
 if(t.id==="add"){var n=$("#nn").value.trim();if(!n){$("#nn").focus();return}S.meals.push({id:S.id++,e:$("#ne").value||"🍽️",n:n,p:Math.max(0,parseFloat($("#np").value)||0),k:Math.max(0,parseInt($("#nk").value)||0)});$("#nn").value="";$("#np").value="";$("#nk").value="";save();render()}
 if(t.id==="bmr")bmr();if(t.id==="send")talk();
 if(t.id==="rst"){if(t.dataset.ok){S=def();save();render();t.textContent="Réinitialiser";delete t.dataset.ok}else{t.dataset.ok=1;t.textContent="Confirmer ?";setTimeout(function(){t.textContent="Réinitialiser";delete t.dataset.ok},3000)}}});
render();
function bmr(){var a=+$("#ag").value,w=+$("#wt").value,h=+$("#ht").value,f=+$("#ac").value;if(!(a>0&&w>0&&h>0))return;var b=10*w+6.25*h-5*a+($("#sx").value==="m"?5:-161),g=Math.round(b*f/50)*50;S.goal=g;save();render();$("#bres").textContent="Besoin estimé : environ "+g+" kcal par jour. Cette valeur est maintenant votre objectif. Estimation indicative, qui ne remplace pas l’avis d’un professionnel de santé."}
function add(w,t){var d=document.createElement("div");d.className="m "+(w?"me":"bot");d.textContent=t;$("#log").appendChild(d);$("#log").scrollTop=1e9}
function best(by,n){return S.meals.slice().sort(by).slice(0,n).map(function(m){return m.e+" "+m.n+" ("+fmt(m.p)+", "+m.k+" kcal)"}).join("\n")}
function reply(q){var tot=0,ks=0,dn=0;for(var i=0;i<7;i++){var k=0;for(var j=0;j<3;j++){tot+=cost(i,j);k+=kc(i,j)}ks+=k;if(k)dn++}
 if(/bonjour|salut|salam|hello|coucou/.test(q))return"Bonjour ! Je peux parler budget, calories, repas pas chers et alimentation équilibrée.";
 if(/budget|dépens|depens|coût|cout|total|reste/.test(q))return"Cette semaine : "+fmt(tot)+" sur un budget de "+fmt(S.bud)+". "+(tot>S.bud?"Vous dépassez de "+fmt(tot-S.bud)+". Remplacez un repas cher par un plat de légumineuses.":"Il vous reste "+fmt(S.bud-tot)+".");
 if(/calorie|kcal|énergie|energie|bilan/.test(q))return dn?"Moyenne : "+Math.round(ks/dn)+" kcal par jour et par personne, pour un objectif de "+S.goal+" kcal. "+(ks/dn<S.goal*.85?"C’est un peu bas : ajoutez un repas ou une collation nourrissante.":ks/dn>S.goal*1.15?"C’est un peu haut : allégez un repas.":"C’est bien équilibré."):"Remplissez d’abord le planning, puis je ferai le bilan.";
 if(/pas cher|économ|economi|moins cher|petit prix|bas prix/.test(q))return"Vos repas les moins chers :\n"+best(function(a,b){return a.p-b.p},3);
 if(/sain|équilibr|equilibr|santé|sante|manger|rapport/.test(q))return"Pour manger sain à petit prix : légumineuses (lentilles, pois chiches), œufs, légumes de saison, peu de friture et de sucre, beaucoup d’eau.\nMeilleurs rapports calories par prix :\n"+best(function(a,b){return b.k/(b.p||1)-a.k/(a.p||1)},3)+"\nAssociez-les à un repas riche en légumes comme la salade.";
 return"Je n’ai pas bien compris. Essayez : « budget », « calories », « repas pas chers » ou « manger sain »."}
function talk(){var i=$("#msg"),q=i.value.trim();if(!q)return;i.value="";add(1,q);add(0,reply(q.toLowerCase()))}
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.id==="msg")talk()});
add(0,"Bonjour ! Je suis le conseiller Chtara. Demandez-moi un bilan du budget, des calories ou des idées de repas sains et pas chers.");

/* Thème clair / sombre */
(function(){var r=document.documentElement;try{var t=localStorage.getItem("chtara-theme");if(t)r.setAttribute("data-theme",t)}catch(e){}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("#tg");if(!b)return;var cur=r.getAttribute("data-theme"),dark=cur?cur==="dark":matchMedia("(prefers-color-scheme:dark)").matches,n=dark?"light":"dark";r.setAttribute("data-theme",n);try{localStorage.setItem("chtara-theme",n)}catch(x){}})})();
/* Battement de cœur : permet à la version .exe de se fermer toute seule */
if(location.protocol==="http:"&&location.hostname==="127.0.0.1"){var beat=function(){fetch("/ping").catch(function(){})};beat();setInterval(beat,5000)}

/* ===== Fonctions avancées : générateur, graphiques, courses, sauvegarde ===== */
var JC=["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"],RAT=[.25,.4,.35];
function rnd(n){return Math.floor(Math.random()*n)}
function gen(){
 var ms=S.meals;if(ms.length<3){$("#genmsg").textContent="Ajoutez au moins 3 repas pour générer un planning.";return}
 var per=S.bud/S.ppl;
 function score(pl){var c=0,d=0,i,j,cnt={};for(i=0;i<7;i++){for(j=0;j<3;j++){var m=pl[i*3+j];c+=m.p;d+=Math.abs(m.k-S.goal*RAT[j]);cnt[m.id]=(cnt[m.id]||0)+1}
  if(pl[i*3]===pl[i*3+1]||pl[i*3]===pl[i*3+2]||pl[i*3+1]===pl[i*3+2])d+=400}
  for(var id in cnt)if(cnt[id]>4)d+=(cnt[id]-4)*200;
  return d+Math.max(0,c-per)*80}
 var best=null,bs=1e18,r,it,k;
 for(r=0;r<40;r++){var pl=[];for(k=0;k<21;k++)pl.push(ms[rnd(ms.length)]);var s=score(pl);
  for(it=0;it<800;it++){var ix=rnd(21),old=pl[ix];pl[ix]=ms[rnd(ms.length)];var ns=score(pl);if(ns<=s)s=ns;else pl[ix]=old}
  if(s<bs){bs=s;best=pl.slice()}}
 S.plan={};best.forEach(function(m,i){S.plan[Math.floor(i/3)+"-"+(i%3)]=m.id});save();render();
 var t=0,ks=0;best.forEach(function(m){t+=m.p*S.ppl;ks+=m.k});
 $("#genmsg").textContent="Planning généré : "+fmt(t)+" pour un budget de "+fmt(S.bud)+(t>S.bud?" (budget trop serré : augmentez-le ou ajoutez des repas moins chers)":"")+", environ "+Math.round(ks/7)+" kcal par jour et par personne."}
function bars(v,lab,line,ff,cls){var W=640,H=190,p=20,mx=Math.max.apply(null,v.concat([line||0,1]))*1.18,bw=(W-2*p)/v.length,s='<svg viewBox="0 0 '+W+' '+(H+36)+'" role="img">';
 v.forEach(function(x,i){var h=x/mx*H,X=p+i*bw+bw*.17,c=X+bw*.33;s+='<rect class="'+cls+'" x="'+X+'" y="'+(H-h+14)+'" width="'+bw*.66+'" height="'+h+'" rx="7"/><text class="bv" x="'+c+'" y="'+(H-h+8)+'">'+ff(x)+'</text><text class="bl" x="'+c+'" y="'+(H+32)+'">'+lab[i]+'</text>'});
 if(line){var y=H-line/mx*H+14;s+='<line class="gl" x1="'+p+'" x2="'+(W-p)+'" y1="'+y+'" y2="'+y+'"/><text class="gt" x="'+(W-p)+'" y="'+(y-6)+'">'+(cls==="bk"?"objectif":"budget/jour")+'</text>'}
 return s+"</svg>"}
function extra(){var cs=[],ks=[],i,j;for(i=0;i<7;i++){var c=0,k=0;for(j=0;j<3;j++){c+=cost(i,j);k+=kc(i,j)}cs.push(c);ks.push(k)}
 $("#chc").innerHTML=bars(cs,JC,S.bud/7,function(x){return Math.round(x)},"bc");$("#chk").innerHTML=bars(ks,JC,S.goal,function(x){return x},"bk");
 var cnt={},order=[];for(var key in S.plan){var id=S.plan[key];if(id){if(!cnt[id]){cnt[id]=0;order.push(id)}cnt[id]++}}
 var rows="<thead><tr><th>Repas</th><th>Portions</th><th>Coût</th></tr></thead><tbody>",tot=0;
 order.forEach(function(id){var m=meal(id);if(!m)return;var p=cnt[id]*S.ppl,c=p*m.p;tot+=c;rows+="<tr><td>"+esc(m.e+" "+m.n)+"</td><td>"+p+"</td><td>"+fmt(c)+"</td></tr>"});
 $("#shop").innerHTML=order.length?rows+'<tr class="t"><td>Total</td><td></td><td>'+fmt(tot)+"</td></tr></tbody>":"<tbody><tr><td>Le planning est vide.</td></tr></tbody>"}
function dl(n,t,ty){try{var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([t],{type:ty}));a.download=n;document.body.appendChild(a);a.click();a.remove()}catch(e){}}
var _calc=calc;calc=function(){_calc();extra()};
document.addEventListener("click",function(e){var t=e.target,id=t.id;
 if(id==="gen")gen();
 if(id==="clr"){S.plan={};save();render();$("#genmsg").textContent="Planning vidé."}
 if(id==="cpy"){var tx="Liste de courses Chtara\n";[].forEach.call(document.querySelectorAll("#shop tbody tr"),function(r){tx+=[].map.call(r.cells,function(c){return c.textContent}).join(" | ")+"\n"});
  try{navigator.clipboard.writeText(tx).then(function(){$("#cpm").textContent="Liste copiée."},function(){$("#cpm").textContent="Copie impossible."})}catch(x){$("#cpm").textContent="Copie impossible."}}
 if(id==="exj"){var j=JSON.stringify(S,null,1);$("#bk").value=j;dl("chtara-sauvegarde.json",j,"application/json")}
 if(id==="exc"){var c="Jour;Petit-déj.;Déjeuner;Dîner\n";DAYS.forEach(function(d,i){c+=d+";"+[0,1,2].map(function(j){var m=meal(S.plan[i+"-"+j]);return m?m.n:""}).join(";")+"\n"});$("#bk").value=c;dl("chtara-planning.csv","\ufeff"+c,"text/csv")}
 if(id==="imj"){try{var o=JSON.parse($("#bk").value);if(!o||o.v!==2||!Array.isArray(o.meals))throw 0;S=o;save();render();$("#bk").value=""}catch(x){$("#bk").value="Sauvegarde invalide : collez ici un fichier JSON exporté par Chtara."}}});
extra();
