# Resumate - AI-Powered Resume Management Platform

A comprehensive platform for job seekers, HR professionals, and administrators to manage resumes, job postings, and applications.

## Features

### For Job Seekers
- Upload and manage multiple resumes
- AI-powered job matching
- Track application status
- View analytics and insights
- Profile management

### For HR Professionals
- Post and manage job openings
- Review candidate applications
- Search and filter resumes
- Analytics dashboard
- Company profile management

### For Administrators
- User management
- System monitoring
- Support ticket management
- Platform analytics
- System configuration

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account and project

### Installation

1. **Clone or download the project**

2. **Install dependencies**
   The project includes an `.npmrc` file that automatically handles dependency conflicts. Simply run:
   
   \`\`\`bash
   npm install
   \`\`\`

   If you encounter any issues, you can also use:
   \`\`\`bash
   npm install --legacy-peer-deps
   \`\`\`

3. **Set up environment variables**

   Create a `.env.local` file in the root directory:

   \`\`\`bash
   # Supabase Configuration
   SUPABASE_NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabaSUPABASE_NEXT_PUBLIC_SUPABASE_ANON_KEY_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

   # Site URLs
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/auth/callback
   \`\`\`

   **To get your Supabase credentials:**
   - Go to your [Supabase Dashboard](https://supabase.com/dashboard)
   - Select your project
   - Go to Settings > API
   - Copy the Project URL and anon/public key

4. **Set up the database**

   Run the SQL scripts in the `scripts` folder in order (001, 002, 003, etc.) using the Supabase SQL Editor:
   
   - Go to your Supabase Dashboard
   - Click on "SQL Editor"
   - Copy and paste each script
   - Run them in numerical order

   The scripts will create:
   - User profiles table
   - Job seeker profiles
   - HR profiles
   - Resumes table
   - Jobs table
   - Applications table
   - Support tickets table
   - Row Level Security (RLS) policies

5. **Run the development server**
   \`\`\`bash
   npm run dev
   \`\`\`

6. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

\`\`\`
├── app/                    # Next.js app directory
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Job seeker dashboard
│   ├── hr/                # HR dashboard
│   ├── admin/             # Admin dashboard
│   ├── status/            # System status page
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   └── dashboard-nav.tsx # Dashboard navigation
├── lib/                   # Utility functions
│   └── supabase/         # Supabase client configuration
├── scripts/               # Database setup scripts
└── middleware.ts          # Authentication middleware
\`\`\`

## User Types

The platform supports three user types:

1. **Job Seeker** (`user_type: 'jobseeker'`)
   - Access to `/dashboard/*` routes
   - Can upload resumes and apply for jobs

2. **HR Professional** (`user_type: 'hr'`)
   - Access to `/hr/*` routes
   - Can post jobs and review applications

3. **Administrator** (`user_type: 'admin'`)
   - Access to `/admin/*` routes
   - Full system access and management

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key | Yes |
| `NEXT_PUBLIC_SITE_URL` | Your site URL (production) | No |
| `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` | Auth redirect URL (development) | No |

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables in Vercel project settings
4. Deploy

### Using a Different Supabase Account

If your Supabase account is not connected to Vercel:

1. Download the project files
2. Create a `.env.local` file with your Supabase credentials
3. Run locally or deploy to any hosting platform
4. The environment variables in `.env.local` will be used

## System Status

Visit `/status` to view real-time system health monitoring:
- API response times
- Database connectivity
- Supabase service status

## Support

For issues or questions, please create a support ticket through the admin dashboard or contact the development team.

## License

This project is proprietary software. All rights reserved.
