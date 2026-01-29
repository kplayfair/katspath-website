/**
 * Katherine & Jeremy Wedding RSVP Handler
 * Google Apps Script for handling RSVP submissions
 *
 * SETUP INSTRUCTIONS:
 * ==================
 *
 * 1. Create a new Google Sheet with the following tabs:
 *    - "Guest List" (see structure below)
 *    - "RSVP Responses" (see structure below)
 *    - "Meal Options" (see structure below)
 *
 * 2. In your Google Sheet, go to Extensions > Apps Script
 *
 * 3. Delete any existing code and paste this entire file
 *
 * 4. Update the SPREADSHEET_ID constant below with your sheet's ID
 *    (found in the URL: https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit)
 *
 * 5. Update the NOTIFICATION_EMAIL constant with your email address
 *
 * 6. Deploy as web app:
 *    - Click "Deploy" > "New deployment"
 *    - Select type: "Web app"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone"
 *    - Click "Deploy"
 *
 * 7. Copy the Web app URL and paste it into js/rsvp.js (SCRIPT_URL constant)
 *
 * 8. Test with a sample guest entry in your sheet
 *
 *
 * GUEST LIST SHEET STRUCTURE:
 * ===========================
 * Column A: Household Code (e.g., "SMITH2026")
 * Column B: Guest Name (e.g., "John Smith")
 * Column C: Email (e.g., "john@email.com")
 * Column D: Rehearsal Dinner (Yes/No)
 * Column E: Welcome Drinks (Yes/No)
 * Column F: Ceremony & Reception (Yes/No)
 * Column G: Day-After Brunch (Yes/No)
 * Column H: Plus-One Type (None/Named/Unnamed)
 * Column I: Plus-One Name (if Named)
 *
 *
 * RSVP RESPONSES SHEET STRUCTURE:
 * ===============================
 * Column A: Timestamp
 * Column B: Household Code
 * Column C: Guest Name
 * Column D: Email
 * Column E: Event
 * Column F: Attending (Yes/No)
 * Column G: Meal Choice
 * Column H: Dietary Restrictions
 * Column I: Plus-One Name
 * Column J: Plus-One Meal
 * Column K: Plus-One Dietary
 *
 *
 * MEAL OPTIONS SHEET STRUCTURE:
 * =============================
 * Column A: Option (e.g., "chicken")
 * Column B: Description (e.g., "Herb-Roasted Chicken with seasonal vegetables")
 */

// ============================================================================
// CONFIGURATION - UPDATE THESE VALUES
// ============================================================================

const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE';
const NOTIFICATION_EMAIL = 'katherineandjermey@katspath.com';

// ============================================================================
// MAIN HANDLERS
// ============================================================================

/**
 * Handle GET requests - Guest lookup
 */
function doGet(e) {
  const action = e.parameter.action;

  if (action === 'lookup') {
    return lookupGuest(e.parameter.name, e.parameter.code);
  }

  return createResponse({ success: false, message: 'Invalid action' });
}

/**
 * Handle POST requests - RSVP submission
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    if (data.action === 'submit') {
      return submitRSVP(data);
    }

    return createResponse({ success: false, message: 'Invalid action' });
  } catch (error) {
    console.error('Error in doPost:', error);
    return createResponse({ success: false, message: 'Server error' });
  }
}

// ============================================================================
// GUEST LOOKUP
// ============================================================================

/**
 * Look up guest by name and household code
 */
function lookupGuest(name, code) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const guestSheet = ss.getSheetByName('Guest List');
    const data = guestSheet.getDataRange().getValues();

    // Skip header row
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const householdCode = String(row[0]).toUpperCase().trim();
      const guestName = String(row[1]).trim();

      // Match by household code and name (case-insensitive)
      if (householdCode === code.toUpperCase().trim() &&
          guestName.toLowerCase() === name.toLowerCase().trim()) {

        const guest = {
          householdCode: householdCode,
          name: guestName,
          email: row[2] || '',
          events: {
            rehearsalDinner: String(row[3]).toLowerCase() === 'yes',
            welcomeDrinks: String(row[4]).toLowerCase() === 'yes',
            ceremonyReception: String(row[5]).toLowerCase() === 'yes',
            dayAfterBrunch: String(row[6]).toLowerCase() === 'yes'
          },
          plusOneType: row[7] || 'None',
          plusOneName: row[8] || ''
        };

        return createResponse({ success: true, guest: guest });
      }
    }

    return createResponse({
      success: false,
      message: 'Guest not found. Please check your name and household code.'
    });

  } catch (error) {
    console.error('Error in lookupGuest:', error);
    return createResponse({ success: false, message: 'Unable to look up guest' });
  }
}

// ============================================================================
// RSVP SUBMISSION
// ============================================================================

/**
 * Submit RSVP responses
 */
function submitRSVP(data) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const responseSheet = ss.getSheetByName('RSVP Responses');
    const timestamp = new Date();

    const eventNames = {
      rehearsalDinner: 'Rehearsal Dinner',
      welcomeDrinks: 'Welcome Drinks',
      ceremonyReception: 'Ceremony & Reception',
      dayAfterBrunch: 'Day-After Brunch'
    };

    // Record each event response
    data.responses.forEach(function(response) {
      const row = [
        timestamp,
        data.householdCode,
        data.guestName,
        data.email || '',
        eventNames[response.event] || response.event,
        response.attending ? 'Yes' : 'No',
        response.meal || '',
        response.dietary || '',
        response.plusOneAttending ? (response.plusOneName || 'Guest') : '',
        response.plusOneMeal || '',
        response.plusOneDietary || ''
      ];

      responseSheet.appendRow(row);
    });

    // Send notification email
    sendNotificationEmail(data, eventNames);

    // Update guest list to mark as responded (optional)
    markGuestAsResponded(data.householdCode, data.guestName);

    return createResponse({ success: true, message: 'RSVP submitted successfully' });

  } catch (error) {
    console.error('Error in submitRSVP:', error);
    return createResponse({ success: false, message: 'Failed to submit RSVP' });
  }
}

// ============================================================================
// NOTIFICATION EMAIL
// ============================================================================

/**
 * Send email notification to couple
 */
function sendNotificationEmail(data, eventNames) {
  try {
    let body = `New RSVP received!\n\n`;
    body += `Guest: ${data.guestName}\n`;
    body += `Household: ${data.householdCode}\n`;
    body += `Email: ${data.email || 'Not provided'}\n\n`;
    body += `Responses:\n`;
    body += `${'='.repeat(40)}\n\n`;

    data.responses.forEach(function(response) {
      const eventName = eventNames[response.event] || response.event;
      const status = response.attending ? 'ATTENDING' : 'NOT ATTENDING';

      body += `${eventName}: ${status}\n`;

      if (response.attending) {
        if (response.meal) {
          body += `  Meal: ${response.meal}\n`;
        }
        if (response.dietary) {
          body += `  Dietary: ${response.dietary}\n`;
        }
        if (response.plusOneAttending) {
          body += `  Plus-One: ${response.plusOneName || 'Guest'}\n`;
          if (response.plusOneMeal) {
            body += `  Plus-One Meal: ${response.plusOneMeal}\n`;
          }
          if (response.plusOneDietary) {
            body += `  Plus-One Dietary: ${response.plusOneDietary}\n`;
          }
        }
      }
      body += '\n';
    });

    MailApp.sendEmail({
      to: NOTIFICATION_EMAIL,
      subject: `Wedding RSVP: ${data.guestName}`,
      body: body
    });

  } catch (error) {
    console.error('Error sending notification email:', error);
    // Don't fail the RSVP if email fails
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Mark guest as responded in the Guest List sheet
 */
function markGuestAsResponded(householdCode, guestName) {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const guestSheet = ss.getSheetByName('Guest List');
    const data = guestSheet.getDataRange().getValues();

    // Find the RSVP Status column (assuming it's column J, index 9)
    // If you don't have this column, you can skip this function

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (String(row[0]).toUpperCase() === householdCode.toUpperCase() &&
          String(row[1]).toLowerCase() === guestName.toLowerCase()) {
        // Update RSVP status in column J (index 10, row i+1 for 1-based)
        // guestSheet.getRange(i + 1, 10).setValue('Responded');
        break;
      }
    }
  } catch (error) {
    console.error('Error marking guest as responded:', error);
  }
}

/**
 * Create JSON response
 */
function createResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================================================
// UTILITY FUNCTIONS FOR TESTING
// ============================================================================

/**
 * Test function - run this to verify your setup
 */
function testSetup() {
  try {
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const guestSheet = ss.getSheetByName('Guest List');
    const responseSheet = ss.getSheetByName('RSVP Responses');

    if (!guestSheet) {
      console.log('ERROR: Guest List sheet not found');
      return;
    }

    if (!responseSheet) {
      console.log('ERROR: RSVP Responses sheet not found');
      return;
    }

    const guestCount = guestSheet.getLastRow() - 1; // Minus header
    console.log(`Setup verified! Found ${guestCount} guests in Guest List.`);

  } catch (error) {
    console.error('Setup test failed:', error);
  }
}

/**
 * Create sample data in the spreadsheet
 */
function createSampleData() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  // Create Guest List sheet if it doesn't exist
  let guestSheet = ss.getSheetByName('Guest List');
  if (!guestSheet) {
    guestSheet = ss.insertSheet('Guest List');
  }

  // Add headers
  guestSheet.getRange(1, 1, 1, 9).setValues([[
    'Household Code', 'Guest Name', 'Email',
    'Rehearsal Dinner', 'Welcome Drinks', 'Ceremony & Reception', 'Day-After Brunch',
    'Plus-One Type', 'Plus-One Name'
  ]]);

  // Add sample guests
  guestSheet.getRange(2, 1, 3, 9).setValues([
    ['SMITH2026', 'John Smith', 'john@email.com', 'Yes', 'Yes', 'Yes', 'Yes', 'Named', 'Jane Smith'],
    ['SMITH2026', 'Jane Smith', '', 'Yes', 'Yes', 'Yes', 'Yes', 'None', ''],
    ['JONES2026', 'Bob Jones', 'bob@email.com', 'No', 'Yes', 'Yes', 'No', 'Unnamed', '']
  ]);

  // Create RSVP Responses sheet if it doesn't exist
  let responseSheet = ss.getSheetByName('RSVP Responses');
  if (!responseSheet) {
    responseSheet = ss.insertSheet('RSVP Responses');
  }

  // Add headers
  responseSheet.getRange(1, 1, 1, 11).setValues([[
    'Timestamp', 'Household Code', 'Guest Name', 'Email', 'Event',
    'Attending', 'Meal Choice', 'Dietary', 'Plus-One Name', 'Plus-One Meal', 'Plus-One Dietary'
  ]]);

  // Create Meal Options sheet if it doesn't exist
  let mealSheet = ss.getSheetByName('Meal Options');
  if (!mealSheet) {
    mealSheet = ss.insertSheet('Meal Options');
  }

  // Add headers and options
  mealSheet.getRange(1, 1, 5, 2).setValues([
    ['Option', 'Description'],
    ['chicken', 'Herb-Roasted Chicken with seasonal vegetables'],
    ['fish', 'Pan-Seared Salmon with lemon butter'],
    ['vegetarian', 'Stuffed Portobello with wild rice'],
    ['vegan', 'Plant-based seasonal plate']
  ]);

  console.log('Sample data created successfully!');
}
