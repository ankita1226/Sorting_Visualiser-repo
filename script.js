const visual = document.getElementById('visual');
const sizeInput = document.getElementById('size');
const speedInput = document.getElementById('speed');
const sizeVal = document.getElementById('sizeVal');
const speedVal = document.getElementById('speedVal');
const generateBtn = document.getElementById('generate');
const startBtn = document.getElementById('start');
const stopBtn = document.getElementById('stop');
const algoSelect = document.getElementById('algo');

let array = [];
let bars = [];
let running = false;
let stopRequested = false;

sizeVal.textContent = sizeInput.value;
speedVal.textContent = speedInput.value;

sizeInput.addEventListener('input', () => {
  sizeVal.textContent = sizeInput.value;
  generateArray();
});
speedInput.addEventListener('input', () => {
  speedVal.textContent = speedInput.value;
});

generateBtn.addEventListener('click', () => generateArray());
startBtn.addEventListener('click', () => { if(!running) startSort(); });
stopBtn.addEventListener('click', () => { stopRequested = true; });

function generateArray() {
  stopRequested = true;
  setTimeout(() => { stopRequested = false; }, 20);
  const size = Number(sizeInput.value);
  array = [];
  for(let i=0;i<size;i++) array.push(getRandomInt(5, 100));
  renderArray();
}

function renderArray() {
  visual.innerHTML = '';
  bars = [];
  const maxVal = Math.max(...array);
  for(let i=0;i<array.length;i++) {
    const bar = document.createElement('div');
    bar.className = 'bar';
    const pct = (array[i]/maxVal)*100;
    bar.style.height = pct + '%';
    bar.dataset.index = i;
    visual.appendChild(bar);
    bars.push(bar);
  }
}

function getRandomInt(min,max){ return Math.floor(Math.random()*(max-min+1))+min; }

function colorCompare(i,j){ if(bars[i]) bars[i].style.background = 'var(--comp)'; if(bars[j]) bars[j].style.background = 'var(--comp)'; }
function colorSwap(i,j){ if(bars[i]) bars[i].style.background = 'var(--swap)'; if(bars[j]) bars[j].style.background = 'var(--swap)'; }
function colorDefault(i){ if(bars[i]) bars[i].style.background = 'var(--bar)'; }
function colorSorted(i){ if(bars[i]) bars[i].style.background = 'var(--sorted)'; }
function setHeight(i,val){ if(!bars[i]) return; const maxVal = Math.max(...array); bars[i].style.height = (val/maxVal)*100 + '%'; }

function sleep(ms){ return new Promise(res => setTimeout(res, ms)); }

function disableControls(){ running=true; algoSelect.disabled=true; sizeInput.disabled=true; speedInput.disabled=true; generateBtn.disabled=true; startBtn.disabled=true; }
function enableControls(){ running=false; algoSelect.disabled=false; sizeInput.disabled=false; speedInput.disabled=false; generateBtn.disabled=false; startBtn.disabled=false; }

async function startSort(){
  stopRequested = false;
  disableControls();
  const speed = Number(speedInput.value);
  const algo = algoSelect.value;
  try {
    if(algo==='bubble') await bubbleSort(speed);
    else if(algo==='selection') await selectionSort(speed);
    else if(algo==='insertion') await insertionSort(speed);
    else if(algo==='merge') await mergeSortWrapper(speed);
  } catch(e){ console.error(e); }
  if(!stopRequested){
    for(let i=0;i<array.length;i++){ colorSorted(i); await sleep(8); }
  }
  enableControls();
}

// Bubble Sort
async function bubbleSort(speed){
  const n = array.length;
  for(let i=0;i<n-1;i++){
    for(let j=0;j<n-1-i;j++){
      if(stopRequested) return;
      colorCompare(j,j+1);
      await sleep(speed);
      if(array[j] > array[j+1]){
        colorSwap(j,j+1);
        await sleep(speed);
        const tmp = array[j]; array[j]=array[j+1]; array[j+1]=tmp;
        setHeight(j,array[j]); setHeight(j+1,array[j+1]);
      }
      colorDefault(j); colorDefault(j+1);
    }
    colorSorted(n-1-i);
  }
  colorSorted(0);
}

// Selection Sort
async function selectionSort(speed){
  const n = array.length;
  for(let i=0;i<n;i++){
    let minIdx = i;
    for(let j=i+1;j<n;j++){
      if(stopRequested) return;
      colorCompare(minIdx,j);
      await sleep(speed);
      if(array[j] < array[minIdx]){
        if(minIdx!==i) colorDefault(minIdx);
        minIdx = j;
        colorSwap(minIdx,i);
        await sleep(speed/2);
      } else colorDefault(j);
    }
    if(minIdx !== i){
      colorSwap(i,minIdx);
      await sleep(speed);
      const tmp = array[i]; array[i]=array[minIdx]; array[minIdx]=tmp;
      setHeight(i,array[i]); setHeight(minIdx,array[minIdx]);
      colorDefault(minIdx);
    }
    colorSorted(i);
  }
}

// Insertion Sort
async function insertionSort(speed){
  const n = array.length;
  for(let i=1;i<n;i++){
    let key = array[i];
    let j = i-1;
    if(bars[i]) bars[i].style.background = 'var(--swap)';
    await sleep(speed);
    while(j>=0 && array[j] > key){
      if(stopRequested) return;
      colorCompare(j,j+1);
      await sleep(speed);
      array[j+1] = array[j];
      setHeight(j+1,array[j+1]);
      colorDefault(j+1);
      j--;
    }
    array[j+1] = key;
    setHeight(j+1,key);
    colorDefault(j+1);
    await sleep(Math.max(10, speed/2));
  }
  for(let i=0;i<n;i++) colorSorted(i);
}

// Merge Sort
async function mergeSortWrapper(speed){ await mergeSort(0,array.length-1,speed); }

async function mergeSort(l,r,speed){
  if(stopRequested) return;
  if(l>=r) return;
  const m = Math.floor((l+r)/2);
  await mergeSort(l,m,speed);
  await mergeSort(m+1,r,speed);
  await merge(l,m,r,speed);
}

async function merge(l,m,r,speed){
  if(stopRequested) return;
  const left = array.slice(l,m+1);
  const right = array.slice(m+1,r+1);
  let i=0,j=0,k=l;
  for(let idx=l; idx<=r; idx++) if(bars[idx]) bars[idx].style.background = 'var(--comp)';
  await sleep(speed);
  while(i<left.length && j<right.length){
    if(stopRequested) return;
    if(bars[k]) bars[k].style.background = 'var(--swap)';
    await sleep(speed);
    if(left[i] <= right[j]) array[k] = left[i++]; else array[k] = right[j++];
    setHeight(k,array[k]);
    await sleep(speed);
    colorDefault(k);
    k++;
  }
  while(i<left.length){ if(stopRequested) return; if(bars[k]) bars[k].style.background = 'var(--swap)'; await sleep(speed); array[k]=left[i++]; setHeight(k,array[k]); await sleep(speed); colorDefault(k); k++; }
  while(j<right.length){ if(stopRequested) return; if(bars[k]) bars[k].style.background = 'var(--swap)'; await sleep(speed); array[k]=right[j++]; setHeight(k,array[k]); await sleep(speed); colorDefault(k); k++; }
}

generateArray();
window.addEventListener('resize', () => renderArray());