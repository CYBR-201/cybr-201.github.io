// script.js is shared by all three pages.
// Each part checks that its elements exist, so the same file works everywhere.

// ----- Feature 1: show/hide sections (Welcome and Background pages) -----

const toggleButtons = document.querySelectorAll('.toggle');

toggleButtons.forEach(function (button) {
  button.addEventListener('click', function () {
    // aria-controls holds the id of the section this button opens
    const panel = document.getElementById(button.getAttribute('aria-controls'));

    if (panel.hidden) {
      panel.hidden = false;
      button.setAttribute('aria-expanded', 'true');
    } else {
      panel.hidden = true;
      button.setAttribute('aria-expanded', 'false');
    }
  });
});

// ----- Quiz page -----

const form = document.getElementById('checkup-form');

if (form) {
  // The name of each scored question in quiz.html
  const questionNames = ['passwords', 'two-factor', 'updates', 'screen-lock', 'social', 'backup'];

  // Points for each answer. The best answer to each question is worth 15 or 20.
  const points = {
    'passwords': { unique: 20, manager: 20, memory: 8, reuse: 0 },
    'two-factor': { all: 20, some: 10, no: 0 },
    'updates': { automatic: 15, week: 12, month: 6, rarely: 2, never: 0 },
    'screen-lock': { biometric: 15, passcode: 15, none: 0 },
    'social': { private: 15, friends: 15, none: 15, 'friends-of-friends': 8, public: 0 },
    'backup': { automatic: 15, manual: 10, rarely: 4, never: 0 }
  };

  // One tip per question, shown when an answer earns less than 15 points
  const tips = {
    'passwords': 'Use a different password for every account. A password manager can create and remember them for you.',
    'two-factor': 'Turn on two-factor authentication for every account that offers it, starting with your school email.',
    'updates': 'Turn on automatic updates so security fixes install right away.',
    'screen-lock': 'Set a PIN, fingerprint or face lock on your phone.',
    'social': 'Set your social media profiles to friends only or private.',
    'backup': 'Turn on automatic backups for your phone and important files.'
  };

  const progressText = document.getElementById('progress-text');
  const errorBox = document.getElementById('form-errors');
  const errorList = document.getElementById('error-list');
  const results = document.getElementById('results');
  const tipList = document.getElementById('results-tips');

  // Returns the answer picked for a question, or '' if none is picked.
  // Works for both radio buttons and dropdowns.
  function getAnswer(questionName) {
    return form.elements[questionName].value;
  }

  // Adds one item to a list. textContent keeps it as plain text, never HTML.
  function addListItem(list, text) {
    const item = document.createElement('li');
    item.textContent = text;
    list.appendChild(item);
  }

  // ----- Feature 2: progress counter -----

  function updateProgress() {
    let answered = 0;
    for (const questionName of questionNames) {
      if (getAnswer(questionName) !== '') {
        answered = answered + 1;
      }
    }
    progressText.textContent = answered + ' of 6 questions answered';
  }

  // ----- Feature 3: score and tips -----

  function showResults(name, checkedConcerns) {
    // Add up the points and give a tip for each weak answer
    let score = 0;
    tipList.textContent = '';
    for (const questionName of questionNames) {
      const earned = points[questionName][getAnswer(questionName)];
      score = score + earned;
      if (earned < 15) {
        addListItem(tipList, tips[questionName]);
      }
    }

    if (score === 100) {
      addListItem(tipList, 'No fixes needed. Check your settings again each semester.');
    }

    let rating;
    if (score >= 80) {
      rating = 'Strong habits. You are well protected.';
    } else if (score >= 50) {
      rating = 'Getting there. A few changes will make a big difference.';
    } else {
      rating = 'Needs work. Start with the first tip below.';
    }

    // Use the label text of each checked concern, e.g. "Identity theft"
    const concerns = [];
    for (const box of checkedConcerns) {
      concerns.push(box.labels[0].textContent);
    }

    // textContent shows the name as plain text, which blocks XSS
    document.getElementById('results-title').textContent = name + ', your score is ' + score + ' out of 100';
    document.getElementById('results-summary').textContent = rating + ' Your concerns: ' + concerns.join(', ') + '.';

    results.hidden = false;
    results.focus();
  }

  // Update the counter whenever an answer changes
  form.addEventListener('change', updateProgress);

  // Check the answers when the form is submitted
  form.addEventListener('submit', function (event) {
    // Stop the page from reloading. Answers are never sent anywhere.
    event.preventDefault();

    const errors = [];

    // Rule 1: the name is 2 to 30 letters (spaces, hyphens and apostrophes are OK)
    const name = document.getElementById('name').value.trim();
    if (name.length < 2 || name.length > 30) {
      errors.push('Name: enter 2 to 30 letters.');
    } else if (!/^[A-Za-z' -]+$/.test(name)) {
      errors.push('Name: use only letters, spaces, hyphens and apostrophes.');
    }

    // Rule 2: every question has one of the answers we offer
    for (let i = 0; i < questionNames.length; i++) {
      const answer = getAnswer(questionNames[i]);
      if (points[questionNames[i]][answer] === undefined) {
        errors.push('Question ' + (i + 1) + ': please choose an answer.');
      }
    }

    // Rule 3: at least one concern is checked (HTML can't require this)
    const checkedConcerns = form.querySelectorAll('input[name="concerns"]:checked');
    if (checkedConcerns.length === 0) {
      errors.push('Question 7: check at least one concern.');
    }

    // If anything is wrong, list the problems and stop
    if (errors.length > 0) {
      errorList.textContent = '';
      for (const message of errors) {
        addListItem(errorList, message);
      }
      errorBox.hidden = false;
      results.hidden = true;
      errorBox.focus();
      return;
    }

    errorBox.hidden = true;
    showResults(name, checkedConcerns);
  });
}
