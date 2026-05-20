// 1. 가변 기준 수치 변수 선언
let startKcal = 2725;
let startCarbs = 341;
let startProtein = 136;
let startFat = 76;

const exerciseDB = {
    stairs:     { carbs: 20, protein: 2, fat: 4  },
    walk:       { carbs: 22, protein: 2, fat: 6  },
    standing:   { carbs: 12, protein: 1, fat: 4  },
    cafe:       { carbs: 45, protein: 4, fat: 12 },
    clean:      { carbs: 30, protein: 3, fat: 8  },
    carrying:   { carbs: 40, protein: 5, fat: 10 },
    stretching: { carbs: 8,  protein: 0, fat: 2  },
    roomClean:  { carbs: 20, protein: 2, fat: 5  },
    fidgeting:  { carbs: 25, protein: 3, fat: 2  },
    nightWalk:  { carbs: 30, protein: 2, fat: 10 },
    foamroller: { carbs: 10, protein: 1, fat: 3  },
    squat:      { carbs: 15, protein: 2, fat: 3  }
};

// 2. 웹 브라우저 최초 실행 시 구동 함수 연쇄 제어
window.onload = function() {
    displayCurrentDate(); // 실시간 오늘 날짜 표시 기동
    loadSavedData();      // 로컬 스토리지 백업 데이터 로드
    updateTotal();
};

// [기능 추가 2] 실시간 오늘 날짜 출력 함수
function displayCurrentDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const date = now.getDate();
    const weekDays = ['일', '월', '화', '수', '목', '금', '토'];
    const day = weekDays[now.getDay()];

    document.getElementById('today-date').innerText = `${year}년 ${month}월 ${date}일 (${day}) 오늘의 퀘스트 🚀`;
}

// 해리스-베네딕트 공식 신체 대사량 세팅
function setupPersonalBMR() {
    const gender = document.getElementById('profile-gender').value;
    const height = parseFloat(document.getElementById('profile-height').value) || 180;
    const weight = parseFloat(document.getElementById('profile-weight').value) || 70;
    const age = parseFloat(document.getElementById('profile-age').value) || 20;

    let bmr = 0;
    if (gender === 'male') {
        bmr = 66.47 + (13.75 * weight) + (5 * height) - (6.76 * age);
    } else {
        bmr = 655.1 + (9.56 * weight) + (1.85 * height) - (4.68 * age);
    }

    bmr = Math.round(bmr);
    startKcal = Math.round(bmr * 1.5); 
    startCarbs = Math.round((startKcal * 0.5) / 4);
    startProtein = Math.round((startKcal * 0.2) / 4);
    startFat = Math.round((startKcal * 0.3) / 9);

    document.getElementById('target-kcal-display').innerText = startKcal.toLocaleString() + " kcal";
    document.getElementById('bmr-hint').innerText = `(기초대사량: ${bmr.toLocaleString()}kcal)`;

    resetAllInputs();
    saveProfileToStorage(gender, height, weight, age); // 신체 프로필 로컬 저장
    updateTotal();
}

function resetAllInputs() {
    document.getElementById('daily-carbs').value = 0;
    document.getElementById('daily-protein').value = 0;
    document.getElementById('daily-fat').value = 0;
    document.getElementById('workout-carbs').value = 0;
    document.getElementById('workout-protein').value = 0;
    document.getElementById('workout-fat').value = 0;
}

// 운동 칩 클릭 합산
function burnNutrients(type, exerciseKey) {
    const exeData = exerciseDB[exerciseKey];
    if (!exeData) return;

    const carbsInput = document.getElementById(`${type}-carbs`);
    const proteinInput = document.getElementById(`${type}-protein`);
    const fatInput = document.getElementById(`${type}-fat`);

    carbsInput.value = (parseInt(carbsInput.value) || 0) + exeData.carbs;
    proteinInput.value = (parseInt(proteinInput.value) || 0) + exeData.protein;
    fatInput.value = (parseInt(fatInput.value) || 0) + exeData.fat;

    updateTotal();
}

// 핵심 연산 및 동적 인센티브 칭호 연동 엔진
function updateTotal() {
    const getValue = (id) => parseFloat(document.getElementById(id).value) || 0;

    const burnedCarbs = getValue('daily-carbs') + getValue('workout-carbs');
    const burnedProtein = getValue('daily-protein') + getValue('workout-protein');
    const burnedFat = getValue('daily-fat') + getValue('workout-fat');

    const remainCarbs = Math.max(startCarbs - burnedCarbs, 0);
    const remainProtein = Math.max(startProtein - burnedProtein, 0);
    const remainFat = Math.max(startFat - burnedFat, 0);

    const remainKcal = (remainCarbs * 4) + (remainProtein * 4) + (remainFat * 9);

    // DOM 출력
    document.getElementById('current-kcal').innerText = remainKcal.toLocaleString() + " kcal";
    document.getElementById('carbs-ratio').innerText = `${remainCarbs}g / ${startCarbs}g`;
    document.getElementById('protein-ratio').innerText = `${remainProtein}g / ${startProtein}g`;
    document.getElementById('fat-ratio').innerText = `${remainFat}g / ${startFat}g`;

    // 게이지 세팅
    const carbsPct = (remainCarbs / startCarbs) * 100;
    const proteinPct = (remainProtein / startProtein) * 100;
    const fatPct = (remainFat / startFat) * 100;

    document.getElementById('carbs-bar').style.width = carbsPct + "%";
    document.getElementById('protein-bar').style.width = proteinPct + "%";
    document.getElementById('fat-bar').style.width = fatPct + "%";

    const dbCard = document.getElementById('db-card');
    const commentBox = document.getElementById('comment-box');
    const levelDisplay = document.getElementById('level-display');

    // [기능 고도화] 20% 간격 소모율 계산식 산출 (태운 칼로리 비율)
    const totalBurnedKcal = startKcal - remainKcal;
    const burnProgressPercent = Math.min(Math.round((totalBurnedKcal / startKcal) * 100), 100);

    // [기능 추가 1] 데이터 브라우저 영구 기억 임시 백업 연동 실행
    saveExerciseProgress(burnedCarbs, burnedProtein, burnedFat);

    // [수길스 요청] 20% 단위 상세 구간별 진화 칭호 및 코멘트 분기 시스템
    if (remainKcal === 0) {
        dbCard.classList.add('burned-out');
        levelDisplay.innerText = "치명적인 갓생러 ⚔️ (100%)";
        commentBox.style.background = "#2ed573";
        commentBox.innerHTML = `🎉 완벽 연소 성공! 칼로리를 100% 다 태웠습니다. <br><button class="calc-btn" style="margin-top:8px; width:auto; padding:5px 15px;" onclick="copyShareText('치명적인 갓생러 ⚔️')">내 기록 복사해서 공유하기 📋</button>`;
    } else {
        dbCard.classList.remove('burned-out');

        if (burnProgressPercent >= 80) { // 80%~99% 소모
            levelDisplay.innerText = "근성장 폭발 💪 (80%)";
            commentBox.style.background = "#05c46b";
            commentBox.innerHTML = `🔥 소모율 ${burnProgressPercent}% 돌파! 지친 알바 피로를 이겨내고 갓생러의 경지에 다다르고 있습니다. <br><button class="calc-btn" style="margin-top:8px; width:auto; padding:4px 12px; background:#1a1c23;" onclick="copyShareText('근성장 폭발 💪')">중간 기록 공유 📋</button>`;
        } else if (burnProgressPercent >= 60) { // 60%~79% 소모
            levelDisplay.innerText = "에너지 드라이브 ☕ (60%)";
            commentBox.style.background = "#3880ff";
            commentBox.innerHTML = `🏃‍♂️ 현재 ${burnProgressPercent}% 버닝 중! 카페 마감 청소와 강의실 이동이 축적되어 지방 연소 궤도에 올랐습니다.`;
        } else if (burnProgressPercent >= 40) { // 40%~59% 소모
            levelDisplay.innerText = "칼로리 브레이커 ⚡ (40%)";
            commentBox.style.background = "#575fcf";
            commentBox.innerHTML = `⏰ 소모율 ${burnProgressPercent}% 달성! 자취방 틈새 소모와 알바 스탠딩 활동이 훌륭한 대사 효과를 내고 있습니다.`;
        } else if (burnProgressPercent >= 20) { // 20%~39% 소모
            levelDisplay.innerText = "시동 켜진 엔진 🏃‍♂️ (20%)";
            commentBox.style.background = "#ff5e57";
            commentBox.innerHTML = `🔋 스타트 완료 (${burnProgressPercent}%)! 등하교길 가벼운 발걸음들이 몸의 활력 리듬을 활성화합니다.`;
        } else { // 0%~19% 소모
            levelDisplay.innerText = "체력 보존 중 🛌 (0%)";
            commentBox.style.background = "#ff9f43";
            commentBox.innerHTML = "💤 알바와 학업에 지쳐 방전되셨나요? 무리하지 말고 가벼운 스트레칭이나 폼롤러 칩을 클릭해 보세요.";
        }
    }
}

// [기능 추가 1] LocalStorage 데이터 쓰기 로직
function saveProfileToStorage(gender, height, weight, age) {
    localStorage.setItem('cal_burner_gender', gender);
    localStorage.setItem('cal_burner_height', height);
    localStorage.setItem('cal_burner_weight', weight);
    localStorage.setItem('cal_burner_age', age);
}

function saveExerciseProgress(carbs, protein, fat) {
    localStorage.setItem('cal_burner_burned_carbs', carbs);
    localStorage.setItem('cal_burner_burned_protein', protein);
    localStorage.setItem('cal_burner_burned_fat', fat);
}

// [기능 추가 1] LocalStorage 불러오기 데이터 세팅 로직
function loadSavedData() {
    if (localStorage.getItem('cal_burner_height')) {
        document.getElementById('profile-gender').value = localStorage.getItem('cal_burner_gender');
        document.getElementById('profile-height').value = localStorage.getItem('cal_burner_height');
        document.getElementById('profile-weight').value = localStorage.getItem('cal_burner_weight');
        document.getElementById('profile-age').value = localStorage.getItem('cal_burner_age');
        
        // 계측 데이터 기반 복원 연산
        const gender = localStorage.getItem('cal_burner_gender');
        const height = parseFloat(localStorage.getItem('cal_burner_height'));
        const weight = parseFloat(localStorage.getItem('cal_burner_weight'));
        const age = parseFloat(localStorage.getItem('cal_burner_age'));
        
        let bmr = (gender === 'male') 
            ? 66.47 + (13.75 * weight) + (5 * height) - (6.76 * age)
            : 655.1 + (9.56 * weight) + (1.85 * height) - (4.68 * age);
            
        bmr = Math.round(bmr);
        startKcal = Math.round(bmr * 1.5);
        startCarbs = Math.round((startKcal * 0.5) / 4);
        startProtein = Math.round((startKcal * 0.2) / 4);
        startFat = Math.round((startKcal * 0.3) / 9);

        document.getElementById('target-kcal-display').innerText = startKcal.toLocaleString() + " kcal";
        document.getElementById('bmr-hint').innerText = `(기초대사량: ${bmr.toLocaleString()}kcal)`;

        // 저장되었던 수동 소모 데이터 역이식 (구역 분할 1에 가상 배분 복원)
        document.getElementById('daily-carbs').value = localStorage.getItem('cal_burner_burned_carbs') || 0;
        document.getElementById('daily-protein').value = localStorage.getItem('cal_burner_burned_protein') || 0;
        document.getElementById('daily-fat').value = localStorage.getItem('cal_burner_burned_fat') || 0;
    }
}

// [기능 추가 3] 클립보드 공유 문구 자동화 복사 기능
function copyShareText(titleName) {
    const shareMsg = `🔥 [칼로리 버너] 오늘 하루 탄단지 연소 인증!\n🎯 최종 달성 등급: ${titleName}\n🔋 남은 칼로리: ${document.getElementById('current-kcal').innerText}\n🧬 대학생 맞춤형 갓생 앱에서 오늘 나의 대사량을 완벽 제어했습니다!`;
    
    navigator.clipboard.writeText(shareMsg).then(() => {
        alert("오늘의 버닝 퀘스트 인증 문구가 클립보드에 복사되었습니다! 에타나 단톡방에 붙여넣어 보세요. 👍");
    }).catch(err => {
        console.error("복사 실패: ", err);
    });
}