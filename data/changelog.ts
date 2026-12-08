export type ChangeType = 'new' | 'improved' | 'fixed';

export type Change = {
  type: ChangeType;
  /** Markdown: start with **Feature name**: description (links, *italic*, **bold**, line breaks). */
  text: string;
};

export type Release = {
  /** Real calendar date the changes went live (not a placeholder). Format: "Month D, YYYY" — newest releases first in the array. */
  date: string;
  changes: Change[];
};

export const changelog: Release[] = [
  {
    date: 'December 8, 2026',
    changes: [
      {
        type: 'new',
        text: '**Add to calendar from your confirmation email**: Confirmation emails now include an Add to Google Calendar button, plus a calendar file for Apple Calendar and Outlook. Spots with a date but no time are added as all-day events marked free, so they won\'t block your day.',
      },
      {
        type: 'fixed',
        text: '**Add to Calendar shows the right time**: The Add to Calendar button after you sign up now adds your spot at the exact time shown on the signup page. Before, Google Calendar was converting to UTC causing some timezones to map incorrectly.',
      },
      {
        type: 'improved',
        text: '**Tidier link previews**: When you share a signup link in WhatsApp, iMessage or other messaging apps, the preview now shows a small thumbnail instead of a huge image, and the description reads cleanly without formatting symbols.',
      },
    ],
  },
  {
    date: 'November 7, 2026',
    changes: [
      {
        type: 'fixed',
        text: '**Preview no longer duplicates spots**: Previewing or saving a draft in the create wizard now keeps your spots exactly as you set them, instead of adding an extra copy each time.',
      },
    ],
  },
  {
    date: 'October 9, 2026',
    changes: [
      {
        type: 'fixed',
        text: '**Signing up on phones**: On some phones, the signup form could be taller than the screen, so the Confirm button was out of reach. All pop-up forms now scroll, so you can always get to the button.',
      },
    ],
  },
  {
    date: 'September 29, 2026',
    changes: [
      {
        type: 'new',
        text: '**Duplicate spots when editing**: The Edit signup page now has a Duplicate button on each spot, just like the create wizard. Copy a spot you\'ve already set up and change only what\'s different.',
      },
      {
        type: 'improved',
        text: '**Better on phones**: In the create wizard, the date, time and spots-needed fields now stack neatly on small screens. The buttons at the top of View My Signups line up in a tidy grid.',
      },
      {
        type: 'fixed',
        text: '**Dashboard menu**: The ⋮ menu now opens upward near the bottom of the screen, so every option stays visible.',
      },
    ],
  },
  {
    date: 'September 27, 2026',
    changes: [
      {
        type: 'new',
        text: '**Live Preview**: A new Preview button on the create and edit pages saves your changes and opens the live signup page in a new tab.',
      },
      {
        type: 'new',
        text: '**New create signup wizard**: A new step-by-step flow for creating signups dramatically simplifies the creation process, taking you through one step at a time, and providing helpful examples throughout.',
      },
      {
        type: 'improved',
        text: '**Dashboard quick actions**: The ⋮ overflow menu is reordered and cleaner. Actions are now: View My Signups → Edit → Make a Copy → Archive → Delete. For archived signups, only the options that make sense are shown: View My Signups, Make a Copy, and Delete.',
      },
      {
        type: 'improved',
        text: '**Cleaner, more readable text throughout**: Standardized text sizes across the signups table, dashboard list, and coverage view. Primary content like event names, slot names, and signup timestamps is now displayed in charcoal instead of grey.',
      },
      {
        type: 'improved',
        text: '**Reminder emails**: Reminder emails now include a link to the event so volunteers can easily pull up their signup details.',
      },
      {
        type: 'improved',
        text: '**Canceling a signup**: The Cancel signup link in emails now opens a confirmation right on the event page. Whether you cancel or keep your spot, you land on the event page, where you can see your signup or pick a different spot.',
      },
      {
        type: 'improved',
        text: '**Email subject lines**: Confirmation and reminder emails now use consistent, easy-to-scan subject lines.',
      },
    ],
  },
  {
    date: 'September 9, 2026',
    changes: [
      {
        type: 'improved',
        text: '**Improved site speed**: Several performance improvements under the hood — optimized database queries, a missing index, and eliminated redundant data fetching that was slowing down page loads.',
      },
      {
        type: 'fixed',
        text: '**Confirmation and reminder emails**: Scheduled signups now show the correct slot date in confirmation and reminder emails instead of the event start date.',
      },
    ],
  },
  {
    date: 'August 18, 2026',
    changes: [
      {
        type: 'fixed',
        text: '**Expired confirmation links**: If an email confirmation link has expired or was already used, the sign-in page now explains why and offers to email you a new sign-in link.',
      },
    ],
  },
  {
    date: 'May 14, 2026',
    changes: [
      {
        type: 'new',
        text: '**Availability poll**: Find a date that works for everyone! Add the dates you\'re considering, share one link, and let your group mark which ones they can make. Responses are sorted by most available so the best date rises to the top.',
      },
    ],
  },
  {
    date: 'May 13, 2026',
    changes: [
      {
        type: 'improved',
        text: '**Dashboard on mobile**: The dashboard now sorts and lays out properly on phones. Choose Date (newest/oldest) or Event (A–Z / Z–A) from a sort picker, see coverage at a glance in a compact row, and use the same quick actions as on desktop.',
      },
      {
        type: 'improved',
        text: '**Cleaner slot labels**: "Still Needed" is now "Open" and "Filled Roles" / "Filled Items" is now just "Filled."',
      },
    ],
  },
  {
    date: 'April 30, 2026',
    changes: [
      {
        type: 'improved',
        text: '**Redesigned dashboard**: Events are listed in a sortable table. Click any event name to jump straight to View My Signups. Sort by event name or date, and your sort preference is remembered. Quick actions (Signup Page, Edit) sit inline; the ⋮ overflow menu holds the full set: Publish, Edit, Copy, View My Signups, Archive, and Delete.',
      },
      {
        type: 'new',
        text: '**Delete signup**: Remove a signup from the ⋮ overflow menu on your dashboard. A confirmation step prevents accidents.',
      },
      {
        type: 'improved',
        text: '**View My Signups page**: Header action buttons are now in a clean row at the top: View (opens the live page), Copy Signup URL (with a toast confirmation), Edit Event, and an Export dropdown with CSV, List, and Print. Notification preference (Daily digest / Instant / None) lives directly on the page.',
      },
    ],
  },
  {
    date: 'April 28, 2026',
    changes: [
      {
        type: 'fixed',
        text: '**Create form**: The description field in simple list signups no longer locks up when switching between signup types in the same session.',
      },
    ],
  },
  {
    date: 'April 24, 2026',
    changes: [
      {
        type: 'new',
        text: '**Jump to future spots**: Multi-day signups now include a quick “Go to future spots” link, so volunteers can skip past earlier dates and get straight to the upcoming needs without losing access to past spots.',
      },
      {
        type: 'new',
        text: '**Archive signups**: Keep your dashboard tidy by archiving completed or retired signups. Archived signups move out of the Active view, can be restored anytime, and their public signup links are no longer accessible.',
      },
      {
        type: 'new',
        text: '**Dashboard shortcut on signup pages**: When you’re signed in, public signup pages now show a quick “My Dashboard” link so you can get back to managing your signups faster.',
      },
      {
        type: 'improved',
        text: '**Faster volunteer signups**: SignupSmartly now remembers the last name and email a volunteer used on the same device, so repeat signups can be filled in faster.',
      },
    ],
  },
  {
    date: 'April 22, 2026',
    changes: [
      {
        type: 'improved',
        text: '**Volunteer signup page**: Clearer hierarchy on themed signups—shift time stands out first, role name sits beneath it, and how many spots are open matches your theme color (same as the signup button and coverage bar). Section labels use crisp icons instead of emoji, filled slots are slightly softened so open needs stay the focus, and the “still needed” line on the coverage meter follows the same accent color.',
      },
      {
        type: 'improved',
        text: '**Confirmation and reminder emails**: The volunteer confirmation email now links the event name to the public signup page so people can reopen or share it easily. Reminder timing adds *1 week before* and *3 days before*, alongside *1 day before* and *morning of the event*; you can update your choice anytime from the reminder preferences link in the email.',
      },
    ],
  },
  {
    date: 'April 15, 2026',
    changes: [
      {
        type: 'new',
        text: '**Remove a signup**: Organizers can remove a volunteer from the View My Signups page by clicking the trash icon and confirming. You could already add signups there; now you have full control to add and remove signups from the dashboard.',
      },
    ],
  },
  {
    date: 'April 13, 2026',
    changes: [
      {
        type: 'new',
        text: '**Copy Signup**: Duplicate any of your signups with one click. The copy opens in draft mode so you can review and adjust before publishing.',
      },
      {
        type: 'improved',
        text: '**Organizer signup view**: Dates now display correctly across all signup types, including simple list signups with no date set.',
      },
      {
        type: 'improved',
        text: '**Spot and item order**: Rearrange how slots appear on the public page using the up and down arrows when you edit an event. Scheduled signups still default to chronological order by date and time; simple lists default to the order you added items, and you can fine-tune either anytime.',
      },
    ],
  },
  {
    date: 'April 10, 2026',
    changes: [
      {
        type: 'improved',
        text: '**Public signup descriptions**: Event descriptions and spot instructions on the volunteer signup page now render *italics*, **bold**, links, and line breaks, matching what you use in the editor.',
      },
    ],
  },
  {
    date: 'April 6, 2026',
    changes: [
      {
        type: 'new',
        text: '**Themes**: Customize your signup page with a color theme and font. Choose from 42 color themes (including school colors, team colors, and whimsical palettes) and 21 Google Fonts across sans-serif, serif, and script styles.',
      },
      {
        type: 'new',
        text: "**See who's signed up**: Volunteers can tap a slot to see who has already claimed a spot. Shown by default; organizers can turn it off for anonymous signups.",
      },
      {
        type: 'new',
        text: '**Per-spot volunteer notes**: Set a custom label (e.g. “Potluck dish”) and optionally require volunteers to fill it in when they sign up. Works on create, edit, the public signup form, organizer manual add, exports, and the signups table.',
      },
    ],
  },
  {
    date: 'April 2, 2026',
    changes: [
      {
        type: 'improved',
        text: "**Scheduled spot sorting**: Scheduled spots now sort automatically by date and time when you save, so you can enter spots in any order and they'll always appear chronologically.",
      },
    ],
  },
  {
    date: 'March 27, 2026',
    changes: [
      {
        type: 'fixed',
        text: '**Volunteer signup page**: Scheduled spots now show the date as well as the time (including in the sign-up modal), so it is clear which day each shift is for.',
      },
      {
        type: 'fixed',
        text: '**Edit signup**: Slot dates and times now load reliably into the edit form with your saved values, instead of sometimes appearing empty.',
      },
    ],
  },
  {
    date: 'March 22, 2026',
    changes: [
      {
        type: 'fixed',
        text: '**Fixed scheduled signup times**: The app no longer converts timezones; volunteers now see the same time as organizers with no timezone translation logic.',
      },
      { type: 'new', text: '**Google sign-in**: Added sign up and sign in with Google OAuth.' },
      {
        type: 'new',
        text: '**Copy Signup URL**: Copy your public volunteer signup link directly from the signups page.',
      },
      {
        type: 'new',
        text: '**Edit Event**: Update event details, adjust volunteer spots and capacities, and add or remove spots at any time. When a filled spot is removed, affected volunteers are notified automatically.',
      },
      {
        type: 'new',
        text: '**Export List**: Generate a plain-text version of your full volunteer roster organized by spot, ready to copy and paste into an email or text.',
      },
      {
        type: 'new',
        text: '**Print**: Print a clean, formatted version of your signups list straight from the dashboard.',
      },
      {
        type: 'improved',
        text: '**NPS survey**: Now more compact and no longer stretches across wide screens.',
      },
    ],
  },
  {
    date: 'March 20, 2026',
    changes: [
      {
        type: 'new',
        text: '**Event confirmation email**: Checking off our first feature request! Get an email with your public signup link and a link back to your dashboard whenever you create a new signup.',
      },
    ],
  },
  {
    date: 'March 18, 2026',
    changes: [
      {
        type: 'improved',
        text: '**Security and privacy**: Improved with database-level access controls (RLS) ensuring organizers only access data they are authorized to see.',
      },
      {
        type: 'new',
        text: '**SignupSmartly v1**: Released to the public! Thanks to all the early adopters who helped us test and improve the product.',
      },
    ],
  },
];
