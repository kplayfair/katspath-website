/**
 * Katherine & Jeremy Wedding Website
 * RSVP Form Handler with Google Sheets Integration
 *
 * SETUP INSTRUCTIONS:
 * 1. Create a Google Sheet with tabs: "Guest List", "RSVP Responses", "Meal Options"
 * 2. In Google Sheets, go to Extensions > Apps Script
 * 3. Paste the code from google-apps-script/rsvp-handler.gs
 * 4. Deploy as web app (Execute as: Me, Access: Anyone)
 * 5. Copy the deployment URL and paste it below as SCRIPT_URL
 */

// ============================================================================
// CONFIGURATION - Update this URL after deploying your Google Apps Script
// ============================================================================
const SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE';

// ============================================================================
// State Management
// ============================================================================
let guestData = null;
let currentStep = 'lookup'; // 'lookup', 'events', 'confirmation'

// ============================================================================
// Initialize RSVP Form
// ============================================================================
document.addEventListener('DOMContentLoaded', function() {
  const lookupForm = document.getElementById('guest-lookup-form');
  const rsvpForm = document.getElementById('rsvp-form');

  if (lookupForm) {
    lookupForm.addEventListener('submit', handleGuestLookup);
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', handleRSVPSubmit);
  }
});

// ============================================================================
// Guest Lookup
// ============================================================================
async function handleGuestLookup(e) {
  e.preventDefault();

  const nameInput = document.getElementById('guest-name');
  const codeInput = document.getElementById('household-code');
  const errorDiv = document.getElementById('lookup-error');
  const submitBtn = e.target.querySelector('button[type="submit"]');

  const name = nameInput.value.trim();
  const code = codeInput.value.trim().toUpperCase();

  if (!name || !code) {
    showError(errorDiv, 'Please enter both your name and household code.');
    return;
  }

  // Show loading state
  submitBtn.disabled = true;
  submitBtn.textContent = 'Looking up...';
  hideError(errorDiv);

  try {
    const response = await fetch(SCRIPT_URL + '?action=lookup&name=' + encodeURIComponent(name) + '&code=' + encodeURIComponent(code));
    const data = await response.json();

    if (data.success) {
      guestData = data.guest;
      showEventsForm();
    } else {
      showError(errorDiv, data.message || 'Guest not found. Please check your name and household code.');
    }
  } catch (error) {
    console.error('Lookup error:', error);
    showError(errorDiv, 'Unable to connect. Please try again later.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Find My Invitation';
  }
}

// ============================================================================
// Show Events Form
// ============================================================================
function showEventsForm() {
  const lookupSection = document.getElementById('lookup-section');
  const eventsSection = document.getElementById('events-section');
  const guestNameDisplay = document.getElementById('guest-name-display');
  const eventsContainer = document.getElementById('events-container');

  if (!guestData) return;

  // Hide lookup, show events
  lookupSection.style.display = 'none';
  eventsSection.style.display = 'block';

  // Display guest name
  if (guestNameDisplay) {
    guestNameDisplay.textContent = guestData.name;
  }

  // Build event forms
  const events = [
    { key: 'rehearsalDinner', name: 'Rehearsal Dinner', date: 'Friday, October 15, 2027', hasMeal: true },
    { key: 'welcomeDrinks', name: 'Welcome Drinks', date: 'Friday, October 15, 2027', hasMeal: false },
    { key: 'ceremonyReception', name: 'Ceremony & Reception', date: 'Saturday, October 16, 2027', hasMeal: true },
    { key: 'dayAfterBrunch', name: 'Day-After Brunch', date: 'Sunday, October 17, 2027', hasMeal: false }
  ];

  let eventsHTML = '';

  events.forEach(function(event) {
    if (guestData.events[event.key]) {
      eventsHTML += createEventCard(event, guestData.plusOneType);
    }
  });

  if (eventsContainer) {
    eventsContainer.innerHTML = eventsHTML;
  }

  // Initialize event form interactions
  initEventForms();

  currentStep = 'events';
}

// ============================================================================
// Create Event Card HTML
// ============================================================================
function createEventCard(event, plusOneType) {
  const showPlusOne = plusOneType !== 'None';
  const showMealChoice = event.hasMeal;

  return `
    <div class="rsvp-event" data-event="${event.key}">
      <div class="rsvp-event__header">
        <div>
          <h3 class="rsvp-event__title">${event.name}</h3>
          <p class="rsvp-event__date" style="font-style: italic; color: var(--text-light); margin: 0; font-size: 0.9rem;">${event.date}</p>
        </div>
        <div class="rsvp-event__attendance">
          <label>
            <input type="radio" name="${event.key}_attending" value="yes" required>
            Joyfully Accept
          </label>
          <label>
            <input type="radio" name="${event.key}_attending" value="no" required>
            Regretfully Decline
          </label>
        </div>
      </div>

      <div class="rsvp-event__details" style="display: none;">
        ${showMealChoice ? `
          <div class="form-group">
            <label for="${event.key}_meal">Meal Selection</label>
            <select id="${event.key}_meal" name="${event.key}_meal">
              <option value="">Select your meal</option>
              <option value="chicken">Herb-Roasted Chicken</option>
              <option value="fish">Pan-Seared Salmon</option>
              <option value="vegetarian">Vegetarian Option</option>
              <option value="vegan">Vegan Option</option>
            </select>
          </div>
        ` : ''}

        <div class="form-group">
          <label for="${event.key}_dietary">Dietary Restrictions or Allergies</label>
          <input type="text" id="${event.key}_dietary" name="${event.key}_dietary" placeholder="e.g., nut allergy, gluten-free">
        </div>

        ${showPlusOne ? `
          <div class="plus-one-section" style="margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid rgba(74, 103, 65, 0.1);">
            <h4 style="font-family: var(--font-heading); font-size: 0.8rem; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 1rem;">Plus One</h4>

            ${plusOneType === 'Named' ? `
              <p style="font-style: italic; color: var(--text-light); font-size: 0.9rem; margin-bottom: 1rem;">
                Your invitation includes: <strong>${guestData.plusOneName || 'Guest'}</strong>
              </p>
              <div class="form-group--checkbox">
                <input type="checkbox" id="${event.key}_plusone_attending" name="${event.key}_plusone_attending">
                <label for="${event.key}_plusone_attending">${guestData.plusOneName || 'Guest'} will be attending</label>
              </div>
            ` : `
              <div class="form-group--checkbox">
                <input type="checkbox" id="${event.key}_plusone_attending" name="${event.key}_plusone_attending" onchange="togglePlusOneName(this, '${event.key}')">
                <label for="${event.key}_plusone_attending">I will be bringing a guest</label>
              </div>
              <div class="form-group" id="${event.key}_plusone_name_group" style="display: none; margin-top: 1rem;">
                <label for="${event.key}_plusone_name">Guest Name</label>
                <input type="text" id="${event.key}_plusone_name" name="${event.key}_plusone_name" placeholder="Guest's full name">
              </div>
            `}

            <div class="plusone-details" style="display: none;">
              ${showMealChoice ? `
                <div class="form-group">
                  <label for="${event.key}_plusone_meal">Guest's Meal Selection</label>
                  <select id="${event.key}_plusone_meal" name="${event.key}_plusone_meal">
                    <option value="">Select meal</option>
                    <option value="chicken">Herb-Roasted Chicken</option>
                    <option value="fish">Pan-Seared Salmon</option>
                    <option value="vegetarian">Vegetarian Option</option>
                    <option value="vegan">Vegan Option</option>
                  </select>
                </div>
              ` : ''}
              <div class="form-group">
                <label for="${event.key}_plusone_dietary">Guest's Dietary Restrictions</label>
                <input type="text" id="${event.key}_plusone_dietary" name="${event.key}_plusone_dietary" placeholder="e.g., nut allergy, gluten-free">
              </div>
            </div>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

// ============================================================================
// Initialize Event Form Interactions
// ============================================================================
function initEventForms() {
  const eventCards = document.querySelectorAll('.rsvp-event');

  eventCards.forEach(function(card) {
    const radioButtons = card.querySelectorAll('input[type="radio"]');
    const detailsSection = card.querySelector('.rsvp-event__details');
    const plusOneCheckbox = card.querySelector('[id$="_plusone_attending"]');
    const plusOneDetails = card.querySelector('.plusone-details');

    // Show/hide details based on attendance
    radioButtons.forEach(function(radio) {
      radio.addEventListener('change', function() {
        if (this.value === 'yes') {
          detailsSection.style.display = 'block';
        } else {
          detailsSection.style.display = 'none';
        }
      });
    });

    // Show/hide plus-one details
    if (plusOneCheckbox && plusOneDetails) {
      plusOneCheckbox.addEventListener('change', function() {
        plusOneDetails.style.display = this.checked ? 'block' : 'none';
      });
    }
  });
}

// ============================================================================
// Toggle Plus One Name Field (for unnamed plus-ones)
// ============================================================================
function togglePlusOneName(checkbox, eventKey) {
  const nameGroup = document.getElementById(eventKey + '_plusone_name_group');
  if (nameGroup) {
    nameGroup.style.display = checkbox.checked ? 'block' : 'none';
  }
}

// ============================================================================
// Handle RSVP Submission
// ============================================================================
async function handleRSVPSubmit(e) {
  e.preventDefault();

  const submitBtn = e.target.querySelector('button[type="submit"]');
  const errorDiv = document.getElementById('rsvp-error');

  // Collect form data
  const formData = new FormData(e.target);
  const responses = collectResponses(formData);

  if (!responses || responses.length === 0) {
    showError(errorDiv, 'Please respond to at least one event.');
    return;
  }

  // Show loading state
  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';
  hideError(errorDiv);

  try {
    const payload = {
      action: 'submit',
      householdCode: guestData.householdCode,
      guestName: guestData.name,
      email: guestData.email,
      responses: responses
    };

    const response = await fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors', // Required for Apps Script
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    // With no-cors, we can't read the response, so assume success
    showConfirmation(responses);

  } catch (error) {
    console.error('Submit error:', error);
    showError(errorDiv, 'Unable to submit. Please try again later.');
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit RSVP';
  }
}

// ============================================================================
// Collect Responses from Form
// ============================================================================
function collectResponses(formData) {
  const events = ['rehearsalDinner', 'welcomeDrinks', 'ceremonyReception', 'dayAfterBrunch'];
  const responses = [];

  events.forEach(function(eventKey) {
    const attending = formData.get(eventKey + '_attending');

    if (attending) {
      const response = {
        event: eventKey,
        attending: attending === 'yes',
        meal: formData.get(eventKey + '_meal') || '',
        dietary: formData.get(eventKey + '_dietary') || '',
        plusOneAttending: formData.get(eventKey + '_plusone_attending') === 'on',
        plusOneName: formData.get(eventKey + '_plusone_name') || guestData.plusOneName || '',
        plusOneMeal: formData.get(eventKey + '_plusone_meal') || '',
        plusOneDietary: formData.get(eventKey + '_plusone_dietary') || ''
      };
      responses.push(response);
    }
  });

  return responses;
}

// ============================================================================
// Show Confirmation
// ============================================================================
function showConfirmation(responses) {
  const eventsSection = document.getElementById('events-section');
  const confirmationSection = document.getElementById('confirmation-section');
  const summaryContainer = document.getElementById('confirmation-summary');

  if (eventsSection) eventsSection.style.display = 'none';
  if (confirmationSection) confirmationSection.style.display = 'block';

  // Build summary
  const eventNames = {
    rehearsalDinner: 'Rehearsal Dinner',
    welcomeDrinks: 'Welcome Drinks',
    ceremonyReception: 'Ceremony & Reception',
    dayAfterBrunch: 'Day-After Brunch'
  };

  let summaryHTML = '<ul style="list-style: none; padding: 0;">';

  responses.forEach(function(r) {
    const status = r.attending ? 'Attending' : 'Not Attending';
    const icon = r.attending ? '&#10003;' : '&#10007;';
    const color = r.attending ? 'var(--leaf)' : 'var(--text-light)';

    summaryHTML += `
      <li style="padding: 1rem 0; border-bottom: 1px solid rgba(74, 103, 65, 0.1);">
        <span style="color: ${color}; font-weight: 600;">${icon}</span>
        <strong>${eventNames[r.event]}</strong>: ${status}
        ${r.attending && r.meal ? `<br><span style="font-size: 0.9rem; color: var(--text-light);">Meal: ${r.meal}</span>` : ''}
        ${r.attending && r.plusOneAttending ? `<br><span style="font-size: 0.9rem; color: var(--text-light);">+1: ${r.plusOneName || 'Guest'}</span>` : ''}
      </li>
    `;
  });

  summaryHTML += '</ul>';

  if (summaryContainer) {
    summaryContainer.innerHTML = summaryHTML;
  }

  currentStep = 'confirmation';
}

// ============================================================================
// Utility Functions
// ============================================================================
function showError(element, message) {
  if (element) {
    element.textContent = message;
    element.style.display = 'block';
  }
}

function hideError(element) {
  if (element) {
    element.textContent = '';
    element.style.display = 'none';
  }
}

// ============================================================================
// Go Back to Lookup (if needed)
// ============================================================================
function goBackToLookup() {
  const lookupSection = document.getElementById('lookup-section');
  const eventsSection = document.getElementById('events-section');
  const confirmationSection = document.getElementById('confirmation-section');

  if (lookupSection) lookupSection.style.display = 'block';
  if (eventsSection) eventsSection.style.display = 'none';
  if (confirmationSection) confirmationSection.style.display = 'none';

  guestData = null;
  currentStep = 'lookup';
}
