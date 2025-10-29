# Custom New Tab Dashboard

A modern, responsive dashboard that combines daily task planning with quick access to essential tools. Built with React, Tailwind CSS, and Supabase for device-independent task synchronization.

## Features

### Daily Planning Section
- **Dynamic Heading**: Transforms from "What are we going to do today?" to "Today's Tasks" when tasks are added
- **Task Management**: Add, complete, and delete tasks with a clean interface
- **Drag & Drop**: Reorder tasks by dragging them
- **Cloud Sync**: Tasks are saved to Supabase and sync across all your devices
- **Daily Reset**: All tasks are automatically cleared at the start of a new calendar day
- **Visual Feedback**: Completed tasks get strikethrough and fade effects
- **Google Authentication**: Secure login with your Google account

### Quick Links Section
- **Six Essential Tools**: Pre-configured links to your most-used applications
- **Responsive Grid**: Adapts from 2-3 columns on mobile to 3-4 columns on desktop
- **Modern Tiles**: Beautiful gradient icons with hover effects
- **One-Click Access**: Opens links in new tabs

### Design Features
- **Modern UI**: Clean, minimalist design with soft shadows and rounded corners
- **Responsive Layout**: Optimized for all screen sizes
- **Smooth Animations**: Subtle transitions and hover effects
- **First-View Layout**: Everything fits in the viewport without scrolling

## Quick Links Included
1. **ChatGPT** - AI chat interface
2. **Notion Dashboard** - Daily planning workspace
3. **Udemy Courses** - Learning platform
4. **Google Tag Manager** - Analytics management
5. **Google Analytics** - Website analytics
6. **Jira Issues** - Project management (filtered for TWR project)

## Installation

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd custom-new-tab

# Install dependencies
npm install
```

### 2. Set Up Supabase

1. **Create a Supabase account** at [https://supabase.com](https://supabase.com)

2. **Create a new project** in your Supabase dashboard

3. **Set up the database**:
   - Go to the SQL Editor in your Supabase dashboard
   - Copy the contents of `supabase-schema.sql` from this repository
   - Paste and run the SQL script to create the tables and security policies

4. **Enable Google OAuth**:
   - Go to Authentication > Providers in your Supabase dashboard
   - Enable the Google provider
   - Add your Google OAuth credentials (Client ID and Client Secret)
   - Configure authorized redirect URLs (add your app URL, e.g., `http://localhost:3000`)

5. **Get your Supabase credentials**:
   - Go to Project Settings > API in your Supabase dashboard
   - Copy your Project URL and anon/public key

### 3. Configure Environment Variables

1. Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your Supabase credentials:
   ```
   REACT_APP_SUPABASE_URL=your-project-url.supabase.co
   REACT_APP_SUPABASE_ANON_KEY=your-anon-key-here
   ```

### 4. Start the Development Server

```bash
npm start
```

Open your browser to `http://localhost:3000`

## Build for Production

```bash
npm run build
```

## Usage as New Tab Page

To use this as your browser's new tab page:

1. **Build the project**: `npm run build`
2. **Install a browser extension** like "New Tab Redirect" (Chrome) or "New Tab Override" (Firefox)
3. **Set the new tab URL** to your deployed dashboard URL

## Technical Details

### Key Components
- **DailyPlanner**: Handles task management with Supabase cloud storage
- **QuickLinks**: Displays the grid of quick access tiles
- **App**: Main layout component with responsive design
- **AuthContext**: Manages authentication state and user sessions
- **Login**: Google OAuth login interface

### Database Structure (Supabase)
- **tasks table**: Stores user tasks with the following fields:
  - `id`: UUID primary key
  - `user_id`: Reference to authenticated user
  - `text`: Task description
  - `completed`: Boolean completion status
  - `order_position`: Integer for drag-and-drop ordering
  - `created_at`: Timestamp
  - `updated_at`: Auto-updating timestamp
  - `last_reset_date`: Date for daily reset tracking

### Authentication
- Google OAuth via Supabase Auth
- Row Level Security (RLS) ensures users only see their own tasks
- Session persistence across browser restarts

### Responsive Breakpoints
- **Mobile**: 2 columns for quick links
- **Tablet**: 3 columns for quick links
- **Desktop**: 3-4 columns for quick links, side-by-side layout

## Customization

### Adding New Quick Links
Edit `src/components/QuickLinks.js` and add new entries to the `quickLinks` array:

```javascript
{
  id: 7,
  name: 'Your App',
  url: 'https://yourapp.com',
  icon: YourIcon,
  color: 'from-pink-400 to-pink-600'
}
```

### Styling Changes
- Main styles: `src/index.css`
- Tailwind config: `tailwind.config.js`
- Component-specific styles are inline with Tailwind classes

## Browser Compatibility
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License
MIT License - feel free to modify and use as needed. 