function season(now=new Date()){
 for(let year=now.getFullYear();;year++){
  const dates=[]
  for(let d=new Date(year,8,1);d.getMonth()<10;d.setDate(d.getDate()+1)){
   if(d.getDay()===6 && d>now)dates.push([year,String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'))
  }
  if(dates.length)return {dates,times:['10 am','12 pm','2 pm'],capacity:12}
 }
}
if(typeof module!=='undefined')module.exports=season
