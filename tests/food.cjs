form=origForm
gT('food')
const html=document.getElementById('app').innerHTML
assert(html.indexOf('Día anterior')<html.indexOf('Elegir fecha')&&html.indexOf('Elegir fecha')<html.indexOf('Día siguiente'))
foodDate='2026-12-31';shiftMealDate(1);assert.equal(foodDate,'2027-01-01');shiftMealDate(-1);assert.equal(foodDate,'2026-12-31')
foodDate=today()
const fake={querySelector:()=>fake,elements:{meal:{value:'Almuerzo'}},focus(){},scrollIntoView(){},value:'',close(){}}
sheet.querySelector=()=>fake;sheet.showModal=()=>{};sheet.close=()=>{};sheet.querySelectorAll=()=>Array(6).fill(fake)
addFood(1)
for(let [q,name,g] of [['arroz','Arroz cocido',150],['pollo','Pollo cocido',180]]){
 plate.search=q
 let e=matchFood().find(x=>x.f.name===name);chooseFood(e.i);plate.rows.at(-1).g=g
}
plateTotals();storeMeal()
assert.equal(items(today()).length,2);assert.equal(totals(today()).kcal,492)
assert(items(today()).every(x=>x.meal==='Almuerzo'))
S.data=ld();assert.equal(totals(today()).kcal,492)
console.log('OK',items(today()).map(x=>x.food.name),totals(today()))
addFood();plate.group='Frutas';assert(matchFood().length>=30);plate.search='arandano';assert.equal(matchFood()[0].f.name,'Arándanos')
for(let f of baseFoods){assert(f.group&&['kcal','p','c','f'].every(k=>Number.isFinite(f[k])))}
S.data=old;gT('progress')
console.log('OK')
