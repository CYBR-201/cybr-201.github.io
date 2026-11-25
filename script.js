// script.js: shared by every page.
// Each feature first checks that its elements are on the current page,
// so the same file can be loaded everywhere.
//
// Security rules from the project guidelines:
// - Put user-typed text on the page with textContent, never innerHTML.
// - Validate everything the user enters, in JavaScript as well as HTML.

// ---------- Feature 1: show/hide sections (Welcome and Background pages) ----------

// Every button with an aria-controls attribute opens and closes
// the element whose id it names.
const toggleButtons = document.querySelectorAll('button[aria-controls]');

toggleButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    const isOpen = button.getAttribute('aria-expanded') === 'true';

    // Flip the state: open becomes closed, closed becomes open
    button.setAttribute('aria-expanded', String(!isOpen));
    panel.hidden = isOpen;
  });
});

// ---------- Quiz page ----------

const form = document.getElementById('checkup-form');

if (form) {
  const progressText = document.getElementById('progress-text');

  // The name="" of each of the six scored questions in quiz.html
  const questionNames = ['passwords', 'two-factor', 'updates', 'screen-lock', 'social', 'backup'];

  // ---------- Feature 2: progress counter ----------

  const updateProgress = function () {
    let answered = 0;

    questionNames.forEach(function (name) {
      // form.elements[name] is either a group of radio buttons or a dropdown.
      // Its value stays '' until the user picks an answer.
      const field = form.elements[name];
      if (field && field.value !== '') {
        answered = answered + 1;
      }
    });

    progressText.textContent = answered + ' of ' + questionNames.length + ' questions answered';
  };

  // Every radio button and dropdown updates the counter when it changes
  form.querySelectorAll('input[type="radio"], select').forEach(function (field) {
    field.addEventListener('change', updateProgress);
  });

  // Count once on load, in case the browser kept answers from a previous visit
  updateProgress();

  // ---------- Feature 3: check the answers, then show a score and tips ----------

  // Every answer we accept for each question, using the value="" of each option
  // in quiz.html, with its points and a tip. An empty tip means the answer is
  // already safe. The points add up to 100.
  const questions = {
    passwords: {
      label: 'Question 1 (passwords)',
      answers: {
        unique: { points: 20, tip: '' },
        manager: { points: 20, tip: '' },
        memory: { points: 8, tip: 'Memorizing every password usually leads to short or reused ones. A password manager can create and remember strong ones for you.' },
        reuse: { points: 0, tip: 'Stop reusing passwords. One leaked password can open every account that shares it, so start with your school email and bank.' }
      }
    },
    'two-factor': {
      label: 'Question 2 (two-factor authentication)',
      answers: {
        all: { points: 20, tip: '' },
        some: { points: 10, tip: 'Turn on two-factor authentication for the accounts that don\'t have it yet, starting with your school email.' },
        no: { points: 0, tip: 'Turn on two-factor authentication for your school email first. Then a stolen password alone isn\'t enough to get in.' }
      }
    },
    updates: {
      label: 'Question 3 (updates)',
      answers: {
        automatic: { points: 15, tip: '' },
        week: { points: 12, tip: 'Turn on automatic updates so security fixes install without waiting.' },
        month: { points: 6, tip: 'Turn on automatic updates so security fixes install without waiting.' },
        rarely: { points: 2, tip: 'Install the updates waiting on your phone and laptop this week, then turn on automatic updates.' },
        never: { points: 0, tip: 'Install the updates waiting on your phone and laptop this week, then turn on automatic updates.' }
      }
    },
    'screen-lock': {
      label: 'Question 4 (screen lock)',
      answers: {
        biometric: { points: 15, tip: '' },
        passcode: { points: 15, tip: '' },
        none: { points: 0, tip: 'Set a PIN, fingerprint or face lock on your phone so a lost phone doesn\'t mean lost accounts.' }
      }
    },
    social: {
      label: 'Question 5 (social media)',
      answers: {
        private: { points: 15, tip: '' },
        friends: { points: 15, tip: '' },
        none: { points: 15, tip: '' },
        'friends-of-friends': { points: 8, tip: 'Change your profiles to friends only. Friends of friends can include a lot of strangers.' },
        public: { points: 0, tip: 'Set your profiles to private or friends only, and turn off location tagging on posts.' }
      }
    },
    backup: {
      label: 'Question 6 (backups)',
      answers: {
        automatic: { points: 15, tip: '' },
        manual: { points: 10, tip: 'Turn on automatic backups so you don\'t have to remember.' },
        rarely: { points: 4, tip: 'Turn on automatic cloud backup for your phone, and keep coursework in a cloud folder.' },
        never: { points: 0, tip: 'Turn on automatic cloud backup for your phone, and keep coursework in a cloud folder.' }
      }
    }
  };

  // Every concern checkbox value="" in quiz.html
  const allowedConcerns = ['phishing', 'data-breach', 'tracking', 'identity-theft', 'malware', 'public-wifi'];

  const errorBox = document.getElementById('form-errors');
  const errorList = document.getElementById('error-list');
  const results = document.getElementById('results');

  // Returns the answer picked for a question, or '' if there isn't one
  const getAnswer = function (questionName) {
    const field = form.elements[questionName];
    return field ? field.value : '';
  };

  // Lists the error messages above the form and moves keyboard focus to them
  const showErrors = function (errors) {
    errorList.textContent = '';
    errors.forEach(function (message) {
      const item = document.createElement('li');
      item.textContent = message;
      errorList.appendChild(item);
    });
    errorBox.hidden = false;
    errorBox.setAttribute('tabindex', '-1'); // lets the box receive focus
    errorBox.focus();
  };

  const clearErrors = function () {
    errorList.textContent = '';
    errorBox.hidden = true;
  };

  // Adds up the score and shows it with a tip for each answer that needs work
  const showResults = function (name, checkedBoxes) {
    let score = 0;
    const tips = [];

    questionNames.forEach(function (questionName) {
      const picked = questions[questionName].answers[getAnswer(questionName)];
      score = score + picked.points;
      if (picked.tip !== '') {
        tips.push(picked.tip);
      }
    });

    let rating;
    if (score >= 80) {
      rating = 'Strong habits. You are well protected.';
    } else if (score >= 50) {
      rating = 'Getting there. A few changes will make a big difference.';
    } else {
      rating = 'Needs work. Start with the first tip below.';
    }

    // Use each checked box's own label text, e.g. "Phishing and scams"
    const concernNames = checkedBoxes.map(function (box) {
      return box.labels[0].textContent;
    });

    if (tips.length === 0) {
      tips.push('No fixes needed. Check your settings again each semester.');
    }

    // Everything goes on the page with textContent, including the name the
    // user typed, so it is shown as plain text and never run as HTML (XSS)
    document.getElementById('results-title').textContent = name + ', your score is ' + score + ' out of 100';
    document.getElementById('results-summary').textContent = rating + ' Your concerns: ' + concernNames.join(', ') + '.';

    const tipList = document.getElementById('results-tips');
    tipList.textContent = '';
    tips.forEach(function (tip) {
      const item = document.createElement('li');
      item.textContent = tip;
      tipList.appendChild(item);
    });

    results.hidden = false;
    results.setAttribute('tabindex', '-1');
    results.focus();
  };

  form.addEventListener('submit', function (event) {
    // The site has no server, so always stop the normal submit.
    // This also keeps answers out of the address bar.
    event.preventDefault();

    const name = document.getElementById('name').value.trim();
    const checkedBoxes = Array.from(form.querySelectorAll('input[name="concerns"]:checked'));
    const errors = [];

    // The HTML attributes in quiz.html check most of this first. JavaScript
    // checks it all again, because anyone can remove those attributes in DevTools.

    // Rule 1: the name is 2 to 30 letters. Spaces, hyphens and apostrophes are OK.
    if (!/^[A-Za-z][A-Za-z' \-]{1,29}$/.test(name)) {
      errors.push('Name: use 2 to 30 letters. Spaces, hyphens and apostrophes are OK.');
    }

    // Rule 2: every question has one of the answers we offer
    questionNames.forEach(function (questionName) {
      const allowedAnswers = Object.keys(questions[questionName].answers);
      if (!allowedAnswers.includes(getAnswer(questionName))) {
        errors.push(questions[questionName].label + ': choose one of the answers.');
      }
    });

    // Rule 3: at least one concern is checked. HTML can't require this for checkboxes.
    if (checkedBoxes.length === 0) {
      errors.push('Question 7 (concerns): check at least one box.');
    } else if (!checkedBoxes.every(function (box) { return allowedConcerns.includes(box.value); })) {
      errors.push('Question 7 (concerns): one of the checked boxes isn\'t a valid choice.');
    }

    if (errors.length > 0) {
      showErrors(errors);
      results.hidden = true;
      return;
    }

    clearErrors();
    showResults(name, checkedBoxes);
  });
}
