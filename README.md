# Katherine & Jeremy Wedding Website

Wedding website for October 16, 2027 at Barr Mansion, Austin, TX.

## Quick Start

1. Open `index.html` in your browser to preview the site
2. Add your photos to `images/engagement/` and `images/gallery/`
3. Set up the RSVP system (see below)
4. Deploy to GitHub Pages

## File Structure

```
katspath-website/
├── index.html              # Home page
├── schedule.html           # Wedding weekend schedule
├── travel.html             # Hotels, flights, shuttles
├── things-to-do.html       # Austin activities
├── gallery.html            # Photo gallery
├── faq.html                # Frequently asked questions
├── rsvp.html               # RSVP form
├── css/
│   └── styles.css          # All styles
├── js/
│   ├── main.js             # Navigation, animations
│   └── rsvp.js             # RSVP form logic
├── images/
│   ├── engagement/         # Add engagement photos here
│   └── gallery/            # Add gallery photos here
└── google-apps-script/
    └── rsvp-handler.gs     # Google Apps Script code
```

## Adding Photos

### Engagement & Gallery Photos

1. Add photos to `images/engagement/` and `images/gallery/`
2. Open `gallery.html`
3. Uncomment the JavaScript section at the bottom
4. Update the `photos` array with your image paths:

```javascript
const photos = [
  { src: 'images/engagement/photo1.jpg', alt: 'Katherine and Jeremy' },
  { src: 'images/engagement/photo2.jpg', alt: 'Engagement photo' },
  // Add more...
];
```

## RSVP System Setup

The RSVP system uses Google Sheets as a backend. Here's how to set it up:

### 1. Create Google Sheet

Create a new Google Sheet with three tabs:

**Tab 1: "Guest List"**
| Household Code | Guest Name | Email | Rehearsal Dinner | Welcome Drinks | Ceremony & Reception | Day-After Brunch | Plus-One Type | Plus-One Name |
|----------------|-----------|-------|------------------|----------------|---------------------|------------------|---------------|---------------|
| SMITH2026 | John Smith | john@email.com | Yes | Yes | Yes | Yes | Named | Jane Smith |

**Tab 2: "RSVP Responses"**
| Timestamp | Household Code | Guest Name | Email | Event | Attending | Meal Choice | Dietary | Plus-One Name | Plus-One Meal | Plus-One Dietary |

**Tab 3: "Meal Options"**
| Option | Description |
|--------|-------------|
| chicken | Herb-Roasted Chicken |
| fish | Pan-Seared Salmon |
| vegetarian | Stuffed Portobello |
| vegan | Plant-based option |

### 2. Set Up Google Apps Script

1. In your Google Sheet, go to **Extensions > Apps Script**
2. Delete any existing code
3. Copy the contents of `google-apps-script/rsvp-handler.gs`
4. Update `SPREADSHEET_ID` with your sheet's ID (from the URL)
5. Update `NOTIFICATION_EMAIL` with your email
6. Click **Deploy > New deployment**
7. Select **Web app**
8. Set "Execute as" to **Me**
9. Set "Who has access" to **Anyone**
10. Click **Deploy** and copy the URL

### 3. Connect to Website

1. Open `js/rsvp.js`
2. Replace `YOUR_GOOGLE_APPS_SCRIPT_URL_HERE` with your deployment URL

### 4. Test

1. Add a test guest to your Guest List
2. Open `rsvp.html` in your browser
3. Enter the test name and household code
4. Submit a test RSVP
5. Check your Google Sheet for the response

## Deployment to GitHub Pages

### 1. Create GitHub Repository

```bash
cd katspath-website
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/katspath-website.git
git push -u origin main
```

### 2. Enable GitHub Pages

1. Go to your repo on GitHub
2. Click **Settings > Pages**
3. Under "Source", select **Deploy from a branch**
4. Select **main** branch and **/ (root)** folder
5. Click **Save**

Your site will be live at `https://YOUR_USERNAME.github.io/katspath-website`

### 3. Custom Domain (katspath.com)

1. In **Settings > Pages**, enter `katspath.com` in Custom domain
2. Create a `CNAME` file in your repo with just `katspath.com`
3. Configure DNS at your domain registrar:
   - Add A records pointing to GitHub's IPs:
     - 185.199.108.153
     - 185.199.109.153
     - 185.199.110.153
     - 185.199.111.153
   - Add CNAME record: `www` → `YOUR_USERNAME.github.io`

## Customization

### Colors

Edit `css/styles.css` and update the CSS variables:

```css
:root {
  --leaf: #4A6741;
  --white: #FFFFFF;
  --ivory: #F5F0E8;
  --soft-pink: #D4A5A5;
  --coral: #C76E4E;
  --red: #8B2F1F;
}
```

### Fonts

The site uses Google Fonts (Cinzel and Cormorant Garamond). To change fonts, update the `@import` in `css/styles.css`.

### Content

- **Schedule**: Edit `schedule.html` to update event times and locations
- **Travel**: Edit `travel.html` to update hotel links and shuttle info
- **Things to Do**: Edit `things-to-do.html` to add/remove recommendations
- **FAQ**: Edit `faq.html` to update questions and answers

## Need Help?

If you have questions about customizing the site, just ask!
