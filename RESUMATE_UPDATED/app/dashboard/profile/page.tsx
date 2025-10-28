import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardNav } from "@/components/dashboard-nav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default async function ProfilePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single()

  if (!profile || profile.user_type !== "jobseeker") {
    redirect("/auth/login")
  }

  const { data: jobseekerProfile } = await supabase.from("jobseeker_profiles").select("*").eq("id", user.id).single()

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardNav userType="jobseeker" userName={profile.first_name} />

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600">Manage your personal information and preferences</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Overview */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="h-24 w-24 rounded-full bg-blue-100 mx-auto mb-4 flex items-center justify-center">
                    <span className="text-3xl font-bold text-blue-600">
                      {profile.first_name?.[0]}
                      {profile.last_name?.[0]}
                    </span>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">
                    {profile.first_name} {profile.last_name}
                  </h3>
                  <p className="text-gray-600">{profile.job_title || "Job Seeker"}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Member since {new Date(profile.created_at).toLocaleDateString()}
                  </p>
                  <Button className="mt-4 w-full">Change Photo</Button>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-500">Profile Completeness</span>
                    <span className="text-sm font-medium text-gray-900">{jobseekerProfile ? "87%" : "20%"}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: jobseekerProfile ? "87%" : "20%" }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500">
                    {jobseekerProfile
                      ? "Add work experience to reach 100%"
                      : "Complete your profile to get better job matches"}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Profile Details */}
          <div className="lg:col-span-2">
            {/* Personal Information */}
            <Card className="mb-6">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Personal Information</CardTitle>
                <Button variant="ghost" size="sm">
                  Edit
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">First Name</label>
                    <p className="mt-1 text-sm text-gray-900">{profile.first_name || "Not set"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Last Name</label>
                    <p className="mt-1 text-sm text-gray-900">{profile.last_name || "Not set"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Email</label>
                    <p className="mt-1 text-sm text-gray-900">{profile.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Phone</label>
                    <p className="mt-1 text-sm text-gray-900">{profile.phone || "Not set"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Location</label>
                    <p className="mt-1 text-sm text-gray-900">{profile.location || "Not set"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Job Title</label>
                    <p className="mt-1 text-sm text-gray-900">{profile.job_title || "Not set"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Skills & Expertise */}
            {jobseekerProfile && (
              <Card className="mb-6">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Skills & Expertise</CardTitle>
                  <Button variant="ghost" size="sm">
                    Edit
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-2">Technical Skills</label>
                      <div className="flex flex-wrap gap-2">
                        {jobseekerProfile.technical_skills?.map((skill: string) => (
                          <span key={skill} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                            {skill}
                          </span>
                        )) || <p className="text-sm text-gray-500">No skills added yet</p>}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-2">Soft Skills</label>
                      <div className="flex flex-wrap gap-2">
                        {jobseekerProfile.soft_skills?.map((skill: string) => (
                          <span key={skill} className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-full">
                            {skill}
                          </span>
                        )) || <p className="text-sm text-gray-500">No skills added yet</p>}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Job Preferences */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Job Preferences</CardTitle>
                <Button variant="ghost" size="sm">
                  Edit
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Preferred Role</label>
                    <p className="mt-1 text-sm text-gray-900">{jobseekerProfile?.preferred_role || "Not set"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Work Type</label>
                    <p className="mt-1 text-sm text-gray-900">{jobseekerProfile?.work_type?.join(", ") || "Not set"}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Salary Range</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {jobseekerProfile?.salary_min && jobseekerProfile?.salary_max
                        ? `$${jobseekerProfile.salary_min.toLocaleString()} - $${jobseekerProfile.salary_max.toLocaleString()}`
                        : "Not set"}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-500">Availability</label>
                    <p className="mt-1 text-sm text-gray-900">{jobseekerProfile?.availability || "Not set"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
