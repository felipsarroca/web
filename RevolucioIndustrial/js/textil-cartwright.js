// SPDX-License-Identifier: AGPL-3.0-or-later
/* Teler mecànic d'ordit horitzontal: forma segons Barlow (1878, fig. 259) i manovella segons
   la patent de 1790 (Strickland, 1843). La data de 1785 identifica la primera patent, no aquest model. */
(function(){
  'use strict';
  const TAU=Math.PI*2;
  const clamp=q=>Math.max(0,Math.min(1,q));
  const ease=q=>{q=clamp(q);return q*q*(3-2*q);};
  const seg=(p,a,b)=>ease((p-a)/(b-a));
  const mix=(a,b,q)=>a+(b-a)*q;
  function state(p){
    p=clamp(p);const half=p<.5?0:1,q=p===1?1:p*2-half,sign=half===0?1:-1;
    const angle=TAU*2*p+Math.PI;
    const crank=[430,-297+35*Math.cos(angle),100+35*Math.sin(angle)];
    const y=crank[1]+Math.sqrt(180*180-(100-crank[2])**2);
    const x=mix(-325*sign,325*sign,seg(q,.30,.60));
    const shed=mix(-sign,sign,seg(q,0,.20));
    const centre=310-40*(40-y)/195,halfGap=45*Math.abs(shed)*(1-(40-y)/195);
    const kick=12*(seg(q,.30,.34)-seg(q,.34,.40));
    const wefts=[];
    if(p>=.15)wefts.push({y:p>=.5?-155:y,amount:p>=.5?1:clamp((x+270)/540),reverse:false});
    if(p>=.65)wefts.push({y:p>=.999?-152:y,amount:clamp((270-x)/540),reverse:true});
    const step=q<.30?0:q<.60?1:2;
    return {x,y,shed,boatY:y,boatZ:centre,upperZ:centre+halfGap,lowerZ:centre-halfGap,
      angle,camAngle:-TAU*p,crank,rodEnd:[430,y,100],half,q,step,
      pickerLeft:half===0?kick:0,pickerRight:half===1?kick:0,
      weaving:q>=.30&&q<.60,rows:Number(p>=.5)+Number(p>=.999),wefts,
      action:step===0?'Les lleves canvien els lliços i obren la calada':step===1?'El moll es dispara i impulsa la llançadora':'La manovella porta la pinta contra la tela'};
  }
  RI.TEXTIL_ESTATS.cartwright=state;
  function camRadius(beta,sign){
    const phase=((beta-Math.PI/2)/TAU%1+1)%1;
    return 40+11*sign*state(phase).shed;
  }
  /* Lleva en espiral que carrega el moll de la llançadora: puja a poc a poc i cau de cop.
     Mateixa llei que r_tir a assets/blender/cartwright_3d.py. Retorna 0 (disparat) … 1 (carregat). */
  function carregaMoll(p,costat){
    const u=(((p-(costat<0?.15:.65))%1)+1)%1;
    return u<.02?1-u/.02:Math.min(1,(u-.02)/.90);
  }
  RI.CARTWRIGHT_GEOMETRIA={state,camRadius,carregaMoll};
  RI.CARTWRIGHT_ESCENA={
    id:'cartwright',nom:'Teler mecànic',any:'1785 · patent',qui:'Edmund Cartwright',durada:18,
    pregunta:'I si la màquina fa sola tots els moviments de teixir?',
    intro:'Kay havia afegit un accessori al teler de sempre. <b>52 anys després</b>, Cartwright construeix una màquina nova: la força ve de fora i les lleves, els molls i els engranatges fan sols tot el cicle.',
    model:'Teler mecànic horitzontal · segons el gravat de Barlow i la patent de 1790',
    innovacio:{abans:'El teixidor fa cada moviment',ara:'La màquina els fa tots; la persona vigila'},
    fases:[
      {fins:.15,nom:'Obrir la calada',text:'La roda del molí fa girar els eixos. Dues lleves mouen els pedals: aquí no hi ha cap peu que els premi.',focus:['transmissio','llicos']},
      {fins:.30,nom:'Disparar la llançadora',text:'Una lleva en espiral ha anat tibant un moll. Quan el deixa anar, el moll estira el cordill i el tac llança la llançadora.',focus:['molls','llancadora']},
      {fins:.50,nom:'Atapeir la trama',text:'La manovella empeny i estira el batà, que pivota des de baix. La pinta porta el fil nou contra la tela.',focus:['eix','pinta']},
      {fins:1,nom:'Repetir i avançar sol',text:'El moll de l’altre costat torna la llançadora. L’eix lateral fa avançar l’ordit i enrotlla la tela sense aturar la màquina.',focus:['avanc','ordit','tela']}
    ],
    parts:{
      transmissio:{nom:'Roda del molí',text:'Porta la força de fora. A la fàbrica de Cartwright, a Doncaster, primer la feia un toro i, cap al 1788 o 1789, una màquina de vapor.'},
      eix:{nom:'Eix, lleves i manovella',text:'L’eix principal fa mitja volta per passada i porta les lleves. El cigonyal en fa una de sencera i mou el batà.'},
      molls:{nom:'Molls',text:'Les lleves en espiral els carreguen a poc a poc i els deixen anar de cop. Substitueixen l’estrebada del teixidor.'},
      llicos:{nom:'Lliços',text:'Pengen d’un corró. Dues lleves els fan pujar i baixar per obrir la calada.'},
      llancadora:{nom:'Llançadora i caixes',text:'La barqueta porta la trama d’una caixa a l’altra. Un tac de cuir la impulsa quan es dispara el moll.'},
      pinta:{nom:'Pinta i batà',text:'El batà pivota des de baix, no penja de dalt com el de Kay. La pinta atapeeix cada passada.'},
      ordit:{nom:'Bobines i ordit',text:'Els fils surten directament d’un plafó de bobines. Uns raspalls hi posen cola perquè no es trenquin.'},
      avanc:{nom:'Avanç automàtic',text:'Un eix lateral amb un vis sens fi a cada punta fa girar els corrons: deixa anar ordit i recull tela alhora.'},
      tela:{nom:'Tela',text:'Passa pel corró de davant i cau plegada en un calaix.'},
      bastidor:{nom:'Bastidor',text:'Llarg i estret, de fusta, amb quatre muntants de cap arrodonit. No té seient ni lloc per al teixidor.'}
    },
    clau:'Kay va accelerar un gest del teixidor. Cartwright va substituir tots els gestos per un mecanisme mogut per una força exterior.',
    batx:{titol:'Una idea de 1785 que va trigar dècades a triomfar',text:'El prototip patentat el 1785 tenia l’ordit vertical i, segons el mateix Cartwright, calien dos homes forts per moure’l una estona. El model d’aquí és el posterior, d’ordit horitzontal: segueix el gravat de Barlow i la manovella de la patent de 1790. Hi hem simplificat els fils i el tren de rodes, i no hi surten els mecanismes que aturaven la màquina si es trencava un fil. Els primers telers s’havien d’aturar sovint per encolar l’ordit. Barlow calcula que van caldre vint anys per demostrar cap avantatge sobre el teler manual.',font:'https://archive.org/details/historyprinciple00barluoft/page/236',fontNom:'A. Barlow (1878), The History and Principles of Weaving, p. 234–239'},
    real:{img:'img/real-cartwright-barlow-1878.jpg',titol:'Teler de Cartwright amb el plafó de bobines (fig. 259)',museu:'A. Barlow, The History and Principles of Weaving, 1878',lic:'Obra de domini públic · digitalització d’Internet Archive'}
  };
})();
