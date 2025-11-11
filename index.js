const gridSize=9;
let totalScore=0;
let currentLevel=1;
const maxLevel=100;
let timerInterval;
let seconds=0;

// 100 farklı sticker emojisi
const levelStickers=['🐱','🐶','🐼','🦊','🐰','🦁','🐷','🐸','🐵','🐔','🦄','🐙','🐯','🐨','🐧','🐴','🐝','🐢','🐍','🦖','🐬','🦢','🦉','🦋','🦇','🐠','🐡','🦑','🦐','🦞','🦀','🐙','🐚','🦩','🦜','🐝','🦋','🐞','🦗','🕷','🦂','🐢','🐊','🦎','🐍','🐉','🦕','🦖','🐇','🐿','🦔','🐎','🐖','🐏','🐑','🦙','🐐','🦌','🦒','🐪','🐫','🦘','🦥','🦦','🦨','🦡','🐘','🦏','🦛','🐁','🐀','🐿','🦔','🦇','🦉','🦅','🦆','🦢','🦩','🦚','🦜','🐓','🦃','🦤','🐕','🐩','🦮','🐕‍🦺','🐈','🐈‍⬛'];

// DOM yüklenince grid oluştur ve localStorage yükle
document.addEventListener('DOMContentLoaded', function(){
    const sudokuGrid=document.getElementById("sudoku-grid");
    for(let row=0;row<gridSize;row++){
        const newRow=document.createElement("tr");
            for(let col=0;col<gridSize;col++){
                const cell=document.createElement("td");
                const input=document.createElement("input");
                input.type="text"; input.maxLength=1; input.pattern="[1-9]";
                input.className="cell";
                input.id = `cell-${row}-${col}`;
                cell.appendChild(input);
                newRow.appendChild(cell);
            }
        sudokuGrid.appendChild(newRow);
    }
    startTimer();

    // Kaydedilmiş skor ve seviye yükle
    const savedScore=localStorage.getItem('sudokuScore');
    const savedLevel=localStorage.getItem('sudokuLevel');
    if(savedScore) totalScore=parseInt(savedScore);
    if(savedLevel) currentLevel=parseInt(savedLevel);
    document.getElementById('total-score').textContent=totalScore;
    document.getElementById('level-display').textContent=currentLevel;
});

// Timer
function startTimer(){
    clearInterval(timerInterval);
    seconds=0;
    updateTimerDisplay();
    timerInterval=setInterval(()=>{seconds++; updateTimerDisplay();},1000);
}
function stopTimer(){clearInterval(timerInterval);}
function updateTimerDisplay(){
    const m=Math.floor(seconds/60), s=seconds%60;
    document.getElementById("timer").textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

// Puan ve seviye
function addScore(points){
    totalScore+=points;
    document.getElementById("total-score").textContent=totalScore;
    localStorage.setItem('sudokuScore',totalScore);
    const oldLevel=currentLevel;
    currentLevel=Math.min(maxLevel, Math.floor(totalScore/10)+1);
    document.getElementById("level-display").textContent=currentLevel;
    localStorage.setItem('sudokuLevel',currentLevel);
    if(currentLevel>oldLevel) levelUp(currentLevel);
}

// Seviye geçişi
function levelUp(level){
    alert(`Tebrikler! Seviye ${level}’e ulaştın 🎉`);
    addStickers(level);
    const container=document.querySelector('.sudoku-container');
    container.classList.add('level-up-glow');
    setTimeout(()=>container.classList.remove('level-up-glow'),800);

    const themeNumber = ((Math.floor(level/10))%5)+1;
    document.body.classList.remove('theme-1','theme-2','theme-3','theme-4','theme-5');
    document.body.classList.add(`theme-${themeNumber}`);
}

// Sticker ekleme
function addStickers(level){
    const container=document.querySelector('.sudoku-container');
    const cells=document.querySelectorAll('.cell');
    const emoji=levelStickers[(level-1)%levelStickers.length];
    let stickerCount=Math.min(3+Math.floor(level/10),15);
    let animationDuration=Math.max(0.5,2-level/50);
    for(let i=0;i<stickerCount;i++){
        const randomCell=cells[Math.floor(Math.random()*cells.length)];
    const rect=randomCell.getBoundingClientRect();
    const containerRect=container.getBoundingClientRect();
        const sticker=document.createElement('div');
        sticker.className='sticker';
        sticker.textContent=emoji;
    sticker.style.left = `${rect.left - containerRect.left}px`;
    sticker.style.top = `${rect.top - containerRect.top - 50}px`;
    sticker.style.animationDuration = `${animationDuration}s`;
        if(level>=50 && i%2===0) sticker.classList.add('sticker-spin');
        else if(level>=30) sticker.classList.add('sticker-wobble');
        container.appendChild(sticker);
        setTimeout(()=>sticker.remove(),animationDuration*1000+200);
    }
}

// Sudoku işlemleri
document.getElementById("solve-btn").addEventListener("click",solveSudoku);
document.getElementById("new-btn").addEventListener("click",generateRandomSudoku);
document.getElementById("reset-btn").addEventListener("click",resetSudoku);

async function solveSudoku(){
    stopTimer();
    const sudokuArray=[];
    for(let row=0;row<gridSize;row++){
        sudokuArray[row]=[];
        for(let col=0;col<gridSize;col++){
            const val=document.getElementById(`cell-${row}-${col}`).value;
            sudokuArray[row][col]=val!==""?parseInt(val)||0:0;
        }
    }
    resetCellColors();
    if(!isGridValid(sudokuArray)){alert("Sudoku geçersiz! Kırmızı hücreleri kontrol et."); return;}
    for(let row=0;row<gridSize;row++){
        for(let col=0;col<gridSize;col++){
            const cell=document.getElementById(`cell-${row}-${col}`);
            if(sudokuArray[row][col]!==0) cell.classList.add("user-input");
        }
    }
    if(solveSudokuHelper(sudokuArray)){
        for(let row=0;row<gridSize;row++){
            for(let col=0;col<gridSize;col++){
                const cell=document.getElementById(`cell-${row}-${col}`);
                if(!cell.classList.contains("user-input")){
                    cell.value=sudokuArray[row][col];
                    cell.classList.add("solved");
                    await sleep(20);
                }
            }
        }
        addScore(10);
        const completedTime=document.getElementById("timer").textContent;
        document.getElementById("completed-time").textContent=completedTime;
        addStickers(currentLevel);
        stopTimer();
    }else{alert("Bu Sudoku için çözüm yok.");}
}

function resetCellColors(){
    for(let row=0;row<gridSize;row++){
        for(let col=0;col<gridSize;col++){
            document.getElementById(`cell-${row}-${col}`).style.backgroundColor="";
        }
    }
}
function isGridValid(board){
    let valid=true;
    for(let row=0;row<gridSize;row++){
        for(let col=0;col<gridSize;col++){
            const num=board[row][col];
            if(num!==0){
                board[row][col]=0;
                if(!isValidMove(board,row,col,num)){
                    valid=false;
                    document.getElementById(`cell-${row}-${col}`).style.backgroundColor="#F44336";
                }
                board[row][col]=num;
            }
        }
    }
    return valid;
}
function solveSudokuHelper(board){
    for(let row=0;row<gridSize;row++){
        for(let col=0;col<gridSize;col++){
            if(board[row][col]===0){
                for(let num=1;num<=9;num++){
                    if(isValidMove(board,row,col,num)){
                        board[row][col]=num;
                        if(solveSudokuHelper(board)) return true;
                        board[row][col]=0;
                    }
                }
                return false;
            }
        }
    }
    return true;
}
function isValidMove(board,row,col,num){
    for(let i=0;i<gridSize;i++){
        if(board[row][i]===num || board[i][col]===num) return false;
    }
    const startRow=Math.floor(row/3)*3, startCol=Math.floor(col/3)*3;
    for(let i=startRow;i<startRow+3;i++){
        for(let j=startCol;j<startCol+3;j++){
            if(board[i][j]===num) return false;
        }
    }
    return true;
}
function sleep(ms){return new Promise(resolve=>setTimeout(resolve,ms));}

// Sudoku üretimi ve reset
function generateRandomSudoku(){
    resetSudoku();
    startTimer();
    const sudoku=Array.from({length:gridSize},()=>Array(gridSize).fill(0));
    fillSudoku(sudoku);
    let cellsToRemove=Math.min(35+Math.floor(currentLevel/100*50),70);
    for(let i=0;i<cellsToRemove;i++){
        const row=Math.floor(Math.random()*9);
        const col=Math.floor(Math.random()*9);
        sudoku[row][col]=0;
    }
    for(let row=0;row<gridSize;row++){
        for(let col=0;col<gridSize;col++){
            const val=sudoku[row][col];
            const cell=document.getElementById(`cell-${row}-${col}`);
            if(val!==0){
                cell.value=val;
                cell.classList.add("user-input");
            } else {
                cell.value="";
                cell.classList.remove("user-input");
            }
        }
    }
}
function fillSudoku(board){for(let row=0;row<gridSize;row++){for(let col=0;col<gridSize;col++){if(board[row][col]===0){const numbers=shuffleArray([1,2,3,4,5,6,7,8,9]);for(let num of numbers){if(isValidMove(board,row,col,num)){board[row][col]=num;if(fillSudoku(board))return true;board[row][col]=0;}}return false;}}}return true;}
function shuffleArray(array){for(let i=array.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[array[i],array[j]]=[array[j],array[i]];}return array;}
function resetSudoku(){
    for(let row=0;row<gridSize;row++){
        for(let col=0;col<gridSize;col++){
            const cell=document.getElementById(`cell-${row}-${col}`);
            cell.value="";
            cell.classList.remove("user-input","solved","solved-animation");
            cell.style.backgroundColor="";
        }
    }
    stopTimer();
    seconds=0; updateTimerDisplay();
    totalScore=0; currentLevel=1;
    document.getElementById('total-score').textContent=totalScore;
    document.getElementById('level-display').textContent=currentLevel;
    localStorage.removeItem('sudokuScore'); localStorage.removeItem('sudokuLevel');
}