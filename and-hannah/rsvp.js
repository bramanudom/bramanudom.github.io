const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyM57GVG5lXcQLi96KXUWzMsRctzq4Qfyk1qzrpYUoRfuSqdyI-BKkQ7mZ31M2IngQl/exec";

// STEP 1: SEARCH GUEST
nameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        findBtn.click();
    }
});

findBtn.onclick = () => {
    const name = nameInput.value.trim();
    if (!name) return;

    findBtn.disabled = true;
    findBtn.innerText = "...";

    // Added action parameter to match script logic
    fetch(`${SCRIPT_URL}?name=${encodeURIComponent(name)}`)
        .then(res => res.json())
        .then(guest => {
            // Note: Updated check to 'guest' directly based on script return
            if (guest && guest.name) {
                lookupSection.style.display = 'none';
                rsvpForm.style.display = 'block';

                document.getElementById('guest1Header').innerText = guest.name;
                document.querySelectorAll('.guest1-name').forEach(el => { el.innerText = guest.name; });
                document.getElementById('hiddenName1').value = guest.name;

                if (guest.plusOne) {
                    document.getElementById('plusOneCard').style.display = 'block';
                    document.getElementById('guest2Header').innerText = guest.plusOne;
                    document.querySelectorAll('.plus-one-section').forEach(el => { el.style.display = 'block'; });
                    document.querySelectorAll('.guest2-name').forEach(el => { el.innerText = guest.plusOne; });
                    document.getElementById('hiddenName2').value = guest.plusOne;
                }
                if (guest.baby) {
                    document.getElementById('babyCard').style.display = 'block';
                    document.getElementById('babyHeader').innerText = guest.baby;
                    document.querySelectorAll('.baby-section').forEach(el => { el.style.display = 'block'; });
                    document.querySelectorAll('.baby-name').forEach(el => { el.innerText = guest.baby; });
                    document.getElementById('hiddenBabyName').value = guest.baby;
                }
            } else {
                document.getElementById('lookupError').style.display = 'block';
                findBtn.disabled = false;
                findBtn.innerText = "Find Invitation";
            }
        })
        .catch(err => {
            console.error(err);
            findBtn.disabled = false;
        });
};

// STEP 2: MULTI-STEP PAGE NAVIGATION
function goToRsvpStep(stepNumber) {
    document.querySelectorAll('.rsvp-step').forEach(stepEl => {
        stepEl.classList.toggle('is-hidden', Number(stepEl.dataset.step) !== stepNumber);
    });
    const progressEl = document.getElementById('rsvpProgress');
    if (progressEl) {
        progressEl.innerText = `Step ${stepNumber} of 4`;
    }
}

function nextRsvpStep(currentStep) {
    const errEl = document.getElementById(`stepError${currentStep}`);
    if (errEl) errEl.style.display = 'none';

    if (currentStep === 1) {
        const g1 = rsvpForm.querySelector('input[name="guest1Attend"]:checked');
        if (!g1) {
            if (errEl) errEl.style.display = 'block';
            return;
        }
        const g2 = rsvpForm.querySelector('input[name="guest2Attend"]:checked');
        const baby = rsvpForm.querySelector('input[name="babyAttend"]:checked');
        const anyoneAttending =
            g1.value === 'Attending' ||
            (g2 && g2.value === 'Attending') ||
            (baby && baby.value === 'Attending');

        // If the entire party declined Saturday's wedding, submit right away
        if (!anyoneAttending) {
            rsvpForm.requestSubmit();
            return;
        }
    } else if (currentStep === 2) {
        const fri1 = rsvpForm.querySelector('input[name="guest1FridayAttend"]:checked');
        if (!fri1) {
            if (errEl) errEl.style.display = 'block';
            return;
        }
    } else if (currentStep === 3) {
        const sun1 = rsvpForm.querySelector('input[name="guest1SundayAttend"]:checked');
        if (!sun1) {
            if (errEl) errEl.style.display = 'block';
            return;
        }
    }

    goToRsvpStep(currentStep + 1);
}

// STEP 3: SUBMIT DATA
rsvpForm.onsubmit = (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.innerText = "Sending...";

    // Convert FormData to a plain JSON object for the App Script
    const formData = new FormData(rsvpForm);
    const data = Object.fromEntries(formData.entries());
    data.Language = localStorage.getItem('wedding_lang') || 'en';

    fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors', // Essential for Google Apps Script redirects
        body: JSON.stringify(data)
    })
        .then(() => {
            rsvpForm.style.display = 'none';
            successMsg.style.display = 'block';
        })
        .catch(err => {
            alert("Error submitting. Please try again.");
            submitBtn.disabled = false;
        });
};