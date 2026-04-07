// ============================================================
// Google Apps Script Web App URL
// 아래 URL을 본인의 Google Apps Script 배포 URL로 교체하세요.
// 설정 방법은 SETUP_GUIDE.md를 참고하세요.
// ============================================================
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwqyifvo2uxN7lHoU93QENqmvB5YrdVAjOfCUY40ZxUkrIu7i7Tl5ChVrUF0ZtaOzM/exec';

// ===== DOM References =====
const form = document.getElementById('homestay-form');
const submitBtn = document.getElementById('submit-btn');
const btnText = submitBtn.querySelector('.btn-text');
const btnLoading = submitBtn.querySelector('.btn-loading');
const modal = document.getElementById('success-modal');

// ===== Conditional Field Logic =====

// 필드3: 수용 가능 인원 - "4명 이상" 선택시 구체적 인원 입력칸 표시
document.querySelectorAll('input[name="capacity"]').forEach(radio => {
    radio.addEventListener('change', () => {
        const extra = document.getElementById('capacity-extra');
        if (radio.value === '4명 이상') {
            extra.classList.remove('hidden');
        } else {
            extra.classList.add('hidden');
            document.getElementById('capacity-exact').value = '';
        }
        clearError('capacity-error');
    });
});

// 필드5: 반려동물 - "있음" 선택시 종류/수 입력칸 표시
document.querySelectorAll('input[name="pets"]').forEach(radio => {
    radio.addEventListener('change', () => {
        const extra = document.getElementById('pets-extra');
        if (radio.value === '있음') {
            extra.classList.remove('hidden');
        } else {
            extra.classList.add('hidden');
            document.getElementById('pet-details').value = '';
        }
        clearError('pets-error');
    });
});

// 필드6: 언어 소통 - "기타" 체크시 외국어 입력칸 표시
document.querySelectorAll('input[name="language"]').forEach(cb => {
    cb.addEventListener('change', () => {
        const extra = document.getElementById('language-extra');
        const otherCb = document.querySelector('input[name="language"][value="기타"]');
        if (otherCb.checked) {
            extra.classList.remove('hidden');
        } else {
            extra.classList.add('hidden');
            document.getElementById('language-other').value = '';
        }
        clearError('language-error');
    });
});

// ===== Validation =====

function clearError(errorId) {
    const el = document.getElementById(errorId);
    if (el) el.textContent = '';
}

function setError(errorId, message) {
    const el = document.getElementById(errorId);
    if (el) el.textContent = message;
}

function validateTextField(field) {
    const group = field.closest('.form-group');
    if (!group) return true;
    const errorMsg = group.querySelector('.error-msg');

    field.classList.remove('error');
    if (errorMsg) errorMsg.textContent = '';

    if (field.required && !field.value.trim()) {
        field.classList.add('error');
        if (errorMsg) errorMsg.textContent = '필수 입력 항목입니다.';
        return false;
    }

    if (field.id === 'name-baptismal' && field.value.trim().length < 2) {
        field.classList.add('error');
        if (errorMsg) errorMsg.textContent = '이름을 2자 이상 입력해주세요.';
        return false;
    }

    if (field.type === 'tel' && field.value.trim()) {
        const phoneRegex = /^01[0-9]-?\d{3,4}-?\d{4}$/;
        if (!phoneRegex.test(field.value.trim())) {
            field.classList.add('error');
            if (errorMsg) errorMsg.textContent = '올바른 연락처를 입력해주세요. (예: 010-1234-5678)';
            return false;
        }
    }

    return true;
}

// Real-time validation on blur for text fields
// 한글 IME 조합 중에는 검증을 건너뛰기 위한 플래그
let isComposing = false;

form.querySelectorAll('input[type="text"][required], input[type="tel"][required]').forEach(field => {
    field.addEventListener('compositionstart', () => { isComposing = true; });
    field.addEventListener('compositionend', () => {
        isComposing = false;
        if (field.classList.contains('error')) {
            validateTextField(field);
        }
    });
    field.addEventListener('blur', () => {
        if (!isComposing) validateTextField(field);
    });
    field.addEventListener('input', () => {
        if (!isComposing && field.classList.contains('error')) {
            validateTextField(field);
        }
    });
});

function validateForm() {
    let isValid = true;
    let firstErrorEl = null;

    // 1. 이름 세례명
    if (!validateTextField(document.getElementById('name-baptismal'))) {
        isValid = false;
        if (!firstErrorEl) firstErrorEl = document.getElementById('name-baptismal');
    }

    // 2. 연락처
    if (!validateTextField(document.getElementById('phone'))) {
        isValid = false;
        if (!firstErrorEl) firstErrorEl = document.getElementById('phone');
    }

    // 3. 수용 가능 인원
    const capacityRadio = document.querySelector('input[name="capacity"]:checked');
    if (!capacityRadio) {
        setError('capacity-error', '수용 가능 인원을 선택해주세요.');
        isValid = false;
        if (!firstErrorEl) firstErrorEl = document.getElementById('capacity-error');
    } else if (capacityRadio.value === '4명 이상') {
        const exact = document.getElementById('capacity-exact').value;
        if (!exact || parseInt(exact) < 4) {
            setError('capacity-error', '4명 이상의 구체적 인원 수를 입력해주세요.');
            isValid = false;
            if (!firstErrorEl) firstErrorEl = document.getElementById('capacity-exact');
        }
    }

    // 4. 수용 가능 성별
    if (!document.querySelector('input[name="genderPref"]:checked')) {
        setError('gender-error', '수용 가능 성별을 선택해주세요.');
        isValid = false;
        if (!firstErrorEl) firstErrorEl = document.getElementById('gender-error');
    }

    // 5. 반려동물
    const petsRadio = document.querySelector('input[name="pets"]:checked');
    if (!petsRadio) {
        setError('pets-error', '반려동물 여부를 선택해주세요.');
        isValid = false;
        if (!firstErrorEl) firstErrorEl = document.getElementById('pets-error');
    } else if (petsRadio.value === '있음' && !document.getElementById('pet-details').value.trim()) {
        setError('pets-error', '반려동물 종류와 수를 입력해주세요.');
        isValid = false;
        if (!firstErrorEl) firstErrorEl = document.getElementById('pet-details');
    }

    // 6. 언어 소통 방법
    const langChecked = document.querySelectorAll('input[name="language"]:checked');
    if (langChecked.length === 0) {
        setError('language-error', '언어 소통 방법을 최소 1개 선택해주세요.');
        isValid = false;
        if (!firstErrorEl) firstErrorEl = document.getElementById('language-error');
    } else {
        const otherCb = document.querySelector('input[name="language"][value="기타"]');
        if (otherCb.checked && !document.getElementById('language-other').value.trim()) {
            setError('language-error', '기타 외국어를 입력해주세요.');
            isValid = false;
            if (!firstErrorEl) firstErrorEl = document.getElementById('language-other');
        }
    }

    // 개인정보 동의 검증
    const privacyCollect = document.querySelector('input[name="privacyCollect"]:checked');
    if (!privacyCollect) {
        setError('privacy-collect-error', '개인정보 수집/이용 동의를 선택해주세요.');
        isValid = false;
        if (!firstErrorEl) firstErrorEl = document.getElementById('privacy-collect-error');
    } else if (privacyCollect.value === '동의하지 않음') {
        setError('privacy-collect-error', '개인정보 수집/이용에 동의하셔야 신청이 가능합니다.');
        isValid = false;
        if (!firstErrorEl) firstErrorEl = document.getElementById('privacy-collect-error');
    }

    const privacyThird = document.querySelector('input[name="privacyThirdParty"]:checked');
    if (!privacyThird) {
        setError('privacy-third-error', '제3자 제공 동의를 선택해주세요.');
        isValid = false;
        if (!firstErrorEl) firstErrorEl = document.getElementById('privacy-third-error');
    } else if (privacyThird.value === '동의하지 않음') {
        setError('privacy-third-error', '제3자 제공에 동의하셔야 신청이 가능합니다.');
        isValid = false;
        if (!firstErrorEl) firstErrorEl = document.getElementById('privacy-third-error');
    }

    const privacyNotice = document.querySelector('input[name="privacyNotice"]:checked');
    if (!privacyNotice) {
        setError('privacy-notice-error', '거부 안내 확인을 선택해주세요.');
        isValid = false;
        if (!firstErrorEl) firstErrorEl = document.getElementById('privacy-notice-error');
    } else if (privacyNotice.value === '아니오') {
        setError('privacy-notice-error', '거부 안내를 확인하셔야 신청이 가능합니다.');
        isValid = false;
        if (!firstErrorEl) firstErrorEl = document.getElementById('privacy-notice-error');
    }

    if (!isValid && firstErrorEl) {
        firstErrorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return isValid;
}

// ===== Collect Form Data =====
function collectFormData() {
    const data = {};
    data.timestamp = new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' });
    data.nameBaptismal = document.getElementById('name-baptismal').value.trim();
    data.phone = document.getElementById('phone').value.trim();

    // 수용 가능 인원
    const capacityRadio = document.querySelector('input[name="capacity"]:checked');
    if (capacityRadio.value === '4명 이상') {
        const exactNum = document.getElementById('capacity-exact').value;
        data.capacity = '4명 이상(' + exactNum + '명)';
    } else {
        data.capacity = capacityRadio.value;
    }

    // 수용 가능 성별
    data.genderPref = document.querySelector('input[name="genderPref"]:checked').value;

    // 반려동물
    const petsRadio = document.querySelector('input[name="pets"]:checked');
    if (petsRadio.value === '있음') {
        data.pets = '있음(' + document.getElementById('pet-details').value.trim() + ')';
    } else {
        data.pets = '없음';
    }

    // 언어 소통 방법
    const langs = [];
    document.querySelectorAll('input[name="language"]:checked').forEach(cb => {
        if (cb.value === '기타') {
            langs.push('기타: ' + document.getElementById('language-other').value.trim());
        } else {
            langs.push(cb.value);
        }
    });
    data.language = langs.join(', ');

    // 기타 사항
    data.comments = document.getElementById('comments').value.trim();

    // 개인정보 동의
    data.privacyCollect = document.querySelector('input[name="privacyCollect"]:checked').value;
    data.privacyThirdParty = document.querySelector('input[name="privacyThirdParty"]:checked').value;
    data.privacyNotice = document.querySelector('input[name="privacyNotice"]:checked').value;

    return data;
}

// ===== Form Submission =====
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    // Show loading state
    submitBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoading.style.display = 'inline';

    const data = collectFormData();

    try {
        if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
            // Demo mode
            console.log('Form data (demo mode):', data);
            console.log('Google Apps Script URL이 설정되지 않았습니다. SETUP_GUIDE.md를 참고하세요.');
            await new Promise(resolve => setTimeout(resolve, 1000));
        } else {
            await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
        }

        // Show success modal
        modal.classList.add('active');
        form.reset();
        // Hide conditional fields
        document.getElementById('capacity-extra').classList.add('hidden');
        document.getElementById('pets-extra').classList.add('hidden');
        document.getElementById('language-extra').classList.add('hidden');

    } catch (error) {
        console.error('Submission error:', error);
        alert('제출 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
        submitBtn.disabled = false;
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
    }
});

// ===== Modal =====
function closeModal() {
    modal.classList.remove('active');
}

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

// ===== Smooth Scroll =====
document.querySelector('.hero-btn').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
});
