let grid=[],score=0,playing=true,paused=false;
const gridEl=document.getElementById("grid");
const scoreEl=document.getElementById("score");
const bestEl=document.getElementById("best");

let bestScore=localStorage.getItem("fusionBest")||0;
bestEl.textContent=bestScore;

let audioCtx;
function sound(freq,dur){
  try{
    if(!audioCtx) audioCtx=new(window.AudioContext||window.webkitAudioContext)();
    const o=audioCtx.createOscillator();
    const g=audioCtx.createGain();
    o.connect(g); g.connect(audioCtx.destination);
    o.frequency.value=freq;
    g.gain.value=0.08;
    o.start();
    o.stop(audioCtx.currentTime+dur);
  }catch(e){}
}

function spawn(){
  const empty=grid.map((v,i)=>v===0?i:null).filter(v=>v!==null);
  if(!empty.length) return;
  const i=empty[Math.floor(Math.random()*empty.length)];
  grid[i]=Math.random()<0.05?"bomb":(Math.random()<0.9?2:4);
  sound(500,.05);
}

function explode(index){
  const targets=[index,index-1,index+1,index-4,index+4];
  targets.forEach(i=>{
    if(i>=0 && i<16) grid[i]=0;
  });
  score+=100;
  sound(120,.3);
}

function move(dir){
  if(!playing||paused) return;
  let moved=false;

  for(let i=0;i<4;i++){
    let line=[],idxs=[];
    for(let j=0;j<4;j++){
      let idx=dir==="left"?i*4+j:
              dir==="right"?i*4+(3-j):
              dir==="up"?j*4+i:(3-j)*4+i;
      line.push(grid[idx]);
      idxs.push(idx);
    }

    line=line.filter(v=>v!==0);

    line.forEach((v,k)=>{
      if(v==="bomb"){
        explode(idxs[k]);
        line[k]=0;
        moved=true;
      }
    });

    line=line.filter(v=>v!==0);

    for(let k=0;k<line.length-1;k++){
      if(line[k]===line[k+1] && typeof line[k]==="number"){
        line[k]*=2;
        score+=line[k];
        sound(800,.08);
        line[k+1]=0;
        moved=true;
      }
    }

    line=line.filter(v=>v!==0);
    while(line.length<4) line.push(0);

    line.forEach((v,j)=>{
      if(grid[idxs[j]]!==v){
        grid[idxs[j]]=v;
        moved=true;
      }
    });
  }

  if(moved){
    spawn();
    draw();
  }

  if(gameOver()) endGame();
}

function gameOver(){
  if(grid.includes(0)) return false;
  for(let i=0;i<16;i++){
    if(i%4<3 && grid[i]===grid[i+1]) return false;
    if(i<12 && grid[i]===grid[i+4]) return false;
  }
  return true;
}

function endGame(){
  playing=false;
  sound(200,.5);

  if(score>bestScore){
    bestScore=score;
    localStorage.setItem("fusionBest",bestScore);
    bestEl.textContent=bestScore;
  }

  document.getElementById("finalScore").textContent=score;
  document.getElementById("gameover").classList.remove("hidden");

  if(typeof CrazyGames!=="undefined"){
    CrazyGames.SDK.game.gameplayStop();
    CrazyGames.SDK.ad.requestAd("midroll");
  }
}

function start(){
  grid=Array(16).fill(0);
  score=0;
  playing=true;
  paused=false;
  spawn();spawn();
  draw();
  document.getElementById("gameover").classList.add("hidden");

  if(typeof CrazyGames!=="undefined"){
    CrazyGames.SDK.game.gameplayStart();
  }
}

document.addEventListener("keydown",e=>{
  if(e.key==="ArrowLeft")move("left");
  if(e.key==="ArrowRight")move("right");
  if(e.key==="ArrowUp")move("up");
  if(e.key==="ArrowDown")move("down");
});

let sx=0,sy=0;
document.body.addEventListener("touchstart",e=>{
  sx=e.touches[0].clientX;
  sy=e.touches[0].clientY;
});
document.body.addEventListener("touchend",e=>{
  let dx=e.changedTouches[0].clientX-sx;
  let dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)>Math.abs(dy)){
    if(dx>50)move("right"); else if(dx<-50)move("left");
  }else{
    if(dy>50)move("down"); else if(dy<-50)move("up");
  }
});

function closeTutorial(){
  document.getElementById("tutorial").classList.add("hidden");
  start();
}

function draw(){
  gridEl.innerHTML="";
  scoreEl.textContent=score;

  grid.forEach(v=>{
    const d=document.createElement("div");
    d.className="tile";

    if(v==="bomb"){
      d.textContent="💣";
      d.classList.add("bomb");
    }
    else if(v){
      d.textContent=v;
      d.dataset.v = v;
    }

    gridEl.appendChild(d);
  });
}

function togglePause(){
  paused = !paused;
  document.getElementById("pauseScreen")
    .classList.toggle("hidden", !paused);
}
