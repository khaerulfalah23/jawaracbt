import React, { Suspense } from "react";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { AuthCard } from "@/components/auth/AuthCard";
import { ResetPasswordClient } from "./ResetPasswordClient";

const RESET_BANNER_IMAGE_URL = "/background-primary.webp";

export default function ResetPasswordPage() {
  return (
    <AuthSplitLayout bannerImageUrl={RESET_BANNER_IMAGE_URL}>
      <AuthCard
        title="Reset Password"
        description="Create a new password to regain access to your account."
      >
        <Suspense fallback={<div>Loading reset form...</div>}>
          <ResetPasswordClient />
        </Suspense>
      </AuthCard>
    </AuthSplitLayout>
  );
}
