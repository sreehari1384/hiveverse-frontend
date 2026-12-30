const raw = [
[404,"Secure User Login","User Authentication","Urgent","Done",1,"A college email and password form, visible validation, error and loading states."],
[403,"User Account Creation","User Authentication","Urgent","Done",1,"A student registration entry point and an account creation form."],
[690,"Browse Available Clubs","Club Discovery","High","In Progress",1,"A browsable directory of clubs with categories and search."],
[708,"View Club Details","Club Discovery","High","In Progress",1,"A club detail view showing its description, activities and membership action."],
[709,"Join a Club","Club Membership","High","Backlog",1,"A clearly labelled join action with confirmation and membership state."],
[710,"View Upcoming Events","Event Discovery","High","Backlog",1,"A list of scheduled campus events with dates and venue details."],
[711,"View Event Details","Event Discovery","High","Backlog",1,"An event detail view with organiser, date, venue and registration action."],
[713,"Event Registration","Registration & Participation","High","Done",1,"An event registration form and confirmation state."],
[718,"QR Code Ticket Generation","Registration & Participation","High","Backlog",2,"A ticket display layout with a QR placeholder. Real ticket generation is outside this UI."],
[712,"Event Attendance Tracking","Registration & Participation","High","Backlog",2,"An attendance overview and participant status display."],
[714,"Event Notifications","Notifications","High","Backlog",2,"A notifications interface for updates about campus events."],
[715,"Event Feedback Submission","Feedback & Engagement","Medium","Backlog",4,"A simple feedback form displayed after an event."],
[716,"Profile Management","Student Profile Management","High","Backlog",1,"A profile page with student information and an edit state."],
[717,"Event Registration Cancellation","Registration & Participation","High","Backlog",2,"A cancellation action with a confirmation step."],
[719,"Event Waitlist Management","Registration & Participation","Medium","Backlog",2,"A waitlist status and join-waitlist action for full events."],
[720,"Event Search","Event Discovery","High","Backlog",2,"An event search input with results and a no-results state."],
[721,"Event Filtering","Event Discovery","Medium","Backlog",3,"Category, date and availability filters for event listings."],
[722,"Club Announcements","Club Management","Medium","Backlog",3,"A club announcement feed with clearly identified sources."],
[723,"Club Membership Information","Club Membership","Medium","Backlog",2,"A membership overview displaying joined clubs and status."],
[724,"Event Calendar View","Event Discovery","Medium","Backlog",3,"A calendar layout for navigating scheduled campus events."],
[725,"Participation Certificate Download","Reports & Analytics","Low","Backlog",4,"A certificate list and download affordance, without certificate generation."],
[726,"Club Recommendations","Club Discovery","Low","Backlog",3,"A recommended-clubs section with brief descriptions."],
[727,"Event Sharing","Event Discovery","Low","Backlog",3,"A share action displayed on an event detail view."],
[728,"Notification Preferences","Notifications","Medium","Backlog",3,"Notification settings with clear toggles for preferences."],
[729,"College Email Registration","User Management","High","In Progress",1,"A registration form centred on a college email address."],
[730,"Email Verification","User Authentication","High","Backlog",1,"A verification prompt and success or retry state."],
[731,"Password Recovery","User Authentication","Medium","Backlog",1,"A password recovery form and neutral confirmation message."],
[833,"Google Authentication","User Authentication","Medium","Backlog",1,"A sign-in option for Google authentication in a later integration."],
[834,"Event Bookmarking","Event Discovery","Medium","Backlog",2,"A bookmark action and saved events view."],
[835,"Personalized Dashboard","Student Profile Management","High","Backlog",2,"A tailored overview of the student's clubs and events."],
[836,"Event History","Reports & Analytics","Medium","Backlog",2,"An event participation history with past registrations."],
[837,"Calendar Synchronization","Event Discovery","Low","Backlog",3,"A calendar export or sync control on event details."],
[838,"Waitlist Availability Notification","Notifications","Medium","Backlog",2,"A notification informing a student when a waitlisted spot becomes available."],
[839,"Registration Confirmation","Notifications","High","Backlog",1,"A confirmation screen after event registration."],
[840,"Event Rating","Feedback & Engagement","Low","Backlog",3,"A rating interaction with an optional feedback state."],
[696,"User Authentication","User Authentication","Urgent","In Progress",1,"A sign-in interface with session-related UI states."],
[693,"Student Registration","User Authentication","High","Not recorded",0,"A registration form for student accounts."],
[694,"Student Login","User Authentication","High","Not recorded",0,"A student-specific sign-in screen."],
[695,"User Management","User Authentication","High","Not recorded",0,"A user management UI preview."],
[697,"Admin Management","Club Management","High","Not recorded",0,"An administrator-facing management UI concept."],
[842,"Accessibility Support","Student Profile Management","High","Not recorded",0,"Keyboard-friendly and screen-reader-friendly interaction design."],
[845,"Club Announcement Publishing","Club Management","High","Not recorded",0,"An announcement editor with title, content and preview."]
];
export const stories = raw.map(([id,title,theme,priority,status,release,summary]) => ({id,title,theme,priority,status,release,summary}));
export const releaseLabels = {0:"Not recorded",1:"R1 · MVP",2:"R2 · Core Features",3:"R3 · Advanced",4:"R4 · Reports & Analytics"};
export const filterStories = (items, {query="",status="",release=""}={}) => {
 const q=query.trim().toLowerCase();
 return items.filter(s=>(!q||[s.id,s.title,s.theme].join(" ").toLowerCase().includes(q))&&(!status||s.status===status)&&(!release||String(s.release)===String(release)));
};
export const countStories = items => ({total:items.length,mvp:items.filter(s=>s.release===1).length,done:items.filter(s=>s.status==="Done").length,inProgress:items.filter(s=>s.status==="In Progress").length});
