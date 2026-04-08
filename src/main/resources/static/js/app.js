// 전역 상태 관리 (나중에는 서버에서 받아올 데이터들)
let stock = 100;
let timeLeft = 5;
let timerInterval;

// DOM 요소 선택
const listPage = document.getElementById('list-page');
const detailPage = document.getElementById('detail-page');
const successPage = document.getElementById('success-page');
const timerEl = document.getElementById('timer');
const btnEl = document.getElementById('reserve-btn');
const stockEl = document.getElementById('stock-count');
const targetTitleEl = document.getElementById('target-title');

// 페이지 전환 함수
function showPage(pageId) {
    [listPage, detailPage, successPage].forEach(page => {
        page.classList.add('hidden');
    });
    document.getElementById(pageId).classList.remove('hidden');
}

// 티켓팅 시작 (목록에서 클릭 시 호출)
function startTicketing(title, initialStock) {
    showPage('detail-page');
    targetTitleEl.innerText = title;
    stock = initialStock;
    timeLeft = 5; // 연습용 5초 설정
    stockEl.innerText = stock;

    runTimer();
}

// 카운트다운 로직
function runTimer() {
    clearInterval(timerInterval); // 기존 타이머 초기화

    // 초기 버튼/타이머 스타일 설정
    timerEl.classList.add('animate-pulse-red');
    timerEl.classList.replace('text-yellow-400', 'text-red-500');
    btnEl.disabled = true;
    btnEl.innerText = "대기 중...";
    btnEl.className = "w-full py-5 rounded-2xl text-2xl font-black bg-gray-700 cursor-not-allowed";

    timerInterval = setInterval(() => {
        timeLeft--;
        timerEl.innerText = `00:00:0${timeLeft}`;

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            timerEl.innerText = "OPEN!!";
            timerEl.classList.remove('animate-pulse-red');
            timerEl.classList.replace('text-red-500', 'text-yellow-400');

            // 버튼 활성화
            btnEl.disabled = false;
            btnEl.innerText = "지금 예매하기";
            btnEl.className = "w-full py-5 rounded-2xl text-2xl font-black bg-gradient-to-r from-yellow-400 to-orange-500 hover:scale-105 active:scale-95 cursor-pointer shadow-xl";
        }
    }, 1000);
}

// 예매 버튼 클릭 (지금은 로컬 변수 차감, 나중에는 fetch 호출)
btnEl.addEventListener('click', () => {
    if (stock > 0) {
        stock--;
        stockEl.innerText = stock;
        showPage('success-page');
    } else {
        alert("나노초의 차이로 매진되었습니다! 😭");
        showPage('list-page');
    }
});

// 추가된 상태값
let captchaCode = "";
const selectedSeats = new Set();

function selectSeat(num, el) {
    if (selectedSeats.has(num)) {
        selectedSeats.delete(num);
        el.classList.replace('bg-green-400', 'bg-purple-600');
    } else {
        selectedSeats.add(num);
        el.classList.replace('bg-purple-600', 'bg-green-400');
    }
}

// 단계별 화면 전환 로직
function goToStep(step) {
    document.querySelectorAll('.step-section').forEach(s => s.classList.add('hidden'));
    document.getElementById(`step-${step}`).classList.remove('hidden');

    if (step === 'captcha') generateCaptcha();
    if (step === 'seat') renderSeats();
}

let captchaCode = "";
let selectedSeatNum = null; // 선택한 좌석 번호 저장

// 보안 문자 생성 및 검증
function generateCaptcha() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    captchaCode = "";
    for (let i = 0; i < 6; i++) {
        captchaCode += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const display = document.getElementById('captcha-display');
    display.innerText = captchaCode;
    // 보안 문자 효과 (약간 기울이기 등)
    display.style.transform = `rotate(${Math.random() * 4 - 2}deg)`;
}

function checkCaptcha() {
    const input = document.getElementById('captcha-input').value.toUpperCase();
    if (input === captchaCode) {
        goToStep('seat'); // 통과 시 좌석 선택으로
    } else {
        alert("보안 문자가 일치하지 않습니다. 다시 입력해주세요!");
        document.getElementById('captcha-input').value = "";
        generateCaptcha(); // 새로고침
    }
}

// 좌석 배치도 (이미 선택된 좌석 로직 포함)
let seatDisappearInterval; // 포도알 증발 타이머

function renderSeats() {
    const grid = document.getElementById('seat-grid');
    grid.innerHTML = "";
    selectedSeatNum = null;

    // 처음엔 모든 좌석을 보라색(포도알)으로 생성
    for (let i = 1; i <= 100; i++) {
        const seat = document.createElement('div');
        seat.id = `seat-${i}`;
        seat.className = "w-8 h-8 bg-purple-600 rounded-md cursor-pointer hover:bg-pink-500 flex items-center justify-center text-[10px] transition-all";
        seat.innerText = i;

        seat.onclick = () => selectSingleSeat(i, seat);
        grid.appendChild(seat);
    }

    // 실시간으로 남들이 미친듯이 채가는 효과
    clearInterval(seatDisappearInterval);
    seatDisappearInterval = setInterval(() => {
        const availableSeats = Array.from(document.querySelectorAll('.bg-purple-600'));

        if (availableSeats.length > 0) {
            // 한 번에 사라지는 개수를 3~5개로 수정
            const pickCount = Math.min(availableSeats.length, Math.floor(Math.random() * 3) + 3);

            for (let i = 0; i < pickCount; i++) {
                const target = availableSeats[Math.floor(Math.random() * availableSeats.length)];
                if (target) {
                    target.classList.replace('bg-purple-600', 'bg-gray-700');
                    target.classList.add('opacity-30', 'cursor-not-allowed');
                    target.onclick = () => alert("이미 선택된 좌석(이선좌)입니다.");

                    // 사라질 때 잠깐 반짝이는 효과
                    target.style.backgroundColor = "#4a5568";
                }
            }
        } else {
            clearInterval(seatDisappearInterval);
            // 햄토리님이 아직 좌석 선택 전이라면 실패 알림
            if(!selectedSeatNum) {
                alert("눈 깜짝할 새 전석 매진! 다시 도전하세요! 😭");
                location.reload();
            }
        }
    }, 400); // 1초에서 0.4초로 속도 2.5배 업그레이드
}

function selectSingleSeat(num, el) {
    // 기존에 선택했던 좌석이 있다면 보라색으로 되돌리기
    const prevSelected = document.querySelector('.selected-seat');
    if (prevSelected) {
        prevSelected.classList.remove('selected-seat', 'bg-green-400', 'ring-2', 'ring-white');
        prevSelected.classList.add('bg-purple-600');
    }

    // 새로운 좌석 선택
    selectedSeatNum = num;
    el.classList.remove('bg-purple-600');
    el.classList.add('selected-seat', 'bg-green-400', 'ring-2', 'ring-white');
}

// 결제 단계로 넘어가면 타이머 멈추기
function confirmSeat() {
    if (!selectedSeatNum) return alert("좌석을 골라주세요!");

    // 내가 선택한 자리가 그 사이에 회색으로 변했는지 체크
    const mySeat = document.getElementById(`seat-${selectedSeatNum}`);
    if (mySeat.classList.contains('bg-gray-700')) {
        alert("이선좌(이미 선택된 좌석)입니다! 다시 골라주세요.");
        return;
    }

    clearInterval(seatDisappearInterval); // 성공하면 증발 중지
    document.getElementById('selected-info').innerText = `${selectedSeatNum}번 좌석`;
    goToStep('payment');
}


// 전역 스코프에 함수 노출 (HTML에서 onclick으로 접근하기 위해)
window.startTicketing = startTicketing;
window.showPage = showPage;