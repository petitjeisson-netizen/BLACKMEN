import React from 'react';
import { Platform, View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { Stack } from 'expo-router';

const HTML_CONTENT = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<title>Black Men</title>
<style>
*{margin:0;padding:0;box-sizing:border-box;}
body{background:#000;overflow:hidden;font-family:'Courier New',monospace; touch-action: none;}
canvas{display:block;image-rendering:pixelated;}
#hud{position:absolute;top:6px;left:6px;color:#fff;font-size:15px;z-index:10;
  text-shadow:2px 2px 0 #000;letter-spacing:1px;}
#screen{position:absolute;top:0;left:0;width:100%;height:100%;
  background:rgba(0,0,0,0.88);color:#fff;display:flex;flex-direction:column;
  align-items:center;justify-content:center;z-index:20;text-align:center;}
#screen h1{font-size:58px;color:#FFD700;letter-spacing:6px;
  text-shadow:4px 4px 0 #a07000,7px 7px 0 #503000;}
#screen p{font-size:13px;color:#ccc;margin:6px 0;letter-spacing:1px;}
#screen button{margin-top:18px;padding:12px 40px;font-size:20px;background:#FFD700;
  color:#000;border:4px solid #a07000;cursor:pointer;font-family:'Courier New',monospace;
  font-weight:bold;letter-spacing:2px;}
#screen button:hover{background:#ffe84d;}
#ctrl{position:absolute;bottom:8px;right:10px;color:#ffffffaa;font-size:12px;
  z-index:10;text-align:right;text-shadow:1px 1px 0 #000;}
</style>
</head>
<body>
<div id="hud">
  <span id="hlives">♥♥♥</span> &nbsp;
  SCORE:<span id="hpts">000000</span> &nbsp;
  ST:<span id="hlvl">1-1</span>
</div>
<div id="ctrl">← → MOVER | SPACE SALTAR | A GOLPE | S PATADA</div>
<div id="screen">
  <h1>BLACK<br>MEN</h1>
  <p style="color:#FFD700; font-size:14px; margin-top: -10px; margin-bottom: 10px; text-shadow: 1px 1px 0 #000; letter-spacing: 2px;">DESARROLLADOR JEISSON PETIT</p>
  <p>DOMINA LAS CALLES</p>
  <p style="font-size:11px;color:#666">← → MOVER | SPACE SALTAR | A GOLPE | S PATADA</p>
  <button id="btnPlay">► JUGAR</button>
</div>
<canvas id="game"></canvas>
<script>
var CV=document.getElementById("game"),ctx=CV.getContext("2d");
ctx.imageSmoothingEnabled=false;
CV.width=window.innerWidth; CV.height=window.innerHeight;
var W=CV.width,H=CV.height,GR=H-90;
var P=4;

var state="menu",keys={},score=0,lives=3,lvl=1,frameN=0;
var shakeN=0,combo=0,comboT=0,bgX=0,parts=[];

document.addEventListener("keydown",function(e){keys[e.key]=true;e.preventDefault();});
document.addEventListener("keyup",function(e){keys[e.key]=false;});
document.getElementById("btnPlay").onclick=startGame;

function dp(gx,gy,c){
  if(!c||c===".")return;
  ctx.fillStyle=c;
  ctx.fillRect(Math.round(gx)*P,Math.round(gy)*P,P,P);
}
function drawSprite(sprite,ox,oy,flipX){
  var rows=sprite.length,cols=sprite[0].length;
  for(var r=0;r<rows;r++){
    for(var c=0;c<cols;c++){
      var col=sprite[r][c];
      if(!col||col===".")continue;
      var px2=flipX?(cols-1-c):c;
      dp(ox+px2,oy+r,col);
    }
  }
}

// Player colors - Black man
var PSK="#3D1C00", PDK="#2A1000", PEY="#FFD700", PHR="#111",
    PSH="#1a1a1a", PPT="#111122", PBK="#000", PWH="#fff",
    PGL="#FFD700"; // gold accent

// Enemy colors
var ESK="#D4956A",EH="#111",ES="#8B0000",EEY="#fff";

// ---- PLAYER SPRITES ----
var IDLE=[
  [".",".",PHR,PHR,PHR,PHR,PHR,PHR,".",".","."],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".","." ],
  [".",PHR,PSK,PSK,PEY,PSK,PEY,PSK,PHR,".","." ],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".","." ],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".","." ],
  [".",".",PHR,PHR,PHR,PHR,PHR,PHR,".",".","."],
  [".",PSK,PSH,PSH,PSH,PSH,PSH,PSH,PSK,".","."],
  [".",PSK,PSH,PSH,PSH,PSH,PSH,PSH,PSK,".","."],
  [".",PGL,PPT,PPT,PPT,PPT,PPT,PPT,PGL,".","."],
  [".",".",".",PPT,PPT,".",".",PPT,PPT,".","." ],
  [".",".",".",PPT,PPT,".",".",PPT,PPT,".","." ],
  [".",".",".",PBK,PBK,PBK,".",PBK,PBK,PBK,"."]
];
var WALK1=[
  [".",".",PHR,PHR,PHR,PHR,PHR,PHR,".",".","."],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".","." ],
  [".",PHR,PSK,PSK,PEY,PSK,PEY,PSK,PHR,".","." ],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".","." ],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".","." ],
  [".",".",PHR,PHR,PHR,PHR,PHR,PHR,".",".","."],
  [PSK,".",PSH,PSH,PSH,PSH,PSH,PSH,".",PSK,"."],
  [PSK,".",PSH,PSH,PSH,PSH,PSH,PSH,".",PSK,"."],
  [PGL,".",PPT,PPT,PPT,PPT,PPT,PPT,".",PGL,"."],
  [".",".",".",PPT,PPT,PPT,".",".",".",".","." ],
  [".",".",".",".",".",".",PPT,PPT,".",".","." ],
  [".",".",".",PBK,PBK,".",".",".",PBK,PBK,"."]
];
var WALK2=[
  [".",".",PHR,PHR,PHR,PHR,PHR,PHR,".",".","."],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".","." ],
  [".",PHR,PSK,PSK,PEY,PSK,PEY,PSK,PHR,".","." ],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".","." ],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".","." ],
  [".",".",PHR,PHR,PHR,PHR,PHR,PHR,".",".","."],
  [PSK,".",PSH,PSH,PSH,PSH,PSH,PSH,".",PSK,"."],
  [PSK,".",PSH,PSH,PSH,PSH,PSH,PSH,".",PSK,"."],
  [PGL,".",PPT,PPT,PPT,PPT,PPT,PPT,".",PGL,"."],
  [".",".",".",".",".",".",PPT,PPT,PPT,".","." ],
  [".",".",".",PPT,PPT,PPT,".",".",".",".","." ],
  [".",".",".",PBK,PBK,".",".",".",PBK,PBK,"."]
];
var PUNCH=[
  [".",".",PHR,PHR,PHR,PHR,PHR,PHR,".",".",".",".",".","."],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".",".",".",".","." ],
  [".",PHR,PSK,PSK,PEY,PSK,PEY,PSK,PHR,".",".",".",".","." ],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".",".",".",".","." ],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".",".",".",".","." ],
  [".",".",PHR,PHR,PHR,PHR,PHR,PHR,".",".",".",".",".","." ],
  [".",PSK,PSH,PSH,PSH,PSH,PSH,PSH,PSK,PSK,PSK,PDK,PDK,PDK],
  [".",PSK,PSH,PSH,PSH,PSH,PSH,PSH,".",".",".",".",".","."],
  [PGL,".",PPT,PPT,PPT,PPT,PPT,PPT,".",".",".",".",".","."],
  [".",".",".",PPT,PPT,".",".",".",".",".",".",".",".","."],
  [".",".",".",PPT,PPT,".",".",PPT,PPT,".",".",".",".","." ],
  [".",".",".",PBK,PBK,PBK,".",PBK,PBK,PBK,".",".",".","."]
];
var KICK=[
  [".",".",PHR,PHR,PHR,PHR,PHR,PHR,".",".",".",".",".","."],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".",".",".",".","." ],
  [".",PHR,PSK,PSK,PEY,PSK,PEY,PSK,PHR,".",".",".",".","." ],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".",".",".",".","." ],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".",".",".",".","." ],
  [".",".",PHR,PHR,PHR,PHR,PHR,PHR,".",".",".",".",".","." ],
  [".",PSK,PSH,PSH,PSH,PSH,PSH,PSH,PSK,".",".",".",".","." ],
  [".",PSK,PSH,PSH,PSH,PSH,PSH,PSH,PSK,".",".",".",".","." ],
  [PGL,".",PPT,PPT,PPT,PPT,PPT,PPT,PPT,PPT,PPT,PBK,PBK,PBK],
  [".",".",".",PPT,PPT,".",".",".",".",".",".",".",".","." ],
  [".",".",".",PPT,PPT,".",".",".",".",".",".",".",".","." ],
  [".",".",".",PBK,PBK,PBK,".",".",".",".",".",".",".","."]
];
var PJUMP=[
  [".",".",PHR,PHR,PHR,PHR,PHR,PHR,".",".","."],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".","." ],
  [".",PHR,PSK,PSK,PEY,PSK,PEY,PSK,PHR,".","." ],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".","." ],
  [".",PHR,PSK,PSK,PSK,PSK,PSK,PSK,PHR,".","." ],
  [".",".",PHR,PHR,PHR,PHR,PHR,PHR,".",".","."],
  [PSK,".",PSH,PSH,PSH,PSH,PSH,PSH,".",PSK,"."],
  [PSK,".",PSH,PSH,PSH,PSH,PSH,PSH,".",PSK,"."],
  [PGL,".",PPT,PPT,PPT,PPT,PPT,PPT,".",PGL,"."],
  [".",".",".",".",PPT,PPT,".",".",".",".","."],
  [".",".",".",PPT,".",".",".",".",PPT,".","."],
  [".",".",".",PBK,".",".",".",".",PBK,".","." ]
];

// Enemy sprites (thug)
var EIDLE=[
  [".",".",".",EH,EH,EH,EH,EH,".",".",".","."],
  [".",".",".",ESK,ESK,ESK,ESK,ESK,ESK,".",".","." ],
  [".",".",".",ESK,ESK,EEY,ESK,EEY,ESK,".",".","." ],
  [".",".",".",ESK,ESK,"#c00",ESK,ESK,ESK,".",".","." ],
  [".",".",".",ESK,ESK,ESK,ESK,ESK,ESK,".",".","." ],
  [".",".",".",EH,EH,EH,EH,EH,EH,".",".","." ],
  [".",ESK,ES,ES,ES,ES,ES,ES,ES,ESK,".","."  ],
  [".",ESK,ES,ES,ES,ES,ES,ES,ES,ESK,".","."  ],
  [".",".",".",ES,ES,ES,ES,ES,ES,ES,".","." ],
  [".",".",".",ES,ES,".",".",ES,ES,".",".","." ],
  [".",".",".",ES,ES,".",".",ES,ES,".",".","." ],
  [".",".",".",EH,EH,EH,".",EH,EH,EH,".","." ]
];
var EWALK=[
  [".",".",".",EH,EH,EH,EH,EH,".",".",".","."],
  [".",".",".",ESK,ESK,ESK,ESK,ESK,ESK,".",".","." ],
  [".",".",".",ESK,ESK,EEY,ESK,EEY,ESK,".",".","." ],
  [".",".",".",ESK,ESK,"#c00",ESK,ESK,ESK,".",".","." ],
  [".",".",".",ESK,ESK,ESK,ESK,ESK,ESK,".",".","." ],
  [".",".",".",EH,EH,EH,EH,EH,EH,".",".","." ],
  [".",ESK,ES,ES,ES,ES,ES,ES,ES,ESK,".","."  ],
  [".",ESK,ES,ES,ES,ES,ES,ES,ES,ESK,".","."  ],
  [".",".",".",ES,ES,ES,ES,ES,ES,ES,".","." ],
  [".",".",".",ES,ES,ES,".",".",".",".",".","." ],
  [".",".",".",".",".",".",ES,ES,ES,".",".","." ],
  [".",".",".",EH,EH,".",".",EH,EH,EH,".","." ]
];

// ---- GAME STATE ----
var pl;
function initPl(){
  pl={x:120,y:GR,w:11*P,h:12*P,vx:0,vy:0,jump:false,
    atk:0,kick:0,hit:0,icd:0,face:1,af:0,at:0};
}
var enms=[];
function initEnms(){
  enms=[];
  for(var i=0;i<2+lvl;i++) spawnE(W+120+i*300);
}
function spawnE(x){
  enms.push({x:x,y:GR,w:12*P,h:12*P,
    vx:-(0.9+Math.random()*0.5+lvl*0.2),vy:0,
    hp:2+lvl,mhp:2+lvl,hit:0,atk:0,af:0,at:0,face:-1});
}

function spawnP(x,y,c,n){
  n=n||8;
  for(var i=0;i<n;i++){
    parts.push({x:x,y:y,vx:(Math.random()-.5)*5,vy:(Math.random()-.5)*5-2,
      life:1,c:c,r:Math.round(3+Math.random()*3)});
  }
}
function spawnTxt(x,y,t,c){
  parts.push({float:true,x:x,y:y,vy:-1.3,life:1.5,t:t,c:c,sz:15});
}

var GV=0.72,SPD=5;
function updatePl(){
  if(pl.icd>0)pl.icd--;
  if(pl.atk>0)pl.atk--;
  if(pl.kick>0)pl.kick--;
  if(pl.hit>0)pl.hit--;
  pl.vx=0;
  if(keys["ArrowRight"]){pl.vx=SPD;pl.face=1;}
  if(keys["ArrowLeft"]){pl.vx=-SPD;pl.face=-1;}
  if((keys[" "]||keys["ArrowUp"])&&!pl.jump){pl.vy=-17;pl.jump=true;}
  if((keys["a"]||keys["A"])&&pl.atk===0){pl.atk=20;doAtk("p");}
  if((keys["s"]||keys["S"])&&pl.kick===0){pl.kick=24;doAtk("k");}
  pl.vy+=GV; pl.x+=pl.vx; pl.y+=pl.vy;
  if(pl.y>=GR){pl.y=GR;pl.vy=0;pl.jump=false;}
  pl.x=Math.max(8,Math.min(W-pl.w-8,pl.x));
  bgX-=pl.vx*0.5;
  pl.at++; if(pl.at>7){pl.af=(pl.af+1)%4;pl.at=0;}
}

function doAtk(t){
  var rng=t==="k"?95:70,dmg=t==="k"?2:1,hit=false;
  for(var i=0;i<enms.length;i++){
    var e=enms[i];
    var dx=(e.x+e.w/2)-(pl.x+pl.w/2);
    if(Math.abs(dx)<rng&&Math.sign(dx)===pl.face&&Math.abs(e.y-pl.y)<55){
      e.hp-=dmg;e.hit=14;shakeN=t==="k"?7:4;
      hit=true;combo++;comboT=130;
      spawnP(e.x+e.w/2,e.y-e.h/2,t==="k"?"#ff0":"#FFD700",10);
      if(combo>1)spawnTxt(e.x,e.y-e.h-8,combo+"x COMBO!","#FFD700");
      if(e.hp<=0)killE(e);
    }
  }
  if(!hit)combo=0;
}
function killE(e){
  var pts=(10+combo*5)*lvl; score+=pts;
  spawnP(e.x+e.w/2,e.y-e.h/2,"#FFD700",18);
  spawnTxt(e.x,e.y-e.h-16,"+"+pts,"#0f0");
  enms=enms.filter(function(x){return x!==e;});
  if(enms.length===0){
    lvl++;spawnTxt(W/2-50,H/2,"CALLE "+lvl+"!","#0ff");
    setTimeout(initEnms,1800);
  }
}
function updateEnms(){
  for(var i=0;i<enms.length;i++){
    var e=enms[i];
    if(e.hit>0)e.hit--;
    if(e.atk>0)e.atk--;
    var dx=(pl.x+pl.w/2)-(e.x+e.w/2);
    e.face=Math.sign(dx);
    if(Math.abs(dx)>58){e.x+=Math.sign(dx)*Math.abs(e.vx);}
    else if(e.atk===0){
      e.atk=65;
      if(pl.icd===0){
        lives--;pl.icd=65;pl.hit=16;shakeN=12;combo=0;
        spawnP(pl.x+pl.w/2,pl.y-pl.h/2,"#f00",12);
        if(lives<=0)gameOver();
      }
    }
    e.vy+=GV;e.y+=e.vy;
    if(e.y>=GR){e.y=GR;e.vy=0;}
    e.at++;if(e.at>10){e.af=(e.af+1)%2;e.at=0;}
  }
}
function updateParts(){
  parts=parts.filter(function(p){return p.life>0;});
  parts.forEach(function(p){
    if(p.float){p.y+=p.vy;p.life-=0.014;}
    else{p.x+=p.vx;p.y+=p.vy;p.vy+=0.1;p.life-=0.03;}
  });
}

// ---- URBAN NIGHT BACKGROUND (SNES style) ----
function drawBg(){
  // Night sky
  ctx.fillStyle="#0a0a1e";
  ctx.fillRect(0,0,W,GR-40);

  // Stars
  ctx.fillStyle="#fff";
  var stars=[[50,20],[120,45],[200,15],[310,38],[450,22],[600,50],[700,18],[820,35],[950,12],[1100,42],[1200,28]];
  for(var si=0;si<stars.length;si++){
    var st=stars[si];
    var blink=Math.sin(frameN*0.05+si)*0.5+0.5;
    ctx.globalAlpha=0.4+blink*0.6;
    ctx.fillRect(st[0],st[1],2,2);
  }
  ctx.globalAlpha=1;

  // Moon
  ctx.fillStyle="#FFFDE0";
  ctx.beginPath();ctx.arc(W-100,50,30,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="#F0E060";
  ctx.beginPath();ctx.arc(W-100,50,22,0,Math.PI*2);ctx.fill();

  // FAR buildings (dark silhouettes)
  var boff1=Math.round((bgX*0.15)%(W+600))-600;
  var farB=[
    {w:90,h:200},{w:70,h:260},{w:110,h:180},{w:60,h:300},
    {w:100,h:220},{w:80,h:240},{w:120,h:170},{w:75,h:280},
    {w:95,h:195},{w:65,h:310}
  ];
  for(var fi=0;fi<farB.length;fi++){
    var fb=farB[fi];
    var fx=((boff1+fi*130)%(W+700))-130;
    var fy=GR-40-fb.h;
    ctx.fillStyle="#0d1020";
    ctx.fillRect(fx,fy,fb.w,fb.h);
    // windows (lit up randomly)
    for(var wy=fy+10;wy<GR-50;wy+=18){
      for(var wx=fx+6;wx<fx+fb.w-6;wx+=14){
        var lit=Math.sin(fi*7+wx*0.3+wy*0.2)>0.3;
        ctx.fillStyle=lit?"#FFEE88":"#111830";
        ctx.fillRect(wx,wy,8,10);
        if(lit){
          ctx.fillStyle="rgba(255,238,136,0.15)";
          ctx.fillRect(wx-2,wy-2,12,14);
        }
      }
    }
    // rooftop details
    ctx.fillStyle="#0a0e1a";
    ctx.fillRect(fx+fb.w/2-5,fy-16,10,18);// antenna
    ctx.fillStyle="#f00";
    if(Math.floor(frameN/30)%2===0)ctx.fillRect(fx+fb.w/2-2,fy-18,4,4);// blinking light
  }

  // MID buildings (closer, more detailed)
  var boff2=Math.round((bgX*0.4)%(W+500))-400;
  var midB=[
    {w:120,h:150,c:"#141428"},{w:100,h:170,c:"#101022"},
    {w:140,h:130,c:"#18182e"},{w:90,h:180,c:"#0e0e20"},
    {w:110,h:145,c:"#141428"}
  ];
  for(var mi=0;mi<midB.length;mi++){
    var mb=midB[mi];
    var mx2=((boff2+mi*200)%(W+600))-180;
    var my=GR-40-mb.h;
    ctx.fillStyle=mb.c;
    ctx.fillRect(mx2,my,mb.w,mb.h);
    // neon sign on building
    var nc=["#f0f","#0ff","#f90","#0f0"][mi%4];
    ctx.fillStyle=nc;
    ctx.shadowColor=nc; ctx.shadowBlur=8;
    ctx.fillRect(mx2+mb.w/2-20,my+20,40,14);
    ctx.shadowBlur=0;
    ctx.fillStyle="#000";
    ctx.font="bold 10px Courier New";
    ctx.fillText(["BAR","CLUB","24H","GYM"][mi%4],mx2+mb.w/2-12,my+31);
    // windows
    for(var wy2=my+40;wy2<GR-50;wy2+=20){
      for(var wx2=mx2+8;wx2<mx2+mb.w-8;wx2+=16){
        var lit2=Math.sin(mi*5+wx2*0.4+wy2*0.3)>0.2;
        ctx.fillStyle=lit2?"#FFEE88":"#0a0a18";
        ctx.fillRect(wx2,wy2,8,10);
      }
    }
  }

  // SIDEWALK
  ctx.fillStyle="#1a1a2a";
  ctx.fillRect(0,GR-40,W,44);
  // sidewalk tiles
  var toff=Math.round(bgX*0.9)%64;
  for(var ti=0;ti<Math.ceil(W/64)+2;ti++){
    ctx.fillStyle="#222235";
    ctx.fillRect(ti*64+toff-64,GR-40,1,44);
  }
  ctx.fillStyle="#111122";
  ctx.fillRect(0,GR-40,W,3);

  // ROAD
  ctx.fillStyle="#111118";
  ctx.fillRect(0,GR,W,H-GR);
  // road lines (yellow dashes)
  ctx.fillStyle="#FFD700";
  var roff=Math.round(bgX)%80;
  for(var ri=0;ri<Math.ceil(W/80)+2;ri++){
    ctx.fillRect(ri*80+roff-80,GR+Math.round((H-GR)/2)-3,40,5);
  }
  // road edge white lines
  ctx.fillStyle="#fff";
  ctx.fillRect(0,GR,W,3);
  ctx.fillRect(0,H-4,W,4);

  // STREETLIGHTS
  var loff2=Math.round(bgX*0.95)%200;
  for(var li=0;li<Math.ceil(W/200)+3;li++){
    var lx=li*200+loff2-200;
    var ly=GR-120;
    // pole
    ctx.fillStyle="#333344";
    ctx.fillRect(lx,ly,6,120);
    // arm
    ctx.fillStyle="#333344";
    ctx.fillRect(lx-20,ly,26,6);
    // lamp
    ctx.fillStyle="#FFEE88";
    ctx.shadowColor="#FFEE88"; ctx.shadowBlur=20;
    ctx.beginPath();ctx.arc(lx-20,ly+3,10,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;
    // light cone
    ctx.fillStyle="rgba(255,238,136,0.06)";
    ctx.beginPath();
    ctx.moveTo(lx-20,ly+3);
    ctx.lineTo(lx-70,GR-40);
    ctx.lineTo(lx+30,GR-40);
    ctx.closePath();ctx.fill();
  }

  // GRAFFITI on sidewalk wall
  var groff=Math.round(bgX*0.5)%300;
  var graffiti=["#f0f","#0ff","#f90"];
  for(var gi=0;gi<4;gi++){
    var gx=((groff+gi*300)%(W+400))-200;
    ctx.fillStyle=graffiti[gi%3];
    ctx.shadowColor=graffiti[gi%3]; ctx.shadowBlur=4;
    ctx.font="bold 22px Courier New";
    ctx.fillText(["BMXCREW","STREETS","BLKMEN","UNTAMED"][gi],gx,GR-8);
    ctx.shadowBlur=0;
  }

  // TRASH CANS
  var tcoff=Math.round(bgX*0.85)%250;
  for(var tci=0;tci<4;tci++){
    var tcx=((tcoff+tci*250)%(W+300))-200;
    var tcy=GR-50;
    ctx.fillStyle="#222";
    ctx.fillRect(tcx,tcy,22,30);
    ctx.fillStyle="#333";
    ctx.fillRect(tcx-2,tcy-4,26,7);
    ctx.fillStyle="#444";
    ctx.fillRect(tcx+4,tcy+5,4,18);
    ctx.fillRect(tcx+14,tcy+5,4,18);
  }
}

function getPlFrame(){
  if(pl.atk>12)return PUNCH;
  if(pl.kick>16)return KICK;
  if(pl.jump)return PJUMP;
  if(pl.vx!==0)return pl.af%2===0?WALK1:WALK2;
  return IDLE;
}
function drawShadow(x,y,w){
  ctx.fillStyle="rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(x+w/2,GR-2,w*.45,7,0,0,Math.PI*2);
  ctx.fill();
}
function drawHPbar(e){
  var bw=e.w+6,bx=e.x-3,by=e.y-e.h-18;
  ctx.fillStyle="#111";ctx.fillRect(bx,by,bw,8);
  var pct=e.hp/e.mhp;
  ctx.fillStyle=pct>.5?"#00cc00":pct>.25?"#cccc00":"#cc0000";
  ctx.fillRect(bx,by,Math.round(bw*pct),8);
  ctx.strokeStyle="#000";ctx.lineWidth=1;ctx.strokeRect(bx,by,bw,8);
}
function drawParts(){
  for(var i=0;i<parts.length;i++){
    var p=parts[i];
    ctx.globalAlpha=Math.max(0,p.life*.9);
    if(p.float){
      ctx.fillStyle=p.c;
      ctx.font="bold "+p.sz+"px 'Courier New'";
      ctx.fillText(p.t,p.x,p.y);
    } else {
      ctx.fillStyle=p.c;
      var r=Math.max(0.5,p.r*p.life);
      ctx.fillRect(Math.round(p.x-r),Math.round(p.y-r),Math.round(r*2),Math.round(r*2));
    }
  }
  ctx.globalAlpha=1;
}
function drawHUD(){
  var lv=""; for(var i=0;i<Math.max(0,lives);i++) lv+="♥ ";
  document.getElementById("hlives").textContent=lv;
  document.getElementById("hpts").textContent=String(score).padStart(6,"0");
  document.getElementById("hlvl").textContent=lvl+"-1";
  if(comboT>0&&combo>1){
    comboT--;
    ctx.globalAlpha=Math.min(1,comboT/40);
    ctx.fillStyle="#FFD700";
    ctx.font="bold "+(18+combo*2)+"px 'Courier New'";
    ctx.fillText(combo+"x COMBO!",W/2-60,52);
    ctx.globalAlpha=1;
    if(comboT===0)combo=0;
  }
}
function gameOver(){
  state="over";
  var s=document.getElementById("screen");
  s.innerHTML='<h1 style="color:#f33">GAME OVER</h1><p>SCORE: <b style="color:#FFD700;font-size:26px">'+String(score).padStart(6,"0")+'</b></p><br><button onclick="location.reload()">REINTENTAR</button>';
  s.style.display="flex";
}
function startGame(){
  document.getElementById("screen").style.display="none";
  state="play";score=0;lives=3;lvl=1;combo=0;
  initPl();initEnms();
}

function loop(){
  frameN++;
  if(state==="play"){updatePl();updateEnms();updateParts();}
  var sx=shakeN>0?(Math.random()-.5)*shakeN:0;
  var sy=shakeN>0?(Math.random()-.5)*shakeN:0;
  if(shakeN>0)shakeN=Math.max(0,shakeN-.8);
  ctx.save();
  if(shakeN>0)ctx.translate(Math.round(sx),Math.round(sy));
  drawBg();
  if(state==="play"){
    for(var si=0;si<enms.length;si++) drawShadow(enms[si].x,enms[si].y,enms[si].w);
    drawShadow(pl.x,pl.y,pl.w);
    enms.sort(function(a,b){return a.y-b.y;});
    for(var ei=0;ei<enms.length;ei++){
      var e=enms[ei];
      drawHPbar(e);
      var esh=e.hit>0?Math.round((Math.random()-.5)*3):0;
      drawSprite(e.af===0?EIDLE:EWALK,
        Math.round((e.x+esh)/P),Math.round((e.y-e.h+esh)/P),e.face<0);
    }
    var psh=pl.hit>0?Math.round((Math.random()-.5)*3):0;
    ctx.globalAlpha=(pl.icd>0&&Math.floor(pl.icd/5)%2)?0.35:1;
    drawSprite(getPlFrame(),
      Math.round((pl.x+psh)/P),Math.round((pl.y-pl.h+psh)/P),pl.face<0);
    ctx.globalAlpha=1;
    drawParts();
    drawHUD();
  }
  ctx.restore();
  requestAnimationFrame(loop);
}

loop();
window.addEventListener("resize",function(){CV.width=window.innerWidth;CV.height=window.innerHeight;});
</script>
</body>
</html>`;

export default function GameScreen() {
  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <Stack.Screen options={{ title: 'Black Men', headerShown: true }} />
        <iframe
          srcDoc={HTML_CONTENT}
          style={{ width: '100%', height: '100%', border: 'none' }}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Black Men', headerShown: true }} />
      <WebView 
        source={{ html: HTML_CONTENT }}
        style={{ flex: 1 }}
        scrollEnabled={false}
        bounces={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000'
  }
});
