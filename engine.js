/* Шахматный наставник: локальная реализация правил шахмат для учебного MVP. */
(function (root) {
  'use strict';
  const FILES = 'abcdefgh';
  const pieceValue = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
  function rc(sq) { return [Math.floor(sq / 8), sq % 8]; }
  function at(r,c) { return r * 8 + c; }
  function ok(r,c) { return r>=0 && r<8 && c>=0 && c<8; }
  function sqIndex(sq) { if(typeof sq === 'number') return sq; return (8-Number(sq[1]))*8 + FILES.indexOf(sq[0]); }
  function sqName(i) { const [r,c]=rc(i);return FILES[c]+(8-r); }
  function opponent(color) {return color==='w'?'b':'w';}
  function colorOf(p){return p?p[0]:null;}
  class ChessBoard {
    constructor(fen='start') {this.load(fen);}
    load(fen='start') {
      if (fen==='start') fen='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
      const parts=fen.trim().split(/\s+/);
      if(parts.length<4) throw new Error('Неверная позиция');
      this.board=Array(64).fill(null);this.turn=parts[1];this.castle=parts[2];this.ep=parts[3];
      this.half=Number(parts[4]||0);this.full=Number(parts[5]||1);
      this.history=[];
      const rows=parts[0].split('/');
      if(rows.length!==8) throw new Error('Неверная FEN-доска');
      rows.forEach((row,r)=>{let c=0;for(const a of row){
        if(/[1-8]/.test(a))c+=Number(a);
        else {if(c>7)throw new Error('Неверная FEN-доска');this.board[at(r,c)]=(/[A-Z]/.test(a)?'w':'b')+a.toLowerCase();c++;}
      }if(c!==8)throw new Error('Неверная FEN-строка');});
      return this;
    }
    fen(){let rows=[];for(let r=0;r<8;r++){let line='',empty=0;for(let c=0;c<8;c++){
      const p=this.board[at(r,c)];if(!p){empty++;continue;}if(empty){line+=empty;empty=0;}line+=p[0]==='w'?p[1].toUpperCase():p[1];
    }if(empty)line+=empty;rows.push(line);}return `${rows.join('/')} ${this.turn} ${this.castle||'-'} ${this.ep} ${this.half} ${this.full}`;}
    clone(){return new ChessBoard(this.fen());}
    get(square){return this.board[sqIndex(square)];}
    kingSquare(color){return this.board.findIndex(p=>p===color+'k');}
    isAttacked(square,by){
      const idx=sqIndex(square),[r,c]=rc(idx);
      const pr=r+(by==='w'?1:-1);
      for(const dc of [-1,1]) if(ok(pr,c+dc)&&this.board[at(pr,c+dc)]===by+'p')return true;
      const jumps=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
      for(const [dr,dc] of jumps)if(ok(r+dr,c+dc)&&this.board[at(r+dr,c+dc)]===by+'n')return true;
      const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
      for(let d=0;d<dirs.length;d++){const [dr,dc]=dirs[d];let nr=r+dr,nc=c+dc,steps=1;
        while(ok(nr,nc)){const p=this.board[at(nr,nc)];if(p){if(p[0]===by){
            if(steps===1&&p[1]==='k')return true;
            if(p[1]==='q'||(d<4&&p[1]==='r')||(d>=4&&p[1]==='b'))return true;
          }break;}nr+=dr;nc+=dc;steps++;}
      }return false;
    }
    inCheck(color=this.turn){const sq=this.kingSquare(color);return sq>=0&&this.isAttacked(sq,opponent(color));}
    pseudoMoves(color=this.turn){
      const result=[];const b=this.board;
      function push(from,to,extras={}){result.push({from,to,...extras});}
      const knight=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
      const dirsB=[[1,1],[1,-1],[-1,1],[-1,-1]],dirsR=[[1,0],[-1,0],[0,1],[0,-1]];
      for(let i=0;i<64;i++){
        const piece=b[i];if(!piece||piece[0]!==color)continue;
        const [r,c]=rc(i),type=piece[1];
        if(type==='p'){
          const dir=color==='w'?-1:1, start=color==='w'?6:1,promo=color==='w'?0:7;
          const oneR=r+dir;
          if(ok(oneR,c)&&!b[at(oneR,c)]){
            if(oneR===promo) for(const promotion of ['q','r','b','n'])push(i,at(oneR,c),{promotion});
            else push(i,at(oneR,c));
            if(r===start&&!b[at(r+2*dir,c)])push(i,at(r+2*dir,c),{double:true});
          }
          for(const dc of [-1,1]){
            if(!ok(oneR,c+dc))continue;const target=at(oneR,c+dc),captured=b[target];
            if(captured&&captured[0]!==color&&captured[1]!=='k'){
              if(oneR===promo)for(const promotion of ['q','r','b','n'])push(i,target,{promotion,capture:captured});
              else push(i,target,{capture:captured});
            }else if(this.ep!=='-'&&sqIndex(this.ep)===target&&!captured){
              const behind=at(r,c+dc);if(b[behind]===opponent(color)+'p')push(i,target,{enpassant:true,capture:opponent(color)+'p'});
            }
          }
        }else if(type==='n'||type==='k'){
          const steps=type==='n'?knight:[...dirsB,...dirsR];
          for(const [dr,dc] of steps){const nr=r+dr,nc=c+dc;if(!ok(nr,nc))continue;
            const to=at(nr,nc),target=b[to];if(!target||target[0]!==color&&target[1]!=='k')push(i,to,{...(target?{capture:target}:{})});
          }
          if(type==='k'&&!this.inCheck(color)){
            if(color==='w'&&i===60){
              if(this.castle.includes('K')&&b[63]==='wr'&&!b[61]&&!b[62]&&!this.isAttacked(61,'b')&&!this.isAttacked(62,'b'))push(60,62,{castle:'K'});
              if(this.castle.includes('Q')&&b[56]==='wr'&&!b[59]&&!b[58]&&!b[57]&&!this.isAttacked(59,'b')&&!this.isAttacked(58,'b'))push(60,58,{castle:'Q'});
            } else if(color==='b'&&i===4){
              if(this.castle.includes('k')&&b[7]==='br'&&!b[5]&&!b[6]&&!this.isAttacked(5,'w')&&!this.isAttacked(6,'w'))push(4,6,{castle:'k'});
              if(this.castle.includes('q')&&b[0]==='br'&&!b[3]&&!b[2]&&!b[1]&&!this.isAttacked(3,'w')&&!this.isAttacked(2,'w'))push(4,2,{castle:'q'});
            }
          }
        } else {
          const dirs=type==='b'?dirsB:type==='r'?dirsR:[...dirsB,...dirsR];
          for(const [dr,dc] of dirs){let nr=r+dr,nc=c+dc;while(ok(nr,nc)){
            const to=at(nr,nc),target=b[to];if(!target)push(i,to);
            else{if(target[0]!==color&&target[1]!=='k')push(i,to,{capture:target});break;}
            nr+=dr;nc+=dc;
          }}
        }
      }
      return result;
    }
    legalMoves(color=this.turn){return this.pseudoMoves(color).filter(m=>{const temp=this.clone();temp.turn=color;temp.applyRaw(m);return !temp.inCheck(color);});}
    applyRaw(move){
      const {from,to}=move,b=this.board,p=b[from],color=p[0],type=p[1],taken=b[to];
      if(type==='p'||taken||move.enpassant)this.half=0;else this.half++;
      if(type==='k')this.castle=this.castle.replace(color==='w'?/[KQ]/g:/[kq]/g,'');
      if(type==='r'){
        if(from===63)this.castle=this.castle.replace('K','');
        if(from===56)this.castle=this.castle.replace('Q','');
        if(from===7)this.castle=this.castle.replace('k','');
        if(from===0)this.castle=this.castle.replace('q','');
      }
      for(const [square,right] of [[63,'K'],[56,'Q'],[7,'k'],[0,'q']]) if(to===square)this.castle=this.castle.replace(right,'');
      b[to]=color+(move.promotion||type);b[from]=null;
      if(move.enpassant){const [tr,tc]=rc(to);b[at(tr+(color==='w'?1:-1),tc)]=null;}
      if(move.castle){
        if(move.castle==='K'){b[61]=b[63];b[63]=null;}
        else if(move.castle==='Q'){b[59]=b[56];b[56]=null;}
        else if(move.castle==='k'){b[5]=b[7];b[7]=null;}
        else if(move.castle==='q'){b[3]=b[0];b[0]=null;}
      }
      this.ep='-';
      if(type==='p'&&Math.abs(to-from)===16)this.ep=sqName((from+to)/2);
      this.turn=opponent(color);if(color==='b')this.full++;
      return move;
    }
    move(input){
      const from=sqIndex(input.from),to=sqIndex(input.to);
      let options=this.legalMoves().filter(m=>m.from===from&&m.to===to);
      if(!options.length)return null;
      let target=options.find(m=>m.promotion===(input.promotion||'q'))||options[0];
      const previous=this.fen();this.applyRaw(target);this.history.push({fen:previous,move:target});
      return {...target,from:sqName(from),to:sqName(to)};
    }
    undo(){const item=this.history.pop();if(!item)return null;const rest=this.history;this.load(item.fen);this.history=rest;return item.move;}
    isCheckmate(){return this.inCheck()&&!this.legalMoves().length;}
    isStalemate(){return !this.inCheck()&&!this.legalMoves().length;}
    isInsufficient(){const pcs=this.board.filter(Boolean);if(pcs.length===2)return true;
      if(pcs.length===3&&pcs.some(p=>p[1]==='n'||p[1]==='b'))return true;
      return false;
    }
    isGameOver(){return this.isCheckmate()||this.isStalemate()||this.isInsufficient()||this.half>=100;}
  }
  root.MentorChess={ChessBoard,sqIndex,sqName,pieceValue};
})(typeof window!=='undefined'?window:globalThis);
