"use client";

import { PageHeader } from "@/components/company/dashboard/layout/page-header";
import { PasswordForm } from "@/components/company/dashboard/settings/security/password-form";
import { InformationForm } from "@/components/applicants/settings/forms/information-form";
import { AdminProfilePicture } from "@/components/admin/settings/admin-profile-picture";

export default function AdminSettingsPage() {
  return (
    <>
      <PageHeader
        title="Account Settings"
        description="Manage your admin profile and password"
        breadcrumbs={[{ label: "Admin", href: "/admin" }, { label: "Settings" }]}
      />
      <div className="flex flex-1 flex-col gap-6 p-6">
        <AdminProfilePicture />
        <InformationForm />
        <PasswordForm />
      </div>
    </>
  );
}
